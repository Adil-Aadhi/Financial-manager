import { beforeEach, describe, expect, it, vi } from "vitest";

const holder = vi.hoisted(() => ({
  update: null as Record<string, unknown> | null,
  metadataSynced: false,
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const query = {
      eq: () => query,
      select: () => query,
      maybeSingle: async () => ({ data: { id: "owner-id" }, error: null }),
    };
    return {
      auth: {
        getUser: async () => ({ data: { user: { id: "owner-id" } }, error: null }),
        updateUser: async () => {
          holder.metadataSynced = true;
          return { error: null };
        },
      },
      from: () => ({
        update: (values: Record<string, unknown>) => {
          holder.update = values;
          return query;
        },
      }),
    };
  },
}));

const { updateProfile } = await import("@/app/actions/profile");

beforeEach(() => {
  holder.update = null;
  holder.metadataSynced = false;
});

describe("updateProfile writes only the fields it is given", () => {
  it("name save leaves default_currency untouched", async () => {
    const result = await updateProfile({ fullName: "  Ada  " });
    expect(result.success).toBe(true);
    expect(holder.update).toMatchObject({ full_name: "Ada" });
    expect(holder.update).not.toHaveProperty("default_currency");
    expect(holder.metadataSynced).toBe(true);
  });

  it("currency save leaves full_name untouched", async () => {
    const result = await updateProfile({ defaultCurrency: "AED" });
    expect(result.success).toBe(true);
    expect(holder.update).toMatchObject({ default_currency: "AED" });
    expect(holder.update).not.toHaveProperty("full_name");
    expect(holder.metadataSynced).toBe(false);
  });

  it("still validates what it is given", async () => {
    expect((await updateProfile({ fullName: "   " })).success).toBe(false);
    expect((await updateProfile({ defaultCurrency: "EUR" as never })).success).toBe(false);
    expect((await updateProfile({})).success).toBe(false);
    expect(holder.update).toBeNull();
  });
});
