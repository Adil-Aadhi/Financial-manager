import React from "react";
import { AvatarArt } from "@/components/profile/AvatarArt";
import type { AvatarId } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { initialsOf } from "@/lib/format";

const SIZES = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-24 w-24 text-3xl",
} as const;

/** A person's round picture: the avatar they chose, or the letters of their name. */
export function UserAvatar({
  name,
  avatar = null,
  size = "md",
  className,
}: {
  name: string;
  avatar?: AvatarId | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand font-semibold text-accent-fg ring-2 ring-[var(--glass-edge)]",
        SIZES[size],
        className
      )}
      aria-hidden="true"
    >
      {avatar ? (
        <AvatarArt id={avatar} />
      ) : (
        <>
          <span className="absolute inset-0 bg-gradient-to-b from-white/25 to-transparent" />
          <span className="relative">{initialsOf(name)}</span>
        </>
      )}
    </span>
  );
}
