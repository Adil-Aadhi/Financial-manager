import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { changePassword, SESSION_MESSAGE, validatePasswordChange, WRONG_CURRENT_MESSAGE, type ChangePasswordDeps } from "./changePassword";

const USER = { id: "user-1", email: "user@example.com" };
const CURRENT = "OldPass#2024";
const NEXT = "NewPass#2025";
type AuthError = { message: string; code?: string; status?: number };

function setup(opts: {
  user?: { id: string; email?: string } | null;
  signInError?: AuthError;
  signInUserId?: string;
  signInThrows?: boolean;
  updateError?: AuthError;
  updateThrows?: boolean;
} = {}) {
  let password = CURRENT;
  // The browser's cookie session: only read and used for updateUser, never replaced or signed out.
  const cookieSession = {
    token: "primary-session",
    getUser: vi.fn(async () => (opts.user === undefined ? USER : opts.user)),
    updateUser: vi.fn(async (attrs: { password: string }) => {
      if (opts.updateThrows) throw new TypeError("fetch failed");
      if (opts.updateError) return { error: opts.updateError };
      password = attrs.password;
      return { error: null };
    }),
    signOut: vi.fn(),
    setSession: vi.fn(),
  };
  const isolated = {
    signInWithPassword: vi.fn(async (creds: { email: string; password: string }) => {
      if (opts.signInThrows) throw new TypeError("fetch failed");
      if (opts.signInError) return { data: { user: null, session: null }, error: opts.signInError };
      if (creds.email !== USER.email || creds.password !== password) {
        return { data: { user: null, session: null }, error: { message: "Invalid login credentials", code: "invalid_credentials", status: 400 } };
      }
      return { data: { user: { id: opts.signInUserId ?? USER.id }, session: { access_token: "temporary" } }, error: null };
    }),
    signOut: vi.fn<(options?: { scope?: string }) => Promise<{ error: null }>>(async () => ({ error: null })),
  };
  const deps: ChangePasswordDeps = {
    getCurrentUser: cookieSession.getUser,
    createIsolatedAuth: () => isolated as unknown as ReturnType<ChangePasswordDeps["createIsolatedAuth"]>,
    updatePassword: (pw) => cookieSession.updateUser({ password: pw }),
  };
  return { deps, cookieSession, isolated, password: () => password };
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

describe("changePassword", () => {
  it("verifies the current password in isolation, then updates on the existing session", async () => {
    const { deps, cookieSession, isolated, password } = setup();
    await expect(changePassword(deps, CURRENT, NEXT, NEXT)).resolves.toEqual({ status: "ok" });
    expect(isolated.signInWithPassword).toHaveBeenCalledWith({ email: USER.email, password: CURRENT });
    expect(isolated.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(cookieSession.updateUser).toHaveBeenCalledWith({ password: NEXT });
    expect(password()).toBe(NEXT);
    // The primary session is untouched.
    expect(cookieSession.signOut).not.toHaveBeenCalled();
    expect(cookieSession.setSession).not.toHaveBeenCalled();
    expect(cookieSession.token).toBe("primary-session");
  });

  it("rejects an incorrect current password and does not update", async () => {
    const { deps, cookieSession, isolated } = setup();
    await expect(changePassword(deps, "Wrong#Pass1", NEXT, NEXT)).resolves.toEqual({
      status: "invalid",
      field: "currentPassword",
      message: WRONG_CURRENT_MESSAGE,
    });
    expect(cookieSession.updateUser).not.toHaveBeenCalled();
    expect(isolated.signOut).not.toHaveBeenCalled(); // no session was issued
  });

  it("rejects mismatched confirmation, short and unchanged passwords before calling Supabase", async () => {
    const { deps, isolated } = setup();
    expect(await changePassword(deps, CURRENT, NEXT, "Other#Pass9")).toMatchObject({ status: "invalid", field: "confirmPassword" });
    expect(await changePassword(deps, CURRENT, "short", "short")).toMatchObject({ status: "invalid", field: "newPassword" });
    expect(await changePassword(deps, CURRENT, CURRENT, CURRENT)).toMatchObject({ status: "invalid", field: "newPassword" });
    expect(await changePassword(deps, "", NEXT, NEXT)).toMatchObject({ status: "invalid", field: "currentPassword" });
    expect(isolated.signInWithPassword).not.toHaveBeenCalled();
  });

  it("shows Supabase's weak-password message on the new password field", async () => {
    const message = "Password should contain at least one character of each: abc, ABC, 123.";
    const { deps } = setup({ updateError: { message, code: "weak_password", status: 422 } });
    await expect(changePassword(deps, CURRENT, NEXT, NEXT)).resolves.toEqual({ status: "invalid", field: "newPassword", message });
  });

  it("refuses with no session, or when the password belongs to another account", async () => {
    const none = setup({ user: null });
    await expect(changePassword(none.deps, CURRENT, NEXT, NEXT)).resolves.toEqual({ status: "session", message: SESSION_MESSAGE });
    expect(none.isolated.signInWithPassword).not.toHaveBeenCalled();

    const other = setup({ signInUserId: "user-2" });
    await expect(changePassword(other.deps, CURRENT, NEXT, NEXT)).resolves.toMatchObject({ status: "session" });
    expect(other.isolated.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(other.cookieSession.updateUser).not.toHaveBeenCalled();
  });

  it("reports an expired session on update", async () => {
    const { deps } = setup({ updateError: { message: "Session not found", code: "session_not_found", status: 403 } });
    await expect(changePassword(deps, CURRENT, NEXT, NEXT)).resolves.toMatchObject({ status: "session" });
  });

  it("handles rate limits, network failures and unexpected errors without reporting success", async () => {
    const limit = { message: "Request rate limit reached", code: "over_request_rate_limit", status: 429 };
    expect(await changePassword(setup({ signInError: limit }).deps, CURRENT, NEXT, NEXT)).toEqual({ status: "error", message: limit.message });
    expect(await changePassword(setup({ updateError: limit }).deps, CURRENT, NEXT, NEXT)).toEqual({ status: "error", message: limit.message });
    expect((await changePassword(setup({ signInThrows: true }).deps, CURRENT, NEXT, NEXT)).status).toBe("error");
    expect((await changePassword(setup({ updateThrows: true }).deps, CURRENT, NEXT, NEXT)).status).toBe("error");
    const odd = setup({ updateError: { message: "boom", code: "unexpected_failure", status: 500 } });
    expect(await changePassword(odd.deps, CURRENT, NEXT, NEXT)).toMatchObject({ status: "error" });
  });

  it("never logs passwords or the email", async () => {
    await changePassword(setup().deps, "Wrong#Pass1", NEXT, NEXT);
    await changePassword(setup({ updateError: { message: "x", status: 500 } }).deps, CURRENT, NEXT, NEXT);
    const logged = JSON.stringify(warn.mock.calls);
    for (const secret of ["Wrong#Pass1", CURRENT, NEXT, USER.email]) expect(logged).not.toContain(secret);
  });
});

describe("validatePasswordChange", () => {
  it("passes a valid change", () => {
    expect(validatePasswordChange(CURRENT, NEXT, NEXT)).toEqual({});
  });
});
