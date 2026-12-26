"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

/**
 * The path the navigation should highlight: the link just tapped, or the current page. The
 * highlight moves on the tap instead of waiting for the new page to arrive.
 * Pass `setTappedPath` through the link's `onNavigate`, which skips new-tab clicks.
 */
export function useTappedPath() {
  const pathname = usePathname();
  const [tappedPath, setTappedPath] = useState<string | null>(null);
  const [previousPathname, setPreviousPathname] = useState(pathname);

  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setTappedPath(null);
  }

  return { pathname, highlightedPath: tappedPath ?? pathname, setTappedPath };
}
