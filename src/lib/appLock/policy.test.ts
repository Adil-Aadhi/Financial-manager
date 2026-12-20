import { describe, expect, it } from "vitest";
import {
  applySuccess,
  attemptsLeft,
  countAttempt,
  isRecoveryRequired,
  isSessionValid,
  type AttemptState,
} from "./policy";

describe("App Lock attempt policy", () => {
  it("allows failures 1 to 9 with no wait", () => {
    let state: AttemptState = { failedAttempts: 0, lockedUntil: null };
    for (let i = 1; i <= 9; i += 1) {
      state = countAttempt(state);
      expect(state.lockedUntil).toBeNull();
      expect(isRecoveryRequired(state)).toBe(false);
      expect(attemptsLeft(state)).toBe(10 - i);
    }
  });

  it("clears a delay left in a record saved by the old policy", () => {
    expect(countAttempt({ failedAttempts: 5, lockedUntil: 99_999 }).lockedUntil).toBeNull();
  });

  it("requires recovery on the tenth failure", () => {
    let state: AttemptState = { failedAttempts: 0, lockedUntil: null };
    for (let i = 1; i <= 9; i += 1) state = countAttempt(state);
    expect(isRecoveryRequired(state)).toBe(false);
    state = countAttempt(state);
    expect(state.failedAttempts).toBe(10);
    expect(isRecoveryRequired(state)).toBe(true);
    expect(state.lockedUntil).toBeNull();
    expect(attemptsLeft(state)).toBe(0);
  });

  it("counts the attempt before the result is known and resets on success", () => {
    const counted = countAttempt({ failedAttempts: 3, lockedUntil: null });
    expect(counted.failedAttempts).toBe(4);
    expect(applySuccess({ failedAttempts: 7, lockedUntil: 99 })).toEqual({ failedAttempts: 0, lockedUntil: null });
  });
});

describe("App Lock unlock session", () => {
  const base = { ownerId: "owner-a", unlockedAt: 0, lastActiveAt: 0, hiddenAt: null };

  it("expires at exactly 30 seconds in the background", () => {
    const session = { ...base, hiddenAt: 10_000 };
    expect(isSessionValid(session, "owner-a", 10_000 + 29_900)).toBe(true);
    expect(isSessionValid(session, "owner-a", 10_000 + 30_000)).toBe(false);
  });

  it("uses the last foreground heartbeat when the app never reported going hidden", () => {
    const session = { ...base, lastActiveAt: 5_000 };
    expect(isSessionValid(session, "owner-a", 34_999)).toBe(true);
    expect(isSessionValid(session, "owner-a", 35_000)).toBe(false);
  });

  it("is isolated per owner and locks when missing or when the clock moved back", () => {
    expect(isSessionValid({ ...base, lastActiveAt: 1_000 }, "owner-b", 1_000)).toBe(false);
    expect(isSessionValid(null, "owner-a", 0)).toBe(false);
    expect(isSessionValid({ ...base, lastActiveAt: 50_000 }, "owner-a", 49_000)).toBe(false);
  });
});
