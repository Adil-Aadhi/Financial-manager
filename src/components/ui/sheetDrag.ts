/** Where a bottom sheet ends up when the finger lifts. Heights are the visible part of the sheet, in px. */
export type SheetRest =
  | { kind: "close" }
  | { kind: "minimized" }
  | { kind: "normal" }
  | { kind: "height"; height: number };

export interface SheetRelease {
  height: number;
  /** Speed at release in px/ms. Positive is downwards. */
  velocity: number;
  startedMinimized: boolean;
  /** Only the line and the title are visible. */
  minHeight: number;
  /** The height the sheet opens at, set by its content. It is also the tallest it can be. */
  normalHeight: number;
}

/** Dragged this far below the title: the user pulled the sheet off the screen. */
const CLOSE_DISTANCE = 24;
/** Close enough to a resting height to settle on it. */
const SNAP_DISTANCE = 20;
const FLICK_VELOCITY = 0.6;

/**
 * How strong the blur behind the sheet is, from 0 (minimized) to 1. Relative to the sheet's own default
 * height, so a small confirmation gets the same full blur as a long form.
 */
export function backdropStrength(height: number, minHeight: number, normalHeight: number) {
  if (height >= normalHeight) return 1;
  return Math.max(0, (height - minHeight) / (normalHeight - minHeight));
}

/** The sheet stays where it was let go, except at the very bottom (close) or after a flick. */
export function restAfterDrag(release: SheetRelease): SheetRest {
  const { height, velocity, startedMinimized, minHeight, normalHeight } = release;

  if (velocity < -FLICK_VELOCITY || height > normalHeight - SNAP_DISTANCE) return { kind: "normal" };
  if (height < minHeight - CLOSE_DISTANCE) return { kind: "close" };
  if (velocity > FLICK_VELOCITY) return { kind: startedMinimized ? "close" : "minimized" };
  if (height < minHeight + SNAP_DISTANCE) return { kind: "minimized" };
  return { kind: "height", height };
}
