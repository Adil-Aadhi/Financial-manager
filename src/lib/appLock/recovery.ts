/**
 * App Lock MPIN recovery through the existing Supabase password-recovery email code. Server only.
 *
 * The code is checked with an ISOLATED auth client (in-memory session, no cookies), never with the
 * browser client: browser verifyOtp would replace the signed-in session. The session the code
 * issues is used only to confirm whose code it was, then ended with signOut({ scope: "local" }),
 * which ends that one session only (the default scope would end every session of the user).
 * The password is never changed.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { recoveryCodeError } from "@/lib/auth/passwordRecovery";

type IsolatedAuth = Pick<SupabaseClient["auth"], "resetPasswordForEmail" | "verifyOtp" | "signOut">;
type AuthErrorLike = { message: string; code?: string; status?: number };

export interface RecoveryDeps {
  /** The signed-in user from the request's cookie session (getUser), or null. */
  getCurrentUser: () => Promise<{ id: string; email?: string | null } | null>;
  /** A fresh isolated client per request. */
  createIsolatedAuth: () => IsolatedAuth;
}

export type RequestCodeResult =
  | { status: "sent"; maskedEmail: string }
  | { status: "rate-limited"; message: string }
  | { status: "auth" }
  | { status: "wrong-user" }
  | { status: "error"; message: string };

export type VerifyCodeResult =
  | { status: "verified" }
  | { status: "invalid"; message: string }
  | { status: "rate-limited"; message: string }
  | { status: "auth" }
  | { status: "wrong-user" }
  | { status: "error"; message: string };

const NETWORK_MESSAGE = "Couldn't reach the server. Try again.";

export function maskEmail(email: string) {
  const at = email.lastIndexOf("@");
  if (at < 1) return "your registered email";
  const local = email.slice(0, at);
  return `${local.slice(0, Math.min(2, local.length - 1) || 1)}•••${email.slice(at)}`;
}

function isRateLimited(error: AuthErrorLike) {
  return error.status === 429 || error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit";
}

function logFailure(stage: string, error?: AuthErrorLike) {
  // Stage, error code and status only: never the code, email, tokens or password.
  console.warn("[app-lock-recovery] failed", { stage, code: error?.code, status: error?.status });
}

/** The signed-in user, only if they own the locked page. Never a client-supplied email. */
async function currentOwner(deps: RecoveryDeps, ownerId: string) {
  const user = await deps.getCurrentUser();
  if (!user?.email) return { status: "auth" as const };
  if (user.id !== ownerId) return { status: "wrong-user" as const };
  return { status: "ok" as const, user: { id: user.id, email: user.email } };
}

export async function requestRecoveryCode(deps: RecoveryDeps, ownerId: string): Promise<RequestCodeResult> {
  try {
    const owner = await currentOwner(deps, ownerId);
    if (owner.status !== "ok") return { status: owner.status };
    const { error } = await deps.createIsolatedAuth().resetPasswordForEmail(owner.user.email);
    if (error) {
      logFailure("request", error);
      return isRateLimited(error)
        ? { status: "rate-limited", message: error.message }
        : { status: "error", message: error.message };
    }
    return { status: "sent", maskedEmail: maskEmail(owner.user.email) };
  } catch {
    logFailure("request");
    return { status: "error", message: NETWORK_MESSAGE };
  }
}

export async function verifyRecoveryCodeForOwner(
  deps: RecoveryDeps,
  ownerId: string,
  token: string
): Promise<VerifyCodeResult> {
  if (typeof token !== "string" || !/^\d{6}$/.test(token)) {
    return { status: "invalid", message: "Enter the 6-digit code." };
  }
  let auth: IsolatedAuth | null = null;
  let issuedSession = false;
  try {
    const owner = await currentOwner(deps, ownerId);
    if (owner.status !== "ok") return { status: owner.status };
    auth = deps.createIsolatedAuth();
    const { data, error } = await auth.verifyOtp({ email: owner.user.email, token, type: "recovery" });
    if (error) {
      logFailure("verify", error);
      return isRateLimited(error)
        ? { status: "rate-limited", message: error.message }
        : { status: "invalid", message: recoveryCodeError(error) };
    }
    issuedSession = !!data.session;
    if (data.user?.id !== owner.user.id) {
      logFailure("identity");
      return { status: "wrong-user" };
    }
    return { status: "verified" };
  } catch {
    logFailure("verify");
    return { status: "error", message: NETWORK_MESSAGE };
  } finally {
    // End only the temporary session the code issued; the browser's own session is untouched.
    if (auth && issuedSession) await auth.signOut({ scope: "local" }).catch(() => logFailure("cleanup"));
  }
}
