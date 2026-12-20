import type { SupabaseClient } from "@supabase/supabase-js";

type RecoveryAuth = Pick<SupabaseClient["auth"], "verifyOtp" | "getClaims" | "updateUser">;
type AuthErrorLike = { message: string; code?: string; status?: number };

export const BAD_CODE_MESSAGE = "Code is incorrect, expired or already used. Check it or request a new one.";
export const SESSION_EXPIRED_MESSAGE = "Your reset session has expired. Request a new code.";

/** "otp": Supabase rejected the code. "session": the code passed but the session it issued is not usable. */
export type RecoveryFailure = { ok: false; stage: "otp" | "session"; code?: string; message: string };
export type RecoveryResult = { ok: true; sessionId: string } | RecoveryFailure;

// Supabase answers wrong, expired and already-used codes alike (otp_expired), so one message covers all three.
// Anything else (e.g. a 429 rate limit, which names the wait) is shown as Supabase worded it.
export function recoveryCodeError(error: AuthErrorLike): string {
  return error.code === "otp_expired" ? BAD_CODE_MESSAGE : error.message;
}

function fail(stage: RecoveryFailure["stage"], message: string, error?: AuthErrorLike): RecoveryFailure {
  // Error code and status only: never the code, tokens or password.
  console.warn("[password-recovery] failed", { stage, code: error?.code, status: error?.status });
  return { ok: false, stage, code: error?.code, message };
}

/**
 * Verifies the 6-digit code. On success returns the id of the session Supabase issued for it.
 * Supabase tags every code-verified session's amr as "otp" (signup codes too), so the recovery
 * session is identified by that session id, not by amr.
 */
export async function verifyRecoveryCode(auth: RecoveryAuth, email: string, token: string): Promise<RecoveryResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await auth.verifyOtp({ email: normalizedEmail, token: token.trim(), type: "recovery" });
  if (error) return fail("otp", recoveryCodeError(error), error);
  if (!data.session) return fail("session", SESSION_EXPIRED_MESSAGE);

  // Read back the persisted session (JWT verified) and make sure it belongs to the address that asked.
  const { data: claimsData } = await auth.getClaims();
  const claims = claimsData?.claims;
  const sessionId = typeof claims?.session_id === "string" ? claims.session_id : null;
  if (!sessionId || String(claims?.email ?? "").toLowerCase() !== normalizedEmail) {
    return fail("session", SESSION_EXPIRED_MESSAGE);
  }
  return { ok: true, sessionId };
}

/** Saves the new password, only on the exact session verifyRecoveryCode issued (not any signed-in session). */
export async function updateRecoveredPassword(
  auth: RecoveryAuth,
  sessionId: string,
  password: string
): Promise<RecoveryResult> {
  const { data } = await auth.getClaims();
  if (!sessionId || data?.claims?.session_id !== sessionId) return fail("session", SESSION_EXPIRED_MESSAGE);
  const { error } = await auth.updateUser({ password });
  if (error) return fail("session", error.message, error);
  return { ok: true, sessionId };
}
