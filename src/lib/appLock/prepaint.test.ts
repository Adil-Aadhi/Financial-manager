import { describe, expect, it } from "vitest";
import { appLockPrepaintScript } from "./prepaint";
import { LOCK_OWNERS_KEY, LOCK_SESSION_KEY } from "./store";

function run(path: string, local: Record<string, string>, session: Record<string, string>, now = 100_000) {
  const attrs: Record<string, string> = {};
  const storage = (data: Record<string, string>) => ({
    getItem: (key: string) => data[key] ?? null,
    removeItem: (key: string) => void delete data[key],
  });
  const realNow = Date.now;
  Date.now = () => now;
  try {
    new Function("document", "location", "localStorage", "sessionStorage", appLockPrepaintScript)(
      { documentElement: { setAttribute: (name: string, value: string) => (attrs[name] = value) } },
      { pathname: path },
      storage(local),
      storage(session)
    );
  } finally {
    Date.now = realNow;
  }
  return { locked: attrs["data-app-lock"] === "locked", session };
}

const owners = { [LOCK_OWNERS_KEY]: JSON.stringify(["owner-a"]) };
const unlock = (fields: object) => ({
  [LOCK_SESSION_KEY]: JSON.stringify({ ownerId: "owner-a", unlockedAt: 0, lastActiveAt: 0, hiddenAt: null, ...fields }),
});

describe("App Lock pre-paint script", () => {
  it("does nothing when no owner on the device uses App Lock", () => {
    expect(run("/home", {}, {}).locked).toBe(false);
  });

  it("hides the page on cold launch (no unlock in this tab)", () => {
    expect(run("/home", owners, {}).locked).toBe(true);
  });

  it("keeps a recent unlock across a reload and locks at 30 seconds", () => {
    expect(run("/home", owners, unlock({ hiddenAt: 100_000 - 29_900 })).locked).toBe(false);
    expect(run("/home", owners, unlock({ hiddenAt: 100_000 - 30_000 })).locked).toBe(true);
    expect(run("/home", owners, unlock({ lastActiveAt: 95_000 })).locked).toBe(false);
  });

  it("does not reuse another owner's unlock", () => {
    const session = { [LOCK_SESSION_KEY]: JSON.stringify({ ownerId: "owner-b", unlockedAt: 0, lastActiveAt: 99_000, hiddenAt: null }) };
    expect(run("/home", owners, session).locked).toBe(true);
  });

  it("fails closed on unreadable storage", () => {
    expect(run("/home", { [LOCK_OWNERS_KEY]: "{bad" }, {}).locked).toBe(true);
    expect(run("/home", owners, { [LOCK_SESSION_KEY]: "{bad" }).locked).toBe(true);
  });

  it("never locks sign-in pages and ends the tab's unlock there", () => {
    const result = run("/login", owners, unlock({ lastActiveAt: 99_000 }));
    expect(result.locked).toBe(false);
    expect(result.session[LOCK_SESSION_KEY]).toBeUndefined();
    expect(run("/register", owners, {}).locked).toBe(false);
    expect(run("/forgot-password", owners, {}).locked).toBe(false);
  });
});
