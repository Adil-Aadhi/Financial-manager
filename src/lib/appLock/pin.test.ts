import { describe, expect, it } from "vitest";
import { constantTimeEqual, fromBase64, hashPin, isValidPin, verifyPin } from "./pin";

const FAST = 1_000; // test-only iteration count; production uses PBKDF2_ITERATIONS

describe("App Lock MPIN hashing", () => {
  it("verifies the right MPIN and rejects a wrong one", async () => {
    const stored = await hashPin("482913", FAST);
    expect(stored.alg).toBe("PBKDF2-SHA256");
    expect(stored.iterations).toBe(FAST);
    expect(JSON.stringify(stored)).not.toContain("482913");
    await expect(verifyPin("482913", stored)).resolves.toBe(true);
    await expect(verifyPin("482914", stored)).resolves.toBe(false);
    await expect(verifyPin("", stored)).resolves.toBe(false);
  });

  it("uses a fresh random salt for every hash", async () => {
    const a = await hashPin("111111", FAST);
    const b = await hashPin("111111", FAST);
    expect(fromBase64(a.salt)).toHaveLength(16);
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
    await expect(verifyPin("111111", b)).resolves.toBe(true);
  });

  it("accepts exactly six digits", async () => {
    expect(isValidPin("123456")).toBe(true);
    for (const bad of ["12345", "1234567", "12345a", " 123456", "１２３４５６"]) {
      expect(isValidPin(bad)).toBe(false);
    }
    await expect(hashPin("12345", FAST)).rejects.toThrow();
  });

  it("compares bytes without stopping at the first difference", () => {
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(constantTimeEqual(new Uint8Array([9, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(false);
    expect(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2, 0]))).toBe(false);
    expect(constantTimeEqual(new Uint8Array([]), new Uint8Array([]))).toBe(true);
  });
});
