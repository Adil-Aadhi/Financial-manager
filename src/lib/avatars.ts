/**
 * Ready-made profile pictures. The choice is stored on the account in profiles.avatar_url as
 * "avatar:<id>" (never a web address), so it follows the user to every device. Any other value,
 * such as a photo link from a sign-in provider, is ignored and the name letters are shown.
 */
export const AVATARS = [
  { id: "boy", label: "Young boy" },
  { id: "funky-boy", label: "Funky boy" },
  { id: "gentleman", label: "Gentleman" },
  { id: "girl", label: "Young girl" },
  { id: "funky-girl", label: "Funky girl" },
  { id: "lady", label: "Lady" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

const PREFIX = "avatar:";

export function isAvatarId(value: unknown): value is AvatarId {
  return AVATARS.some((avatar) => avatar.id === value);
}

/** The chosen avatar, or null to show the name letters. */
export function parseAvatar(stored: string | null | undefined): AvatarId | null {
  if (!stored?.startsWith(PREFIX)) return null;
  const id = stored.slice(PREFIX.length);
  return isAvatarId(id) ? id : null;
}

export function storedAvatar(id: AvatarId | null) {
  return id === null ? null : `${PREFIX}${id}`;
}
