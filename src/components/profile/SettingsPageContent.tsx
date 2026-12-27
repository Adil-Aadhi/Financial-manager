"use client";

import { useState } from "react";
import { Globe, Layers, LockKeyhole, Palette, ShieldCheck, UserRound } from "lucide-react";
import { useAuthenticatedApp } from "@/components/auth/AuthenticatedAppProvider";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { ChangePasswordCard } from "@/components/profile/ChangePasswordCard";
import { CurrencySettingsForm } from "@/components/profile/CurrencySettingsForm";
import { OfflineProfileSettingsForm } from "@/components/profile/OfflineProfileSettingsForm";
import { SecuritySettingsCard } from "@/components/profile/SecuritySettingsCard";
import { MultiWorkspacePreview } from "@/components/settings/MultiWorkspacePreview";
import { SettingsNavigation, settingsPanelId, type SettingsCategory } from "@/components/settings/SettingsNavigation";
import { SettingsSessionFooter } from "@/components/settings/SettingsSessionFooter";
import { AccentPicker } from "@/components/theme/AccentPicker";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Card } from "@/components/ui/Card";

type CategoryId = "profile" | "regional" | "workspaces" | "appearance" | "security" | "app-lock";

const CATEGORIES: readonly SettingsCategory<CategoryId>[] = [
  { id: "profile", label: "Profile", description: "Name and email", Icon: UserRound },
  { id: "regional", label: "Regional Settings", description: "Manage your currency preferences.", Icon: Globe },
  { id: "appearance", label: "Appearance", description: "Theme and colour", Icon: Palette },
  { id: "security", label: "Security", description: "Password", Icon: ShieldCheck },
  { id: "app-lock", label: "App Lock", description: "MPIN and Face ID", Icon: LockKeyhole },
  {
    id: "workspaces",
    label: "Multi-Workspace",
    description: "Manage your financial regions.",
    Icon: Layers,
    badge: "Soon",
  },
];

const HEADINGS: Record<CategoryId, string> = {
  profile: "Your name and sign-in email.",
  regional: "Manage your currency preferences.",
  workspaces: "Manage your financial regions.",
  appearance: "How the app looks on this device.",
  security: "Keep your account secure.",
  "app-lock": "Lock the app on this device with an MPIN or Face ID.",
};

export function SettingsPageContent() {
  const { id: ownerId, email, profile } = useAuthenticatedApp();
  // Local UI state: switching categories never reloads the page. Profile is always first.
  const [active, setActive] = useState<CategoryId>("profile");
  const category = CATEGORIES.find((item) => item.id === active)!;

  const content: Record<CategoryId, React.ReactNode> = {
    profile: (
      <Card>
        <OfflineProfileSettingsForm ownerId={ownerId} serverProfile={profile} userEmail={email} />
      </Card>
    ),
    regional: (
      <Card>
        <OfflineProfileSettingsForm
          ownerId={ownerId}
          serverProfile={profile}
          userEmail={email}
          Form={CurrencySettingsForm}
        />
      </Card>
    ),
    workspaces: <MultiWorkspacePreview />,
    appearance: (
      <Card>
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-fg-muted">Mode</span>
            <ThemeToggle />
          </div>
          <div className="space-y-2.5 border-t border-line pt-5">
            <span className="text-sm text-fg-muted">Colour</span>
            <AccentPicker />
          </div>
        </div>
      </Card>
    ),
    security: <ChangePasswordCard />,
    "app-lock": <SecuritySettingsCard />,
  };

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      {/* Desktop: sticky sidebar with the session footer always at its bottom. */}
      <aside className="glass glass-edge hidden rounded-2xl p-3 lg:sticky lg:top-28 lg:flex lg:max-h-[calc(100dvh-8.5rem)] lg:flex-col">
        <h1 className="px-3 pb-3 pt-2 text-[22px] font-semibold tracking-tight text-fg">Settings</h1>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SettingsNavigation categories={CATEGORIES} active={active} onSelect={setActive} orientation="vertical" />
        </div>
        <SettingsSessionFooter name={profile.full_name ?? ""} email={email} />
      </aside>

      {/* Mobile and tablet: title, then a category strip that stays under the navbar with Sign out beside it. */}
      <div className="contents lg:hidden">
        <h1 className="mb-3 text-[22px] font-semibold leading-tight tracking-tight text-fg sm:text-[28px]">Settings</h1>
        <div className="glass glass-float glass-edge sticky top-[calc(max(0.75rem,env(safe-area-inset-top))+4rem)] z-30 mb-4 flex items-center gap-1 rounded-2xl p-1.5 sm:top-[calc(max(0.75rem,env(safe-area-inset-top))+4.5rem)] sm:mb-6">
          <SettingsNavigation categories={CATEGORIES} active={active} onSelect={setActive} orientation="horizontal" />
          <div className="ml-1 border-l border-line pl-1">
            <SignOutButton variant="icon" className="h-10 w-10 text-danger" />
          </div>
        </div>
      </div>

      <section
        id={settingsPanelId(active)}
        role="tabpanel"
        aria-label={category.label}
        tabIndex={0}
        key={active}
        className="min-w-0 max-w-2xl animate-rise focus-visible:outline-none"
      >
        <header className="mb-4 sm:mb-5">
          <h2 className="text-lg font-semibold tracking-tight text-fg">{category.label}</h2>
          <p className="mt-0.5 text-sm text-fg-muted">{HEADINGS[active]}</p>
        </header>
        {content[active]}
      </section>
    </div>
  );
}
