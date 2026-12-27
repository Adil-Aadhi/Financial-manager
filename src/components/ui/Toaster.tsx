"use client";

import { useEffect } from "react";
import { CheckCircle2, CloudUpload } from "lucide-react";
import { Toaster as Sonner } from "sonner";
import { showSignedOutToast } from "@/lib/toast";

/** App-wide toasts (see src/lib/toast.ts). Glass card that slides in from the top, above the bottom nav. */
export function Toaster() {
  // Runs after Sonner's own effect, so it is already listening.
  useEffect(showSignedOutToast, []);

  return (
    <Sonner
      position="top-center"
      offset={{ top: "calc(env(safe-area-inset-top) + 16px)" }}
      mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)" }}
      duration={2600}
      gap={10}
      icons={{
        success: (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        ),
        info: (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-info/15 text-info">
            <CloudUpload className="h-4 w-4" />
          </span>
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "glass-strong glass-float glass-edge flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-fg",
          icon: "shrink-0",
          title: "font-medium text-fg",
          description: "mt-0.5 text-xs text-fg-muted",
        },
      }}
    />
  );
}
