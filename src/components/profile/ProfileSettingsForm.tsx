"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, User } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { AvatarPicker } from "@/components/profile/AvatarPicker";
import { Profile } from "@/lib/supabase/profile";
import { updateProfile } from "@/app/actions/profile";
import { markOfflineDataStale } from "@/lib/offline/bootstrap";
import { useOnlineStatus } from "@/lib/offline/useOnlineStatus";
import { toastSaved } from "@/lib/toast";

interface ProfileSettingsFormProps {
  initialProfile: Profile;
  userEmail: string;
}

export function ProfileSettingsForm({ initialProfile, userEmail }: ProfileSettingsFormProps) {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const [isPending, startTransition] = useTransition();

  const [fullName, setFullName] = useState(initialProfile.full_name || "");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: string }>({});

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    if (!isOnline) {
      setErrorMessage("Connect to the internet to save profile changes.");
      return;
    }

    if (!fullName.trim()) {
      setFieldErrors({ fullName: "Name is required" });
      return;
    }

    startTransition(async () => {
      const res = await updateProfile({ fullName: fullName.trim() });
      if (!res.success) {
        setErrorMessage(res.error || "Failed to update profile.");
      } else {
        markOfflineDataStale();
        toastSaved("Profile saved");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage && (
        <Alert variant="error" onClose={() => setErrorMessage(null)}>
          {errorMessage}
        </Alert>
      )}
      {!isOnline && (
        <Alert variant="info">
          Your saved profile is available offline. Profile changes require an internet connection.
        </Alert>
      )}

      <div className="flex items-center gap-3">
        <AvatarPicker name={fullName.trim() || userEmail} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-fg">{fullName.trim() || "Your name"}</p>
          <p className="truncate text-xs text-fg-subtle">{userEmail}</p>
        </div>
      </div>

      <Input
        label="Name"
        id="profile-fullname"
        name="fullName"
        placeholder="Your name"
        value={fullName}
        onChange={(e) => {
          setFullName(e.target.value);
          if (fieldErrors.fullName) setFieldErrors({});
        }}
        error={fieldErrors.fullName}
        leftIcon={<User className="h-4 w-4" />}
        disabled={isPending || !isOnline}
      />

      <Input
        label="Email"
        id="profile-email"
        name="email"
        type="email"
        value={userEmail}
        readOnly
        disabled
        leftIcon={<Mail className="h-4 w-4" />}
        rightElement={<Lock className="mr-1 h-3.5 w-3.5 text-fg-subtle" aria-label="Locked" />}
      />

      <Button
        type="submit"
        size="lg"
        isLoading={isPending}
        disabled={!isOnline}
        className="w-full sm:w-auto"
      >
        {isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
