"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil } from "lucide-react";
import { updateProfile } from "@/app/actions/profile";
import { useAuthenticatedApp } from "@/components/auth/AuthenticatedAppProvider";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { AVATARS, storedAvatar, type AvatarId } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { markOfflineDataStale } from "@/lib/offline/bootstrap";
import { offlineDb } from "@/lib/offline/db";
import { useOnlineStatus } from "@/lib/offline/useOnlineStatus";
import { toastSaved } from "@/lib/toast";
import { useSignedInAvatar } from "./useSignedInAvatar";

/** The profile picture with a pencil; opens the avatar chooser. */
export function AvatarPicker({ name }: { name: string }) {
  const avatar = useSignedInAvatar();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Change your avatar"
        className="pressable relative shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <UserAvatar name={name} avatar={avatar} size="lg" />
        <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-fg ring-2 ring-canvas">
          <Pencil className="h-3 w-3" aria-hidden="true" />
        </span>
      </button>
      {isOpen && <AvatarModal name={name} current={avatar} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function AvatarModal({
  name,
  current,
  onClose,
}: {
  name: string;
  current: AvatarId | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const { id: ownerId } = useAuthenticatedApp();
  const isOnline = useOnlineStatus();
  const [selected, setSelected] = useState<AvatarId | null>(current);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const save = () => {
    if (isPending) return;
    if (selected === current) return onClose();
    setError(null);
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof updateProfile>>;
      try {
        result = await updateProfile({ avatar: selected });
      } catch {
        result = { success: false, error: "Couldn't reach the server. Check your connection and try again." };
      }
      if (!result.success) {
        setError(result.error ?? "Unable to save your avatar.");
        return;
      }
      // Show it everywhere at once; the refresh below then downloads the saved profile.
      await offlineDb.profiles
        .update(ownerId, { avatar_url: storedAvatar(selected), updated_at: result.data?.updatedAt })
        .catch(() => undefined);
      onClose();
      toastSaved("Avatar saved");
      markOfflineDataStale();
      router.refresh();
    });
  };

  const options: Array<{ id: AvatarId | null; label: string }> = [{ id: null, label: "Your name letters" }, ...AVATARS];

  return (
    <Modal isOpen onClose={onClose} title="Choose your avatar" description="It follows your account to every device." size="sm">
      <div className="space-y-5">
        {error && (
          <Alert variant="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {!isOnline && <Alert variant="info">Connect to the internet to change your avatar.</Alert>}

        <div className="flex justify-center pt-1">
          <UserAvatar key={selected ?? "letters"} name={name} avatar={selected} size="xl" className="animate-fade" />
        </div>

        <div role="group" aria-label="Avatars" className="mx-auto grid max-w-80 grid-cols-4 justify-items-center gap-y-4">
          {options.map(({ id, label }) => {
            const isSelected = id === selected;
            return (
              <button
                key={id ?? "letters"}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={isSelected}
                disabled={isPending}
                onClick={() => setSelected(id)}
                className="pressable relative flex cursor-pointer rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed"
              >
                <UserAvatar
                  name={name}
                  avatar={id}
                  className={cn("h-14 w-14 text-lg", isSelected && "ring-[3px] ring-accent")}
                />
                {isSelected && (
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-fg">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <Button size="lg" className="w-full" onClick={save} isLoading={isPending} disabled={isPending || !isOnline}>
          {isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </Modal>
  );
}
