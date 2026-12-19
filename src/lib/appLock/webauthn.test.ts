import { afterEach, describe, expect, it, vi } from "vitest";
import { assertPlatformCredential, CREDENTIAL_NAME, registerPlatformCredential } from "./webauthn";

class FakeCredential {
  constructor(
    public rawId: ArrayBuffer,
    public response: { authenticatorData: ArrayBuffer }
  ) {}
}

const STORED_ID = "AQID"; // base64url of bytes [1, 2, 3]
const bytes = (...values: number[]) => new Uint8Array(values).buffer;
/** 37-byte authenticatorData with the given flags byte at offset 32. */
const authData = (flags: number) => {
  const data = new Uint8Array(37);
  data[32] = flags;
  return data.buffer;
};

function stub(credentials: { create?: unknown; get?: unknown }) {
  vi.stubGlobal("PublicKeyCredential", FakeCredential);
  vi.stubGlobal("location", { hostname: "app.example.test" });
  vi.stubGlobal("navigator", { credentials });
}

afterEach(() => vi.unstubAllGlobals());

describe("App Lock WebAuthn options", () => {
  it("registers a platform credential under a neutral name with the device hint", async () => {
    const create = vi.fn<(options: unknown) => Promise<FakeCredential>>(async () => new FakeCredential(bytes(1, 2, 3), { authenticatorData: authData(0x05) }));
    stub({ create });
    await expect(registerPlatformCredential()).resolves.toBe(STORED_ID);

    const { publicKey } = create.mock.calls[0][0] as { publicKey: PublicKeyCredentialCreationOptions & { hints?: string[] } };
    expect(publicKey.user.name).toBe(CREDENTIAL_NAME);
    expect(publicKey.user.displayName).toBe(CREDENTIAL_NAME);
    expect(JSON.stringify(publicKey.user)).not.toContain("@");
    expect(publicKey.hints).toEqual(["client-device"]);
    expect(publicKey.rp.id).toBe("app.example.test");
    expect(publicKey.authenticatorSelection).toMatchObject({
      authenticatorAttachment: "platform",
      userVerification: "required",
    });
  });

  it("asks only for the stored credential, with user verification and the device hint", async () => {
    const get = vi.fn<(options: unknown) => Promise<FakeCredential>>(async () => new FakeCredential(bytes(1, 2, 3), { authenticatorData: authData(0x05) }));
    stub({ get });
    await expect(assertPlatformCredential(STORED_ID)).resolves.toBe("ok");

    const { publicKey } = get.mock.calls[0][0] as { publicKey: PublicKeyCredentialRequestOptions & { hints?: string[] } };
    expect(publicKey.userVerification).toBe("required");
    expect(publicKey.hints).toEqual(["client-device"]);
    expect(publicKey.rpId).toBe("app.example.test");
    expect(publicKey.allowCredentials).toHaveLength(1);
    expect([...(publicKey.allowCredentials![0].id as Uint8Array)]).toEqual([1, 2, 3]);
  });

  it("rejects another credential or a response without user verification", async () => {
    stub({ get: async () => new FakeCredential(bytes(9, 9, 9), { authenticatorData: authData(0x05) }) });
    await expect(assertPlatformCredential(STORED_ID)).resolves.toBe("failed");
    stub({ get: async () => new FakeCredential(bytes(1, 2, 3), { authenticatorData: authData(0x01) }) });
    await expect(assertPlatformCredential(STORED_ID)).resolves.toBe("failed");
  });

  it("reports a dismissed sheet as cancelled", async () => {
    stub({ get: async () => Promise.reject(new DOMException("dismissed", "NotAllowedError")) });
    await expect(assertPlatformCredential(STORED_ID)).resolves.toBe("cancelled");
  });
});
