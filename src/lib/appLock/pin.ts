/**
 * MPIN hashing for App Lock. The MPIN itself is never stored: only a PBKDF2-SHA-256 hash with a
 * random per-record salt. A 6-digit MPIN has only 10^6 values, so this stops casual reading of
 * storage, not an offline brute force; the attempt limit in policy.ts is the real control.
 */

/** ~0.3s per check on a recent iPhone is the target; confirm with a real-device timing. */
export const PBKDF2_ITERATIONS = 600_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;

export interface PinHash {
  alg: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  hash: string;
}

export function isValidPin(pin: string) {
  return /^\d{6}$/.test(pin);
}

export function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function fromBase64(value: string) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

async function derive(pin: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    HASH_BITS
  );
  return new Uint8Array(bits);
}

export async function hashPin(pin: string, iterations = PBKDF2_ITERATIONS): Promise<PinHash> {
  if (!isValidPin(pin)) throw new Error("MPIN must be exactly 6 digits.");
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await derive(pin, salt, iterations);
  return { alg: "PBKDF2-SHA256", iterations, salt: toBase64(salt), hash: toBase64(hash) };
}

export async function verifyPin(pin: string, stored: PinHash) {
  if (!isValidPin(pin)) return false;
  const actual = await derive(pin, fromBase64(stored.salt), stored.iterations);
  return constantTimeEqual(actual, fromBase64(stored.hash));
}

/** Compares every byte regardless of where the first difference is. */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array) {
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}
