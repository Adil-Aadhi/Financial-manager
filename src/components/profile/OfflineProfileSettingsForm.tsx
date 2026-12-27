"use client";

import type { ComponentType } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ProfileSettingsForm } from "@/components/profile/ProfileSettingsForm";
import { offlineDb } from "@/lib/offline/db";
import { useOfflineRefresh } from "@/lib/offline/useOfflineRefresh";
import { useLocalContentMark } from "@/lib/perf";
import type { Profile, SupportedCurrency } from "@/lib/supabase/profile";

const SUPPORTED_CURRENCIES = new Set<SupportedCurrency>(["INR", "USD", "AED"]);

/** Loads the offline-first profile and hands it to a Settings form (name form by default, or the currency form). */
export function OfflineProfileSettingsForm({
  ownerId,
  serverProfile,
  userEmail,
  Form = ProfileSettingsForm,
}: {
  ownerId: string;
  serverProfile: Profile;
  userEmail: string;
  Form?: ComponentType<{ initialProfile: Profile; userEmail: string }>;
}) {
  const serverVersion = `${serverProfile.full_name}:${serverProfile.default_currency}:${serverProfile.updated_at ?? ""}`;

  useOfflineRefresh(ownerId, serverVersion, "the offline profile");

  const localProfile = useLiveQuery(async () => {
    const meta = await offlineDb.syncMeta.get(ownerId);
    if (!meta?.totalsMatch) return null;
    const profile = await offlineDb.profiles.get(ownerId);
    if (!profile) return null;

    const currency = profile.default_currency as SupportedCurrency;
    return {
      id: profile.id,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
      default_currency: SUPPORTED_CURRENCIES.has(currency) ? currency : "USD",
      created_at: profile.created_at ?? undefined,
      updated_at: profile.updated_at ?? undefined,
    } satisfies Profile;
  }, [ownerId]);
  useLocalContentMark(localProfile != null); // TEMPORARY perf (Step 3 Phase 0)

  const profile = localProfile ?? serverProfile;
  // Only the values the forms edit: saving an avatar must not reset a name that is being typed.
  const profileKey = `${profile.id}:${profile.full_name}:${profile.default_currency}`;

  return (
    <Form
      key={profileKey}
      initialProfile={profile}
      userEmail={userEmail}
    />
  );
}
