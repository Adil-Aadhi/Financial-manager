/**
 * Change Password for a signed-in user. Server only.
 *
 * The current password is checked with an ISOLATED auth client (in-memory, no cookies), signing in
 * as the cookie session's own email; the session that sign-in creates is ended right away with
 * signOut({ scope: "local" }), which ends only that one session. The new password is then saved on
 * the user's existing cookie session with updateUser. Passwords are never logged or returned.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

type AuthErrorLike = { message: string; code?: string; status?: number };
type IsolatedAuth = Pick<SupabaseClient["auth"], "signInWithPassword" | "signOut">;

export interface ChangePasswordDeps {
  /** The signed-in user from the cookie session (getUser), or null. */
  getCurrentUser: () => Promise<{ id: string; email?: string | null } | null>;
  /** A fresh isolated client per request. */
  createIsolatedAuth: () => IsolatedAuth;
  /** updateUser on the cookie session. */
  updatePassword: (password: string) => Promise<{ error: AuthErrorLike | null }>;
}

export type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";
export type ChangePasswordResult =
  | { status: "ok" }
  | { status: "invalid"; field: PasswordField; message: string }
  | { status: "session"; message: string }
  | { status: "error"; message: string };

export const MIN_PASSWORD_LENGTH = 8; // same rule as signup and Forgot Password
export const WRONG_CURRENT_MESSAGE = "Current password is incorrect.";
export const SESSION_MESSAGE = "Your session has expired. Sign out and sign in again.";
const NETWORK_MESSAGE = "Couldn't reach the server. Check your connection and try again.";
const UNEXPECTED_MESSAGE = "Couldn't change your password. Try again.";

/** The checks the form runs inline too; the server runs them again. */
export function validatePasswordChange(current: string, next: string, confirm: string) {
  const errors: Partial<Record<PasswordField, string>> = {};
  if (!current) errors.currentPassword = "Enter your current password.";
  if (!next) errors.newPassword = "Enter a new password.";
  else if (next.length < MIN_PASSWORD_LENGTH) errors.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  else if (current && next === current) errors.newPassword = "New password must be different from your current password.";
  if (!confirm) errors.confirmPassword = "Confirm your new password.";
  else if (next && confirm !== next) errors.confirmPassword = "Passwords don't match.";
  return errors;
}

function isRateLimited(error: AuthErrorLike) {
  return error.status === 429 || error.code === "over_request_rate_limit";
}

function logFailure(stage: string, error?: AuthErrorLike) {
  // Stage, error code and status only: never a password, email or token.
  console.warn("[change-password] failed", { stage, code: error?.code, status: error?.status });
}

function updateError(error: AuthErrorLike): ChangePasswordResult {
  if (isRateLimited(error)) return { status: "error", message: error.message };
  if (error.code === "weak_password") return { status: "invalid", field: "newPassword", message: error.message };
  if (error.code === "same_password") {
    return { status: "invalid", field: "newPassword", message: "New password must be different from your current password." };
  }
  if (error.code === "reauthentication_needed") {
    return { status: "error", message: "For security, sign out and use Forgot Password on the login screen to change it." };
  }
  if (error.status === 401 || error.code === "session_not_found" || error.code === "session_expired") {
    return { status: "session", message: SESSION_MESSAGE };
  }
  return { status: "error", message: UNEXPECTED_MESSAGE };
}

export async function changePassword(
  deps: ChangePasswordDeps,
  current: unknown,
  next: unknown,
  confirm: unknown
): Promise<ChangePasswordResult> {
  if (typeof current !== "string" || typeof next !== "string" || typeof confirm !== "string") {
    return { status: "error", message: UNEXPECTED_MESSAGE };
  }
  const errors = validatePasswordChange(current, next, confirm);
  const field = (Object.keys(errors) as PasswordField[])[0];
  if (field) return { status: "invalid", field, message: errors[field]! };

  let user: Awaited<ReturnType<ChangePasswordDeps["getCurrentUser"]>>;
  try {
    user = await deps.getCurrentUser();
  } catch {
    logFailure("session");
    return { status: "error", message: NETWORK_MESSAGE };
  }
  if (!user?.email) return { status: "session", message: SESSION_MESSAGE };

  // 1. Check the current password, for the cookie session's own account only.
  const isolated = deps.createIsolatedAuth();
  let issuedSession = false;
  try {
    const { data, error } = await isolated.signInWithPassword({ email: user.email, password: current });
    issuedSession = !!data.session;
    if (error) {
      logFailure("verify", error);
      if (isRateLimited(error)) return { status: "error", message: error.message };
      if (error.code === "invalid_credentials" || error.status === 400) {
        return { status: "invalid", field: "currentPassword", message: WRONG_CURRENT_MESSAGE };
      }
      return { status: "error", message: UNEXPECTED_MESSAGE };
    }
    if (data.user?.id !== user.id) {
      logFailure("identity");
      return { status: "session", message: SESSION_MESSAGE };
    }
  } catch {
    logFailure("verify");
    return { status: "error", message: NETWORK_MESSAGE };
  } finally {
    if (issuedSession) await isolated.signOut({ scope: "local" }).catch(() => logFailure("cleanup"));
  }

  // 2. Only now save the new password, on the existing session.
  try {
    const { error } = await deps.updatePassword(next);
    if (error) {
      logFailure("update", error);
      return updateError(error);
    }
    return { status: "ok" };
  } catch {
    logFailure("update");
    return { status: "error", message: NETWORK_MESSAGE };
  }
}
