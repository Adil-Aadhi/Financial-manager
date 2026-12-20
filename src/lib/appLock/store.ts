/**
 * App Lock storage. Separate from Supabase auth and from the offline IndexedDB database.
 *
 * - localStorage "at:app-lock:<ownerId>": that owner's lock on this device (MPIN hash, attempts,
 *   Face ID credential reference). Owner- and device-specific.
 * - localStorage "at:app-lock-owners": owners with a lock on this device, read by the pre-paint
 *   script, which must decide synchronously before first paint (IndexedDB is async).
 * - sessionStorage "at:app-lock-session": the last unlock in this app session. Written only after
 *   a successful unlock and removed whenever the app locks, so a reload can never skip the lock.
 *
 * Everything here can be edited by someone with developer tools: this is a privacy lock for the
 * screen, not encryption of local data.
 */
import { verifyPin, type PinHash } from "@/lib/appLock/pin";
import { applySuccess, countAttempt, isRecoveryRequired, type UnlockSession } from "@/lib/appLock/policy";

export const LOCK_RECORD_PREFIX = "at:app-lock:";
export const LOCK_OWNERS_KEY = "at:app-lock-owners";
export const LOCK_SESSION_KEY = "at:app-lock-session";
/** Fired on window after any lock record change, so the gate and Settings re-read it. */
export const APP_LOCK_CHANGED_EVENT = "at:app-lock-changed";

export interface AppLockRecord {
  v: 1;
  ownerId: string;
  pin: PinHash;
  failedAttempts: number;
  lockedUntil: number | null;
  webauthn: { credentialId: string; createdAt: number } | null;
  /** Bumped when the MPIN is reset (Phase 2 recovery), which drops the Face ID reference. */
  credentialEpoch: number;
  createdAt: number;
  updatedAt: number;
}

export type LockRecordResult =
  | { status: "none" }
  | { status: "ok"; record: AppLockRecord }
  /** Present but unreadable: the gate treats it as locked with recovery required (fails closed). */
  | { status: "corrupt" };

type KeyValue = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function local(): KeyValue | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function session(): KeyValue | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

function parse(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined; // distinct from "missing"
  }
}

const isInt = (value: unknown) => Number.isInteger(value) && (value as number) >= 0;
const isTime = (value: unknown) => typeof value === "number" && Number.isFinite(value);

function isPinHash(value: unknown): value is PinHash {
  const pin = value as PinHash;
  return (
    !!pin &&
    pin.alg === "PBKDF2-SHA256" &&
    isInt(pin.iterations) &&
    pin.iterations > 0 &&
    typeof pin.salt === "string" &&
    pin.salt.length > 0 &&
    typeof pin.hash === "string" &&
    pin.hash.length > 0
  );
}

function isLockRecord(value: unknown, ownerId: string): value is AppLockRecord {
  const record = value as AppLockRecord;
  return (
    !!record &&
    record.v === 1 &&
    record.ownerId === ownerId &&
    isPinHash(record.pin) &&
    isInt(record.failedAttempts) &&
    (record.lockedUntil === null || isTime(record.lockedUntil)) &&
    (record.webauthn === null ||
      (!!record.webauthn &&
        typeof record.webauthn.credentialId === "string" &&
        record.webauthn.credentialId.length > 0)) &&
    isInt(record.credentialEpoch) &&
    isTime(record.createdAt) &&
    isTime(record.updatedAt)
  );
}

export function readLockRecord(ownerId: string, store = local()): LockRecordResult {
  const value = parse(store?.getItem(LOCK_RECORD_PREFIX + ownerId) ?? null);
  if (value === null) return { status: "none" };
  return isLockRecord(value, ownerId) ? { status: "ok", record: value } : { status: "corrupt" };
}

export function readLockOwners(store = local()): string[] {
  const value = parse(store?.getItem(LOCK_OWNERS_KEY) ?? null);
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string" && !!id) : [];
}

function writeLockOwners(owners: string[], store: KeyValue) {
  if (owners.length) store.setItem(LOCK_OWNERS_KEY, JSON.stringify([...new Set(owners)]));
  else store.removeItem(LOCK_OWNERS_KEY);
}

function notify() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(APP_LOCK_CHANGED_EVENT));
}

export function writeLockRecord(record: AppLockRecord, store = local()) {
  if (!store) throw new Error("This browser blocks local storage, so App Lock can't be used.");
  store.setItem(LOCK_RECORD_PREFIX + record.ownerId, JSON.stringify(record));
  const owners = readLockOwners(store);
  if (!owners.includes(record.ownerId)) writeLockOwners([...owners, record.ownerId], store);
  notify();
}

/** Disable App Lock (or Remove Data sign-out) for exactly one owner. Other owners are untouched. */
export function removeLockRecord(ownerId: string, store = local(), unlockStore = session()) {
  if (!store) return;
  store.removeItem(LOCK_RECORD_PREFIX + ownerId);
  writeLockOwners(readLockOwners(store).filter((id) => id !== ownerId), store);
  if (readUnlockSession(unlockStore)?.ownerId === ownerId) clearUnlockSession(unlockStore);
  notify();
}

/** Keeps the owners index matching the records, e.g. after a record was removed by hand. */
export function syncLockOwner(ownerId: string, hasRecord: boolean, store = local()) {
  if (!store) return;
  const owners = readLockOwners(store);
  if (hasRecord && !owners.includes(ownerId)) writeLockOwners([...owners, ownerId], store);
  if (!hasRecord && owners.includes(ownerId)) writeLockOwners(owners.filter((id) => id !== ownerId), store);
}

export function newLockRecord(ownerId: string, pin: PinHash, now: number): AppLockRecord {
  return {
    v: 1,
    ownerId,
    pin,
    failedAttempts: 0,
    lockedUntil: null,
    webauthn: null,
    credentialEpoch: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function readUnlockSession(store = session()): UnlockSession | null {
  const value = parse(store?.getItem(LOCK_SESSION_KEY) ?? null) as UnlockSession | null | undefined;
  if (
    !value ||
    typeof value.ownerId !== "string" ||
    !isTime(value.unlockedAt) ||
    !isTime(value.lastActiveAt) ||
    !(value.hiddenAt === null || isTime(value.hiddenAt))
  ) {
    return null;
  }
  return value;
}

export function writeUnlockSession(value: UnlockSession, store = session()) {
  try {
    store?.setItem(LOCK_SESSION_KEY, JSON.stringify(value));
  } catch {
    // Without sessionStorage every document load simply starts locked.
  }
}

export function clearUnlockSession(store = session()) {
  try {
    store?.removeItem(LOCK_SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
}

export type PinAttemptResult =
  | { status: "ok"; record: AppLockRecord }
  | { status: "wrong"; record: AppLockRecord }
  | { status: "recovery" };

/**
 * One MPIN check against the stored record, shared by the lock screen and Settings so both count
 * toward the same limit. The attempt is saved before the hash runs.
 */
export async function attemptPin(
  ownerId: string,
  pin: string,
  now = Date.now(),
  store = local()
): Promise<PinAttemptResult> {
  const current = readLockRecord(ownerId, store);
  if (current.status !== "ok" || isRecoveryRequired(current.record)) return { status: "recovery" };

  const counted = { ...countAttempt(current.record), updatedAt: now };
  writeLockRecord(counted, store);
  const matches = await verifyPin(pin, counted.pin).catch(() => false);
  // Re-read in case the record changed while hashing (another tab, disable).
  const latest = readLockRecord(ownerId, store);
  if (latest.status !== "ok") return { status: "recovery" };

  if (matches) {
    const record = { ...applySuccess(latest.record), updatedAt: Date.now() };
    writeLockRecord(record, store);
    return { status: "ok", record };
  }
  // The failure was already saved when the attempt was counted.
  return isRecoveryRequired(latest.record) ? { status: "recovery" } : { status: "wrong", record: latest.record };
}

/**
 * After email recovery: a new MPIN hash, attempts cleared, and the Face ID reference
 * dropped (epoch bumped) so Face ID needs re-enrolment. Only this owner's record is written, and
 * only if a lock still exists (a damaged record is replaced). Returns false if the lock is gone.
 */
export function resetLockAfterRecovery(ownerId: string, pin: PinHash, now = Date.now(), store = local()) {
  const current = readLockRecord(ownerId, store);
  if (current.status === "none") return false;
  const previous = current.status === "ok" ? current.record : null;
  writeLockRecord(
    {
      ...newLockRecord(ownerId, pin, previous?.createdAt ?? now),
      credentialEpoch: (previous?.credentialEpoch ?? 0) + 1,
      updatedAt: now,
    },
    store
  );
  return true;
}

/** Save or remove the Face ID credential reference. The MPIN is unaffected. */
export function setLockCredential(ownerId: string, credentialId: string | null, store = local()) {
  const current = readLockRecord(ownerId, store);
  if (current.status !== "ok") return false;
  const now = Date.now();
  writeLockRecord(
    { ...current.record, webauthn: credentialId ? { credentialId, createdAt: now } : null, updatedAt: now },
    store
  );
  return true;
}

/** A successful Face ID / device unlock clears earlier MPIN failures, unless recovery is required. */
export function recordDeviceUnlock(ownerId: string, store = local()) {
  const current = readLockRecord(ownerId, store);
  if (current.status !== "ok" || isRecoveryRequired(current.record)) return false;
  writeLockRecord({ ...applySuccess(current.record), updatedAt: Date.now() }, store);
  return true;
}
