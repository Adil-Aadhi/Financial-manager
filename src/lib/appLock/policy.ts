/** Pure App Lock rules: attempt limit and the background timeout. No storage, no DOM. */

export const PIN_LENGTH = 6;
export const BACKGROUND_LOCK_MS = 30_000;
export const HEARTBEAT_MS = 10_000;
/** Failures 1–9 may retry at once; failure 10 requires email recovery. There are no waits. */
export const MAX_FAILED_ATTEMPTS = 10;

export interface AttemptState {
  failedAttempts: number;
  /** No longer used (delays were removed); always written as null, kept so stored records still parse. */
  lockedUntil: number | null;
}

export interface UnlockSession {
  ownerId: string;
  unlockedAt: number;
  lastActiveAt: number;
  hiddenAt: number | null;
}

export function isRecoveryRequired(state: AttemptState) {
  return state.failedAttempts >= MAX_FAILED_ATTEMPTS;
}

export function attemptsLeft(state: AttemptState) {
  return Math.max(0, MAX_FAILED_ATTEMPTS - state.failedAttempts);
}

/** Counted before the hash is checked, so closing the app mid-check still uses an attempt. */
export function countAttempt<T extends AttemptState>(state: T): T {
  return { ...state, failedAttempts: state.failedAttempts + 1, lockedUntil: null };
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
