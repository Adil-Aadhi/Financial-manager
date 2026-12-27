import { SignOutButton } from "@/components/auth/SignOutButton";
import { SignedInAvatar } from "@/components/profile/SignedInAvatar";

/** Desktop sidebar footer: who is signed in, and the existing sign-out flow. */
export function SettingsSessionFooter({ name, email }: { name: string; email: string }) {
  return (
    <div className="mt-3 border-t border-line pt-3">
      <div className="flex items-center gap-3 px-3 py-2">
        <SignedInAvatar name={name || email} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-fg">{name || "Signed in"}</p>
          <p className="truncate text-xs text-fg-subtle">{email}</p>
        </div>
      </div>
      <SignOutButton />
    </div>
  );
}
