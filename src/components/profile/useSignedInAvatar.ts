"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useAuthenticatedApp } from "@/components/auth/AuthenticatedAppProvider";
import { parseAvatar, type AvatarId } from "@/lib/avatars";
import { offlineDb } from "@/lib/offline/db";

/**
 * The signed-in user's avatar. A stored offline page can carry an older choice than this device's
 * copy, and the device copy can be older than a fresh page, so the most recently updated one wins.
 */
export function useSignedInAvatar(): AvatarId | null {
  const { id, profile } = useAuthenticatedApp();
  const local = useLiveQuery(() => offlineDb.profiles.get(id), [id]);
  const localIsNewer =
    local != null && (Date.parse(local.updated_at ?? "") || 0) > (Date.parse(profile.updated_at ?? "") || 0);
  return parseAvatar(localIsNewer ? local.avatar_url : profile.avatar_url);
}
