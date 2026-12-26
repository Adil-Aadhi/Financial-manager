import { describe, expect, it } from "vitest";
import { backdropStrength, restAfterDrag, type SheetRelease } from "./sheetDrag";

const release = (overrides: Partial<SheetRelease>) =>
  restAfterDrag({
    height: 400,
    velocity: 0,
    startedMinimized: false,
    minHeight: 80,
    normalHeight: 500,
    ...overrides,
  });

describe("restAfterDrag", () => {
  it("stays at the height where it was let go", () => {
    expect(release({ height: 330 })).toEqual({ kind: "height", height: 330 });
    expect(release({ height: 200 })).toEqual({ kind: "height", height: 200 });
  });

  it("closes when dragged to the bottom from any height", () => {
    expect(release({ height: 20 })).toEqual({ kind: "close" });
    expect(release({ height: 20, velocity: 2 })).toEqual({ kind: "close" });
    expect(release({ height: 20, startedMinimized: true })).toEqual({ kind: "close" });
  });

  it("minimizes, not closes, on a quick flick down", () => {
    expect(release({ height: 420, velocity: 1.5 })).toEqual({ kind: "minimized" });
  });

  it("closes on a flick down when already minimized", () => {
    expect(release({ height: 70, velocity: 1.5, startedMinimized: true })).toEqual({ kind: "close" });
  });

  it("opens back up on a flick up", () => {
    expect(release({ height: 150, velocity: -1.5, startedMinimized: true })).toEqual({ kind: "normal" });
    expect(release({ height: 560, velocity: -1.5 })).toEqual({ kind: "normal" });
  });

  it("settles on the title or the normal height when nearly there", () => {
    expect(release({ height: 92 })).toEqual({ kind: "minimized" });
    expect(release({ height: 70 })).toEqual({ kind: "minimized" });
    expect(release({ height: 490 })).toEqual({ kind: "normal" });
  });

  it("never grows past the height it opened at", () => {
    expect(release({ height: 900 })).toEqual({ kind: "normal" });
    expect(release({ height: 300, normalHeight: 240 })).toEqual({ kind: "normal" });
  });
});

describe("backdropStrength", () => {
  it("is full at the default height, whatever that height is", () => {
    expect(backdropStrength(220, 80, 220)).toBe(1);
    expect(backdropStrength(700, 80, 700)).toBe(1);
  });

  it("weakens as the sheet gets shorter and is gone once it is minimized", () => {
    const steps = [500, 290, 185, 80, 0].map((height) => backdropStrength(height, 80, 500));
    expect(steps).toEqual([1, 0.5, 0.25, 0, 0]);
  });
});
