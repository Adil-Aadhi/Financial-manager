/**
 * Face ID / device unlock for App Lock through a WebAuthn platform credential.
 *
 * There is no server here: the assertion is checked on the device (right credential id, user
 * verified flag set). That proves "someone passed this device's own unlock", which is what a
 * screen privacy lock needs; it is not proof to a server. iOS may accept the device passcode
 * instead of Face ID, and the credential may sync through iCloud Keychain.
 */

function toBase64Url(buffer: ArrayBuffer) {
  let binary = "";
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

const random = (bytes: number) => crypto.getRandomValues(new Uint8Array(bytes));

/** Shown in the iOS passkey sheet. Neutral on purpose: the sheet appears on the lock screen. */
export const CREDENTIAL_NAME = "AccountTracker App Lock";
/** Prefer this device's authenticator. Browsers that don't know `hints` ignore it (WebIDL). */
const HINTS = ["client-device"];
/** `hints` (WebAuthn Level 3) is newer than this TypeScript DOM lib. */
type WithHints<T> = T & { hints: string[] };

/** authenticatorData flags byte: bit 2 (0x04) is "user verified". */
export function isUserVerified(authenticatorData: ArrayBuffer) {
  const bytes = new Uint8Array(authenticatorData);
  return bytes.length > 32 && (bytes[32] & 0x04) !== 0;
}

export async function isPlatformAuthAvailable() {
  if (typeof window === "undefined" || !window.PublicKeyCredential || !navigator.credentials) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

/** Must be called from a tap. Returns the credential id to store, or throws a user-facing error. */
export async function registerPlatformCredential(existingId?: string) {
  let credential: Credential | null;
  try {
    const publicKey: WithHints<PublicKeyCredentialCreationOptions> = {
      rp: { id: location.hostname, name: "AccountTracker" },
      user: { id: random(16), name: CREDENTIAL_NAME, displayName: CREDENTIAL_NAME },
      challenge: random(32),
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "discouraged",
      },
      excludeCredentials: existingId ? [{ type: "public-key", id: fromBase64Url(existingId) }] : [],
      hints: HINTS,
      timeout: 60_000,
    };
    credential = await navigator.credentials.create({ publicKey });
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotAllowedError") {
      throw new Error("Face ID setup was cancelled.");
    }
    if (error instanceof DOMException && error.name === "InvalidStateError") {
      throw new Error("Face ID is already set up for this device.");
    }
    throw new Error("This device couldn't set up Face ID.");
  }
  if (!(credential instanceof PublicKeyCredential)) throw new Error("This device couldn't set up Face ID.");
  return toBase64Url(credential.rawId);
}

export type DeviceUnlockResult = "ok" | "cancelled" | "failed";

/** Must be called from a tap. "ok" only for the stored credential with user verification. */
export async function assertPlatformCredential(credentialId: string): Promise<DeviceUnlockResult> {
  try {
    const publicKey: WithHints<PublicKeyCredentialRequestOptions> = {
      challenge: random(32),
      rpId: location.hostname,
      allowCredentials: [{ type: "public-key", id: fromBase64Url(credentialId), transports: ["internal"] }],
      userVerification: "required",
      hints: HINTS,
      timeout: 60_000,
    };
    const credential = await navigator.credentials.get({ publicKey });
    if (!(credential instanceof PublicKeyCredential)) return "failed";
    const response = credential.response as AuthenticatorAssertionResponse;
    const sameCredential = toBase64Url(credential.rawId) === credentialId;
    return sameCredential && isUserVerified(response.authenticatorData) ? "ok" : "failed";
  } catch (error) {
    return error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "AbortError")
      ? "cancelled"
      : "failed";
  }
}
