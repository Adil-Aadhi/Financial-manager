"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Check, CloudUpload } from "lucide-react";
import { Toaster as Sonner } from "sonner";
import { cn } from "@/lib/cn";
import { showSignedOutToast } from "@/lib/toast";

const DURATION_MS = 2600;

/** Round icon inside a ring that empties as the toast's time runs out. */
function RingIcon({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className={cn("relative flex h-9 w-9 items-center justify-center rounded-full bg-canvas/65", tone)}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeWidth="2" opacity="0.2" />
        <circle className="toast-ring" cx="18" cy="18" r="16.5" pathLength="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="toast-glyph">{children}</span>
    </span>
  );
}

/**
 * App-wide toasts (see src/lib/toast.ts). A clear "liquid glass" card that drops in from the top,
 * above the bottom nav. Its look and motion are `.liquid-toast` in globals.css.
 */
export function Toaster() {
  // Runs after Sonner's own effect, so it is already listening.
  useEffect(showSignedOutToast, []);

  return (
    <Sonner
      position="top-center"
      offset={{ top: "calc(env(safe-area-inset-top) + 16px)" }}
      mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)" }}
      duration={DURATION_MS}
      gap={10}
      style={{ "--toast-duration": `${DURATION_MS}ms` } as CSSProperties}
      icons={{
        success: (
          <RingIcon tone="text-accent">
            <Check className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />
          </RingIcon>
        ),
        info: (
          <RingIcon tone="text-info">
            <CloudUpload className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          </RingIcon>
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "liquid-toast flex w-full font-sans items-center gap-3 px-3 py-2.5 text-sm text-fg",
          icon: "shrink-0",
          content: "min-w-0 flex-1 pr-1",
          title: "font-semibold tracking-tight text-fg",
          description: "mt-0.5 text-balance text-xs leading-snug text-fg/85",
        },
      }}
    />
  );
}
