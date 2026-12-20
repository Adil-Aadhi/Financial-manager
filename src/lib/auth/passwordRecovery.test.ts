import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BAD_CODE_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  recoveryCodeError,
  updateRecoveredPassword,
  verifyRecoveryCode,
} from "./passwordRecovery";

type Claims = { session_id: string; email: string; amr: { method: string; timestamp: number }[] };
type AuthError = { message: string; code?: string; status?: number };

const CODE = "482913";

// Stand-in for supabase.auth that behaves like Supabase Auth's POST /verify: a code-verified
// session always carries amr "otp" (verify.go issues it with models.OTP, never "recovery").
function fakeAuth(opts: { verifyError?: AuthError; existing?: Claims; sessionEmail?: string; updateError?: AuthError } = {}) {
  let claims: Claims | null = opts.existing ?? null;
  const auth = {
    verifyOtp: vi.fn(async (params: { email: string; token: string; type: string }) => {
      if (opts.verifyError) return { data: { user: null, session: null }, error: opts.verifyError };
      claims = {
        session_id: "session-from-code",
        email: opts.sessionEmail ?? params.email,
        amr: [{ method: "otp", timestamp: 1 }],
      };
      return { data: { user: {}, session: { access_token: "jwt" } }, error: null };
    }),
    getClaims: vi.fn(async () => ({ data: claims ? { claims } : null, error: null })),
    updateUser: vi.fn(async () => ({
      data: { user: opts.updateError ? null : {} },
      error: opts.updateError ?? null,
    })),
  };
  return auth as typeof auth & Parameters<typeof verifyRecoveryCode>[0];
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

describe("verifyRecoveryCode", () => {
  it("accepts a valid code even though Supabase tags the session amr as otp (the production failure)", async () => {
    const auth = fakeAuth();
    const result = await verifyRecoveryCode(auth, "  User@Example.com ", CODE);
    expect(result).toEqual({ ok: true, sessionId: "session-from-code" });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: "user@example.com", token: CODE, type: "recovery" });
  });

  it("reports an invalid code as an OTP-stage failure", async () => {
    const auth = fakeAuth({ verifyError: { message: "Token has expired or is invalid", code: "otp_expired", status: 403 } });
    const result = await verifyRecoveryCode(auth, "user@example.com", "000000");
    expect(result).toMatchObject({ ok: false, stage: "otp", code: "otp_expired", message: BAD_CODE_MESSAGE });
    expect(auth.getClaims).not.toHaveBeenCalled();
  });

  it("reports an expired or already-used code the same way (Supabase does not tell them apart)", async () => {
    const auth = fakeAuth({ verifyError: { message: "Token has expired or is invalid", code: "otp_expired", status: 403 } });
    await expect(verifyRecoveryCode(auth, "user@example.com", CODE)).resolves.toMatchObject({ stage: "otp" });
  });

  it("rejects a session that belongs to a different address", async () => {
    const auth = fakeAuth({ sessionEmail: "someone-else@example.com" });
    await expect(verifyRecoveryCode(auth, "user@example.com", CODE)).resolves.toMatchObject({
      ok: false,
      stage: "session",
      message: SESSION_EXPIRED_MESSAGE,
    });
  });

  it("logs only the stage, error code and status, never the code or tokens", async () => {
    const auth = fakeAuth({ verifyError: { message: "Token has expired or is invalid", code: "otp_expired", status: 403 } });
    await verifyRecoveryCode(auth, "user@example.com", CODE);
    expect(warn).toHaveBeenCalledWith("[password-recovery] failed", { stage: "otp", code: "otp_expired", status: 403 });
    expect(JSON.stringify(warn.mock.calls)).not.toContain(CODE);
  });
});

describe("recoveryCodeError", () => {
  it("passes rate-limit messages through so the wait time stays visible", () => {
    const message = "For security purposes, you can only request this after 42 seconds.";
    expect(recoveryCodeError({ message, code: "over_request_rate_limit" })).toBe(message);
  });
});

describe("updateRecoveredPassword", () => {
  it("saves the password on the session the code verification persisted", async () => {
    const auth = fakeAuth();
    const verified = await verifyRecoveryCode(auth, "user@example.com", CODE);
    if (!verified.ok) throw new Error("expected verification to pass");
    await expect(updateRecoveredPassword(auth, verified.sessionId, "new-password-1")).resolves.toMatchObject({ ok: true });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-password-1" });
  });

  it("refuses an ordinary signed-in session that did not come from the recovery code", async () => {
    const auth = fakeAuth({
      existing: { session_id: "normal-login", email: "user@example.com", amr: [{ method: "password", timestamp: 1 }] },
    });
    await expect(updateRecoveredPassword(auth, "", "new-password-1")).resolves.toMatchObject({ stage: "session" });
    await expect(updateRecoveredPassword(auth, "session-from-code", "new-password-1")).resolves.toMatchObject({
      stage: "session",
    });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("refuses once the recovery session is gone", async () => {
    const auth = fakeAuth();
    await expect(updateRecoveredPassword(auth, "session-from-code", "new-password-1")).resolves.toMatchObject({
      message: SESSION_EXPIRED_MESSAGE,
    });
  });

  it("surfaces Supabase's update error", async () => {
    const auth = fakeAuth({ updateError: { message: "New password should be different from the old password.", code: "same_password" } });
    const verified = await verifyRecoveryCode(auth, "user@example.com", CODE);
    if (!verified.ok) throw new Error("expected verification to pass");
    await expect(updateRecoveredPassword(auth, verified.sessionId, "same")).resolves.toMatchObject({
      message: "New password should be different from the old password.",
    });
  });
});
