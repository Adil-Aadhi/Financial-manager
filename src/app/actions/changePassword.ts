"use server";

import { createClient as createIsolatedClient } from "@supabase/supabase-js";
import { changePassword, type ChangePasswordResult } from "@/lib/auth/changePassword";
import { createClient } from "@/lib/supabase/server";

/** Takes only passwords: the account is always the cookie session's own user. */
export async function changePasswordAction(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<ChangePasswordResult> {
  const supabase = await createClient();
  return changePassword(
    {
      getCurrentUser: async () => (await supabase.auth.getUser()).data.user,
      // In-memory only: no cookies, no storage, no refresh timer. A new client for every request.
      createIsolatedAuth: () =>
        createIsolatedClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        }).auth,
      updatePassword: async (password) => ({ error: (await supabase.auth.updateUser({ password })).error }),
    },
    currentPassword,
    newPassword,
    confirmPassword
  );
}
