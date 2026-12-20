"use server";

import { createClient as createIsolatedClient } from "@supabase/supabase-js";
import {
  requestRecoveryCode,
  verifyRecoveryCodeForOwner,
  type RecoveryDeps,
  type RequestCodeResult,
  type VerifyCodeResult,
} from "@/lib/appLock/recovery";
import { createClient } from "@/lib/supabase/server";

const deps: RecoveryDeps = {
  // The cookie session is only read (the same getUser() every Server Action uses).
  getCurrentUser: async () => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  },
  // In-memory only: no cookies, no storage, no refresh timer. A new client for every request.
  createIsolatedAuth: () =>
    createIsolatedClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }).auth,
};

/** Emails the signed-in owner's registered address a recovery code. Never takes an email address. */
export async function requestAppLockRecoveryCode(ownerId: string): Promise<RequestCodeResult> {
  return requestRecoveryCode(deps, String(ownerId));
}

/** Confirms the code belongs to the signed-in owner. Does not change the browser session or password. */
export async function verifyAppLockRecoveryCode(ownerId: string, token: string): Promise<VerifyCodeResult> {
  return verifyRecoveryCodeForOwner(deps, String(ownerId), String(token));
}
