import React from "react";
import { cn } from "@/lib/cn";

/**
 * The coloured part of a progress bar. Put it inside a rounded track with `overflow-hidden`.
 * It slides (transform) instead of changing width, so it never triggers layout while moving, and
 * grows in from empty when it first appears.
 */
export function ProgressFill({
  percent,
  className,
  style,
}: {
  percent: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const filled = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  return (
    <span
      className={cn(
        "block h-full w-full animate-bar-in rounded-full transition-transform duration-500 ease-smooth",
        className
      )}
      style={{ ...style, transform: `translateX(${filled - 100}%)` }}
    />
  );
}
