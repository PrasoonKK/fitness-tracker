// Combining two copies of the data. Every record has an id and updatedAt: the newer one wins,
// and `deleted` remembers removals so another device cannot bring them back.
// shortcut: trusts each device's clock, and one record is the unit (two edits to one workout keep the later).
import type { Data } from './types';

const LISTS = ['foods', 'entries', 'exercises', 'routines', 'workouts', 'weights'] as const;
type Item = { id: string; updatedAt: number };

/** Call after every edit: notes what was removed and dates what changed. */
export function track(prev: Data, next: Data, now = Date.now()): Data {
  if (prev === next) return next;
  const deleted: Record<string, number> = { ...prev.deleted, ...next.deleted };
  const out: Data = { ...next, deleted };
  for (const key of LISTS) {
    const before = new Map<string, Item>(prev[key].map((r) => [r.id, r]));
    out[key] = (next[key] as Item[]).map((r) => {
      const old = before.get(r.id), gone = deleted[r.id];
      before.delete(r.id);
      delete deleted[r.id];
      const changed = old && old !== r && JSON.stringify(old) !== JSON.stringify(r);
      const floor = Math.max(gone ?? -1, changed ? old.updatedAt : -1);
      return floor >= 0 && r.updatedAt <= floor ? { ...r, updatedAt: Math.max(now, floor + 1) } : r;
    }) as never;
    for (const r of before.values()) deleted[r.id] = Math.max(now, r.updatedAt);
  }
  if (JSON.stringify(prev.settings) !== JSON.stringify(next.settings)) out.settingsAt = now;
  else if (prev.settingsAt) out.settingsAt = prev.settingsAt;
  return out;
}

export function merge(mine: Data, theirs: Data): Data {
  const deleted: Record<string, number> = { ...theirs.deleted };
  for (const [id, at] of Object.entries(mine.deleted ?? {})) deleted[id] = Math.max(at, deleted[id] ?? 0);
  const join = <T extends Item>(a: T[], b: T[]): T[] => {
    const all = new Map(a.map((r) => [r.id, r]));
    for (const r of b) {
      const have = all.get(r.id);
      if (!have || r.updatedAt > have.updatedAt) all.set(r.id, r);
    }
    return [...all.values()].filter((r) => !(deleted[r.id] >= r.updatedAt));
  };
  // one body weight a day: the latest entry for that date
  const days = new Map(join(mine.weights, theirs.weights).sort((a, b) => a.updatedAt - b.updatedAt).map((w) => [w.date, w]));
  // on a tie the other copy wins, so a fresh device does not overwrite settings with its defaults
  const newer = (mine.settingsAt ?? 0) > (theirs.settingsAt ?? 0) ? mine : theirs;
  return {
    foods: join(mine.foods, theirs.foods),
    entries: join(mine.entries, theirs.entries).sort((a, b) => a.updatedAt - b.updatedAt),
    exercises: join(mine.exercises, theirs.exercises),
    routines: join(mine.routines, theirs.routines),
    workouts: join(mine.workouts, theirs.workouts).sort((a, b) => a.date.localeCompare(b.date) || a.startedAt - b.startedAt),
    weights: [...days.values()],
    settings: newer.settings,
    ...(newer.settingsAt ? { settingsAt: newer.settingsAt } : {}),
    deleted,
  };
}
