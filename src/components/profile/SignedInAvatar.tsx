"use client";

import { UserAvatar } from "@/components/layout/UserAvatar";
import { useSignedInAvatar } from "./useSignedInAvatar";

/** The signed-in user's own picture (navbar and Settings sidebar). */
export function SignedInAvatar({ name }: { name: string }) {
  return <UserAvatar name={name} avatar={useSignedInAvatar()} size="sm" />;
}
