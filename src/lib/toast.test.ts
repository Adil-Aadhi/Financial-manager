import { beforeEach, describe, expect, it, vi } from "vitest";

const success = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: { success, info: vi.fn() } }));

const { showSignedOutToast, toastSignedOutAfterReload } = await import("./toast");

const openPage = (pathname: string) => vi.stubGlobal("window", { location: { pathname } });

beforeEach(() => {
  success.mockClear();
  const values = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  });
});

describe("signed-out toast", () => {
  it("shows once on the login page after the reload", () => {
    toastSignedOutAfterReload("Signed out");
    expect(success).not.toHaveBeenCalled();
    openPage("/login");
    showSignedOutToast();
    showSignedOutToast();
    expect(success.mock.calls).toEqual([["Signed out"]]);
  });

  it("never claims a sign-out on another page, now or later", () => {
    toastSignedOutAfterReload("Signed out");
    openPage("/home");
    showSignedOutToast();
    openPage("/login");
    showSignedOutToast();
    expect(success).not.toHaveBeenCalled();
  });

  it("does nothing when storage is blocked", () => {
    vi.stubGlobal("sessionStorage", { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } });
    expect(() => { toastSignedOutAfterReload("Signed out"); showSignedOutToast(); }).not.toThrow();
  });
});
