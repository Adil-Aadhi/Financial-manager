import { describe, expect, it } from "vitest";
import { hashPin } from "./pin";
import {
  LOCK_OWNERS_KEY,
  LOCK_RECORD_PREFIX,
  LOCK_SESSION_KEY,
  attemptPin,
  newLockRecord,
  readLockOwners,
  readLockRecord,
  readUnlockSession,
  recordDeviceUnlock,
  removeLockRecord,
  setLockCredential,
  writeLockRecord,
  writeUnlockSession,
} from "./store";

function memory() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  };
}

async function enabled(ownerId: string, pin = "246810", store = memory()) {
  writeLockRecord(newLockRecord(ownerId, await hashPin(pin, 1_000), 1), store);
  return store;
}

describe("App Lock storage", () => {
  it("keeps each owner's lock separate on one device", async () => {
    const store = await enabled("owner-a", "111111");
    await enabled("owner-b", "222222", store);
    expect(readLockOwners(store).sort()).toEqual(["owner-a", "owner-b"]);
    expect((await attemptPin("owner-a", "222222", 10, store)).status).toBe("wrong");
    expect((await attemptPin("owner-b", "222222", 10, store)).status).toBe("ok");

    const session = memory();
    writeUnlockSession({ ownerId: "owner-b", unlockedAt: 0, lastActiveAt: 0, hiddenAt: null }, session);
    removeLockRecord("owner-a", store, session);
    expect(readLockRecord("owner-a", store).status).toBe("none");
    expect(readLockRecord("owner-b", store).status).toBe("ok");
    expect(readLockOwners(store)).toEqual(["owner-b"]);
    expect(readUnlockSession(session)?.ownerId).toBe("owner-b");
    removeLockRecord("owner-b", store, session);
    expect(store.map.has(LOCK_OWNERS_KEY)).toBe(false);
    expect(readUnlockSession(session)).toBeNull();
  });

  it("reports malformed records as corrupt instead of unlocked", async () => {
    const store = memory();
    expect(readLockRecord("owner-a", store).status).toBe("none");
    for (const bad of [
      "{not json",
      "null",
      "[]",
      JSON.stringify({ v: 1, ownerId: "owner-a" }),
      JSON.stringify({ ...newLockRecord("owner-b", await hashPin("123456", 1_000), 1) }),
      JSON.stringify({ ...newLockRecord("owner-a", await hashPin("123456", 1_000), 1), failedAttempts: -1 }),
      JSON.stringify({ ...newLockRecord("owner-a", await hashPin("123456", 1_000), 1), pin: { alg: "md5" } }),
    ]) {
      store.setItem(LOCK_RECORD_PREFIX + "owner-a", bad);
      expect(readLockRecord("owner-a", store).status, bad).toBe(bad === "null" ? "none" : "corrupt");
    }
    expect((await attemptPin("owner-a", "123456", 0, store)).status).toBe("recovery");
  });

  it("ignores malformed owner lists and unlock sessions", () => {
    const store = memory();
    store.setItem(LOCK_OWNERS_KEY, "{oops");
    expect(readLockOwners(store)).toEqual([]);
    store.setItem(LOCK_OWNERS_KEY, JSON.stringify(["owner-a", 7, null, ""]));
    expect(readLockOwners(store)).toEqual(["owner-a"]);
    store.setItem(LOCK_SESSION_KEY, JSON.stringify({ ownerId: "owner-a", unlockedAt: "x" }));
    expect(readUnlockSession(store)).toBeNull();
  });

  it("enforces delays and the ten-attempt recovery requirement across attempts", async () => {
    const store = await enabled("owner-a");
    for (let i = 1; i <= 4; i += 1) expect((await attemptPin("owner-a", "000000", 0, store)).status).toBe("wrong");
    const fifth = await attemptPin("owner-a", "000000", 0, store);
    expect(fifth.status).toBe("wrong");
    // Even the right MPIN is refused during the delay, and the refusal doesn't count.
    expect((await attemptPin("owner-a", "246810", Date.now(), store)).status).toBe("delayed");

    const rec = readLockRecord("owner-a", store);
    if (rec.status !== "ok") throw new Error("expected record");
    expect(rec.record.failedAttempts).toBe(5);
    writeLockRecord({ ...rec.record, failedAttempts: 9, lockedUntil: null }, store);
    expect((await attemptPin("owner-a", "000000", 0, store)).status).toBe("recovery");
    expect((await attemptPin("owner-a", "246810", 0, store)).status).toBe("recovery");
    expect(recordDeviceUnlock("owner-a", store)).toBe(false);
  });

  it("resets failures after a correct MPIN and never stores it in plain text", async () => {
    const store = await enabled("owner-a");
    await attemptPin("owner-a", "000000", 0, store);
    const result = await attemptPin("owner-a", "246810", 0, store);
    expect(result.status).toBe("ok");
    if (result.status === "ok") expect(result.record.failedAttempts).toBe(0);
    expect([...store.map.values()].join("")).not.toContain("246810");
  });

  it("stores and removes only the Face ID reference, keeping the MPIN", async () => {
    const store = await enabled("owner-a");
    expect(setLockCredential("owner-a", "cred-1", store)).toBe(true);
    const on = readLockRecord("owner-a", store);
    expect(on.status === "ok" && on.record.webauthn?.credentialId).toBe("cred-1");
    expect((await attemptPin("owner-a", "246810", 0, store)).status).toBe("ok");
    setLockCredential("owner-a", null, store);
    const off = readLockRecord("owner-a", store);
    expect(off.status === "ok" && off.record.webauthn).toBeNull();
    expect(setLockCredential("owner-b", "cred-2", store)).toBe(false);
  });
});
