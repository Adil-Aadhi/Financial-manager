import { describe, expect, it } from "vitest";
import { initialListChanges, nextListChanges } from "./listChanges";

const list = (...ids: string[]) => ids.map((id) => ({ id }));

describe("nextListChanges", () => {
  it("reports a single added item", () => {
    const next = nextListChanges(initialListChanges(list("a", "b")), list("c", "a", "b"));
    expect([...next.added]).toEqual(["c"]);
    expect(next.leaving).toEqual([]);
  });

  it("keeps a removed item so it can collapse", () => {
    const next = nextListChanges(initialListChanges(list("a", "b")), list("a"));
    expect(next.leaving).toEqual([{ id: "b" }]);
    expect(next.added.size).toBe(0);
  });

  it("treats the first data as a load, not additions", () => {
    expect(nextListChanges(initialListChanges(list()), list("a")).added.size).toBe(0);
  });

  it("ignores edits and reordering", () => {
    const next = nextListChanges(initialListChanges(list("a", "b")), list("b", "a"));
    expect(next.added.size).toBe(0);
    expect(next.leaving).toEqual([]);
  });

  it("does not animate bulk changes", () => {
    const next = nextListChanges(initialListChanges(list("a", "b", "c", "d")), list("e", "f", "g", "h"));
    expect(next.added.size).toBe(0);
    expect(next.leaving).toEqual([]);
  });

  it("drops a leaving item that comes back", () => {
    const removed = nextListChanges(initialListChanges(list("a", "b")), list("a"));
    expect(nextListChanges(removed, list("a", "b")).leaving).toEqual([]);
  });
});
