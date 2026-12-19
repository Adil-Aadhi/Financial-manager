import { describe, expect, it } from "vitest";
import {
  applyFailure,
  applySuccess,
  attemptDelayMs,
  attemptsLeft,
  countAttempt,
  isRecoveryRequired,
  isSessionValid,
  remainingDelayMs,
  type AttemptState,
} from "./policy";

function fail(state: AttemptState, now: number) {
  return applyFailure(countAttempt(state), now);
}

describe("App Lock attempt policy", () => {
  it("allows five free attempts, then escalating delays", () => {
    let state: AttemptState = { failedAttempts: 0, lockedUntil: null };
    for (let i = 1; i <= 4; i += 1) {
      state = fail(state, 1_000);
      expect(remainingDelayMs(state, 1_000)).toBe(0);
    }
    state = fail(state, 1_000); // 5th failure
    expect(remainingDelayMs(state, 1_000)).toBe(30_000);
    expect(remainingDelayMs(state, 31_000)).toBe(0);
    expect([5, 6, 7, 8, 9].map(attemptDelayMs)).toEqual([30_000, 60_000, 120_000, 300_000, 600_000]);
    expect(attemptsLeft(state)).toBe(5);
  });

  it("requires recovery after ten failures and never delays instead", () => {
    let state: AttemptState = { failedAttempts: 0, lockedUntil: null };
    for (let i = 1; i <= 9; i += 1) state = fail(state, 0);
    expect(isRecoveryRequired(state)).toBe(false);
    state = fail(state, 0);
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
