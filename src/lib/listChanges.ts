/** More changes than this at once is a refresh or a different list, not something the user just did. */
const MAX_ANIMATED = 3;

export interface ListChanges<T> {
  items: readonly T[];
  /** Ids that just appeared. */
  added: ReadonlySet<string>;
  /** Items that were just removed, kept so their rows can collapse. */
  leaving: readonly T[];
}

export const NO_IDS: ReadonlySet<string> = new Set();

export function initialListChanges<T>(items: readonly T[]): ListChanges<T> {
  return { items, added: NO_IDS, leaving: [] };
}

/** What changed between the previous list and the next one, for animating single adds and deletes. */
export function nextListChanges<T extends { id: string }>(
  previous: ListChanges<T>,
  items: readonly T[]
): ListChanges<T> {
  // First data arriving is not an addition.
  if (previous.items.length === 0) return initialListChanges(items);

  const before = new Set(previous.items.map((item) => item.id));
  const now = new Set(items.map((item) => item.id));
  const added = items.filter((item) => !before.has(item.id)).map((item) => item.id);
  const removed = previous.items.filter((item) => !now.has(item.id));
  const stillLeaving = previous.leaving.filter((item) => !now.has(item.id));

  return {
    items,
    added: added.length > 0 && added.length <= MAX_ANIMATED ? new Set(added) : NO_IDS,
    leaving: removed.length <= MAX_ANIMATED ? [...stillLeaving, ...removed] : [],
  };
}
