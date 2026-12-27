import { describe, expect, it } from "vitest";
import { AVATARS, isAvatarId, parseAvatar, storedAvatar } from "./avatars";

describe("avatars", () => {
  it("offers 6 different avatars and stores each one so it can be read back", () => {
    expect(new Set(AVATARS.map((avatar) => avatar.id)).size).toBe(6);
    for (const { id } of AVATARS) expect(parseAvatar(storedAvatar(id))).toBe(id);
  });

  it("shows the name letters for no choice, unknown avatars and web addresses", () => {
    expect(storedAvatar(null)).toBeNull();
    for (const value of [null, undefined, "", "boy", "avatar:", "avatar:fox", "https://example.com/me.png"]) {
      expect(parseAvatar(value)).toBeNull();
    }
    expect(isAvatarId("constructor")).toBe(false);
  });
});
