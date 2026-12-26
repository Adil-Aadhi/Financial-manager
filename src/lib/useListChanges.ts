"use client";

import { useEffect, useState } from "react";
import { initialListChanges, nextListChanges, NO_IDS } from "@/lib/listChanges";

/** Matches `row-fresh` and `animate-row-out` in globals.css. */
const HIGHLIGHT_MS = 1400;
const COLLAPSE_MS = 260;

/** Tracks which rows were just added (highlight) or removed (collapse). `items` must be a stable array. */
export function useListChanges<T extends { id: string }>(items: readonly T[]) {
  const [changes, setChanges] = useState(() => initialListChanges(items));
  if (changes.items !== items) setChanges(nextListChanges(changes, items));

  const { added, leaving } = changes;

  useEffect(() => {
    if (added.size === 0) return;
    const timer = setTimeout(() => setChanges((current) => ({ ...current, added: NO_IDS })), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    if (leaving.length === 0) return;
    const timer = setTimeout(() => setChanges((current) => ({ ...current, leaving: [] })), COLLAPSE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  return { added, leaving };
}
