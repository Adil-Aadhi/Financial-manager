/** Pure App Lock rules: attempt limits, delays and the background timeout. No storage, no DOM. */

export const PIN_LENGTH = 6;
export const BACKGROUND_LOCK_MS = 30_000;
export const HEARTBEAT_MS = 10_000;
export const MAX_FAILED_ATTEMPTS = 10;
const FREE_ATTEMPTS = 5;
/** Wait after failure 5, 6, 7, 8 and 9. Failure 10 requires recovery instead. */
const DELAYS_MS = [30_000, 60_000, 120_000, 300_000, 600_000];

export interface AttemptState {
  failedAttempts: number;
  lockedUntil: number | null;
}

export interface UnlockSession {
  ownerId: string;
  unlockedAt: number;
  lastActiveAt: number;
  hiddenAt: number | null;
}

export function attemptDelayMs(failedAttempts: number) {
  if (failedAttempts < FREE_ATTEMPTS || failedAttempts >= MAX_FAILED_ATTEMPTS) return 0;
  return DELAYS_MS[failedAttempts - FREE_ATTEMPTS];
}

export function isRecoveryRequired(state: AttemptState) {
  return state.failedAttempts >= MAX_FAILED_ATTEMPTS;
}

/** Milliseconds until another MPIN attempt is allowed; 0 when one is allowed now. */
export function remainingDelayMs(state: AttemptState, now: number) {
  return state.lockedUntil !== null && state.lockedUntil > now ? state.lockedUntil - now : 0;
}

export function attemptsLeft(state: AttemptState) {
  return Math.max(0, MAX_FAILED_ATTEMPTS - state.failedAttempts);
}

/** Counted before the hash is checked, so closing the app mid-check still uses an attempt. */
export function countAttempt<T extends AttemptState>(state: T): T {
  return { ...state, failedAttempts: state.failedAttempts + 1 };
}

/** After a counted attempt turned out wrong: start any delay its count earns. */
export function applyFailure<T extends AttemptState>(state: T, now: number): T {
  const delay = attemptDelayMs(state.failedAttempts);
  return { ...state, lockedUntil: delay ? now + delay : null };
}

export function applySuccess<T extends AttemptState>(state: T): T {
  return { ...state, failedAttempts: 0, lockedUntil: null };
}

/** True once a reference time is 30s or more in the past (or in the future: a moved clock locks). */
export function hasTimedOut(since: number, now: number) {
  const elapsed = now - since;
  return !(elapsed >= 0 && elapsed < BACKGROUND_LOCK_MS);
}

/** Whether this document may open unlocked from the tab's earlier unlock for this owner. */
export function isSessionValid(session: UnlockSession | null, ownerId: string, now: number) {
  if (!session || session.ownerId !== ownerId) return false;
  return !hasTimedOut(session.hiddenAt ?? session.lastActiveAt, now);
}
