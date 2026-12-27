import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ user: { id: "me" } as { id: string } | null, updates: [] as Record<string, unknown>[], where: [] as unknown[] }));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: db.user }, error: null }), updateUser: async () => ({ error: null }) },
    from: () => ({
      update: (values: Record<string, unknown>) => {
        db.updates.push(values);
        const query = {
          eq: (...args: unknown[]) => (db.where.push(args), query),
          select: () => query,
          maybeSingle: async () => ({ data: { id: "me", updated_at: "2026-12-27T00:00:00Z" }, error: null }),
        };
        return query;
      },
    }),
  }),
}));

const { updateProfile } = await import("./profile");

describe("saving an avatar", () => {
  beforeEach(() => {
    db.user = { id: "me" };
    db.updates = [];
    db.where = [];
  });

  it("changes only the signed-in user's picture, never the name or currency", async () => {
    const result = await updateProfile({ avatar: "boy" });
    expect(result).toMatchObject({ success: true, data: { updatedAt: "2026-12-27T00:00:00Z" } });
    expect(db.updates).toEqual([{ avatar_url: "avatar:boy", updated_at: expect.any(String) }]);
    expect(db.where).toEqual([["id", "me"]]);
  });

  it("goes back to the name letters with null", async () => {
    await updateProfile({ avatar: null });
    expect(db.updates[0]).toMatchObject({ avatar_url: null });
  });

  it("leaves the picture alone when the name is saved", async () => {
    await updateProfile({ fullName: "Sample" });
    expect(db.updates[0]).not.toHaveProperty("avatar_url");
  });

  it("refuses anything that isn't in the list, and signed-out users", async () => {
    expect((await updateProfile({ avatar: "https://example.com/x.png" as never })).success).toBe(false);
    db.user = null;
    expect((await updateProfile({ avatar: "boy" })).success).toBe(false);
    expect(db.updates).toEqual([]);
  });
});
