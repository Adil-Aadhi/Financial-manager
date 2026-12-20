import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BAD_CODE_MESSAGE } from "@/lib/auth/passwordRecovery";
import { maskEmail, requestRecoveryCode, verifyRecoveryCodeForOwner, type RecoveryDeps } from "./recovery";

const OWNER = { id: "owner-a", email: "owner.a@example.com" };
const CODE = "482913";
type AuthError = { message: string; code?: string; status?: number };

/**
 * Stand-in for an isolated Supabase Auth client. Like Supabase, a code works once: verifying it
 * consumes it, and wrong, expired and used codes all come back as otp_expired.
 */
function fakeIsolatedAuth(opts: { codeOwnerId?: string; sendError?: AuthError; verifyError?: AuthError; throws?: boolean } = {}) {
  let unused = true;
  return {
    resetPasswordForEmail: vi.fn<(email: string) => Promise<{ data: object; error: AuthError | null }>>(async () => {
      if (opts.throws) throw new TypeError("fetch failed");
      return { data: {}, error: opts.sendError ?? null };
    }),
    verifyOtp: vi.fn(async (params: { email: string; token: string; type: string }) => {
      if (opts.throws) throw new TypeError("fetch failed");
      if (opts.verifyError) return { data: { user: null, session: null }, error: opts.verifyError };
      if (params.token !== CODE || !unused) {
        return { data: { user: null, session: null }, error: { message: "Token has expired or is invalid", code: "otp_expired", status: 403 } };
      }
      unused = false;
      return { data: { user: { id: opts.codeOwnerId ?? OWNER.id }, session: { access_token: "temporary" } }, error: null };
    }),
    signOut: vi.fn<(options?: { scope?: string }) => Promise<{ error: null }>>(async () => ({ error: null })),
  };
}

function deps(auth = fakeIsolatedAuth(), user: { id: string; email?: string } | null = OWNER) {
  // The cookie session: recovery may only read it.
  const cookieSession = { getUser: vi.fn(async () => user), setSession: vi.fn(), signOut: vi.fn(), verifyOtp: vi.fn() };
  const value: RecoveryDeps = {
    getCurrentUser: cookieSession.getUser,
    createIsolatedAuth: () => auth as unknown as ReturnType<RecoveryDeps["createIsolatedAuth"]>,
  };
  return { value, auth, cookieSession };
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

describe("App Lock recovery: request code", () => {
  it("sends the code to the signed-in owner's registered email and masks it", async () => {
    const { value, auth } = deps();
    await expect(requestRecoveryCode(value, "owner-a")).resolves.toEqual({ status: "sent", maskedEmail: "ow•••@example.com" });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(OWNER.email);
  });

  it("refuses a page that belongs to a different signed-in account, or no session", async () => {
    const other = deps();
    await expect(requestRecoveryCode(other.value, "owner-b")).resolves.toEqual({ status: "wrong-user" });
    expect(other.auth.resetPasswordForEmail).not.toHaveBeenCalled();
    const signedOut = deps(fakeIsolatedAuth(), null);
    await expect(requestRecoveryCode(signedOut.value, "owner-a")).resolves.toEqual({ status: "auth" });
  });

  it("reports Supabase rate limits with Supabase's own wording", async () => {
    const message = "For security purposes, you can only request this after 42 seconds.";
    const { value } = deps(fakeIsolatedAuth({ sendError: { message, code: "over_email_send_rate_limit", status: 429 } }));
    await expect(requestRecoveryCode(value, "owner-a")).resolves.toEqual({ status: "rate-limited", message });
  });

  it("turns network failures into an error result", async () => {
    const { value } = deps(fakeIsolatedAuth({ throws: true }));
    await expect(requestRecoveryCode(value, "owner-a")).resolves.toMatchObject({ status: "error" });
  });
});

describe("App Lock recovery: verify code", () => {
  it("accepts the right code with type recovery and ends only the temporary session", async () => {
    const { value, auth, cookieSession } = deps();
    await expect(verifyRecoveryCodeForOwner(value, "owner-a", CODE)).resolves.toEqual({ status: "verified" });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: OWNER.email, token: CODE, type: "recovery" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    // The browser's cookie session was only read, never replaced or signed out.
    expect(cookieSession.getUser).toHaveBeenCalled();
    expect(cookieSession.setSession).not.toHaveBeenCalled();
    expect(cookieSession.signOut).not.toHaveBeenCalled();
    expect(cookieSession.verifyOtp).not.toHaveBeenCalled();
  });

  it("rejects wrong, expired and reused codes with one message", async () => {
    const auth = fakeIsolatedAuth();
    const { value } = deps(auth);
    await expect(verifyRecoveryCodeForOwner(value, "owner-a", "000000")).resolves.toEqual({ status: "invalid", message: BAD_CODE_MESSAGE });
    await expect(verifyRecoveryCodeForOwner(value, "owner-a", CODE)).resolves.toEqual({ status: "verified" });
    await expect(verifyRecoveryCodeForOwner(value, "owner-a", CODE)).resolves.toEqual({ status: "invalid", message: BAD_CODE_MESSAGE });
    const expired = deps(fakeIsolatedAuth({ verifyError: { message: "Token has expired or is invalid", code: "otp_expired", status: 403 } }));
    await expect(verifyRecoveryCodeForOwner(expired.value, "owner-a", CODE)).resolves.toEqual({ status: "invalid", message: BAD_CODE_MESSAGE });
    expect(auth.signOut).toHaveBeenCalledTimes(1); // only the one code that issued a session
  });

  it("rejects a code that belongs to a different account and still ends that session", async () => {
    const { value, auth } = deps(fakeIsolatedAuth({ codeOwnerId: "owner-b" }));
    await expect(verifyRecoveryCodeForOwner(value, "owner-a", CODE)).resolves.toEqual({ status: "wrong-user" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("never verifies for a page owner other than the signed-in user", async () => {
    const { value, auth } = deps();
    await expect(verifyRecoveryCodeForOwner(value, "owner-b", CODE)).resolves.toEqual({ status: "wrong-user" });
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("rejects malformed codes without calling Supabase", async () => {
    const { value, auth } = deps();
    for (const bad of ["12345", "1234567", "abcdef", ""]) {
      expect((await verifyRecoveryCodeForOwner(value, "owner-a", bad)).status).toBe("invalid");
    }
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("handles rate limits and network failures", async () => {
    const limited = deps(fakeIsolatedAuth({ verifyError: { message: "Too many requests", status: 429 } }));
    await expect(verifyRecoveryCodeForOwner(limited.value, "owner-a", CODE)).resolves.toMatchObject({ status: "rate-limited" });
    const offline = deps(fakeIsolatedAuth({ throws: true }));
    await expect(verifyRecoveryCodeForOwner(offline.value, "owner-a", CODE)).resolves.toMatchObject({ status: "error" });
  });

  it("never logs the code or the email", async () => {
    const { value } = deps();
    await verifyRecoveryCodeForOwner(value, "owner-a", "000000");
    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).not.toContain("000000");
    expect(logged).not.toContain(OWNER.email);
  });
});

describe("maskEmail", () => {
  it("keeps only the start of the name and the domain", () => {
    expect(maskEmail("zainab@example.com")).toBe("za•••@example.com");
    expect(maskEmail("ab@example.com")).toBe("a•••@example.com");
    expect(maskEmail("a@example.com")).toBe("a•••@example.com");
    expect(maskEmail("not-an-email")).toBe("your registered email");
  });
});
