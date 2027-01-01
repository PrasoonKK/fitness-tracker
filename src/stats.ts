import type { Entry, MacroKey, Settings, Workout } from './types';
import { today } from './store';

export const addDays = (date: string, n: number) => {
  const [y, m, d] = date.split('-').map(Number);
  return today(new Date(y, m - 1, d + n));
};
const asDate = (date: string) => new Date(date + 'T00:00:00');
/** The Monday of that date's week. */
export const monday = (date: string) => addDays(date, -((asDate(date).getDay() + 6) % 7));
export const shortDate = (date: string) => asDate(date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
export const dayMonth = (date: string) => asDate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const num = (n: number) => (Math.round(n * 10) / 10).toLocaleString('en-US');
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export const doneSets = (w: Workout) => w.exercises.flatMap((e) => e.sets).filter((s) => s.done);
export const volume = (w: Workout): number => doneSets(w).reduce((t, s) => t + (s.kg ?? 0) * (s.reps ?? 0), 0);
export const totalVolume = (list: Workout[]) => list.reduce((t, w) => t + volume(w), 0);

/** Finished workouts, oldest first. */
export const finished = (list: Workout[]) => list.filter((w) => w.finishedAt !== null).sort((a, b) => a.date.localeCompare(b.date) || a.startedAt - b.startedAt);

export type Macro = { value: number; missing: boolean; known: boolean };
export function dayTotals(entries: Entry[]) {
  const macro = (key: 'protein' | 'carbs' | 'fat'): Macro => ({
    value: entries.reduce((t, e) => t + (e.food[key] ?? 0) * e.qty, 0),
    missing: entries.some((e) => e.food[key] === null),
    known: entries.some((e) => e.food[key] !== null),
  });
  return { kcal: entries.reduce((t, e) => t + e.food.kcal * e.qty, 0), p: macro('protein'), c: macro('carbs'), f: macro('fat') };
}
/** "51", "51 +" when some foods have no value, "—" when none have. */
export const macroText = (m: Macro, any: boolean) => (!any ? '0' : m.known ? Math.round(m.value) + (m.missing ? ' +' : '') : '—');

export const grams = (s: Settings, key: MacroKey) => Math.round((s.kcal * s.split[key]) / 100 / (key === 'f' ? 9 : 4));

/** Set one macro's share; the other two share what is left in the proportion they had in `base`. */
export function shiftSplit(base: Settings['split'], split: Settings['split'], key: MacroKey, by: number): Settings['split'] {
  const value = Math.min(100, Math.max(0, split[key] + by));
  const [a, b] = (['c', 'p', 'f'] as const).filter((k) => k !== key);
  const both = base[a] + base[b];
  const first = Math.round((100 - value) * (both ? base[a] / both : 0.5));
  return { ...split, [key]: value, [a]: first, [b]: 100 - value - first };
}

export type Record_ = { exerciseId: string; kg: number; date: string; workoutId: string };
/** Every time an exercise's heaviest ticked weight went up, oldest first. */
export function recordHistory(workouts: Workout[]): Record_[] {
  const best = new Map<string, number>();
  const out: Record_[] = [];
  for (const w of finished(workouts))
    for (const e of w.exercises) {
      const kg = Math.max(0, ...e.sets.filter((s) => s.done && (s.reps ?? 0) > 0).map((s) => s.kg ?? 0));
      if (kg > (best.get(e.exerciseId) ?? 0)) {
        best.set(e.exerciseId, kg);
        out.push({ exerciseId: e.exerciseId, kg, date: w.date, workoutId: w.id });
      }
    }
  return out;
}
/** The current record of each exercise, newest first. */
export const records = (workouts: Workout[]): Record_[] =>
  [...new Map(recordHistory(workouts).map((r) => [r.exerciseId, r])).values()].sort((a, b) => b.date.localeCompare(a.date));

/** Kg lifted in each of the last `n` weeks, ending with this one. */
export function weeklyVolume(workouts: Workout[], n: number, now: string): number[] {
  const start = addDays(monday(now), -7 * (n - 1));
  return Array.from({ length: n }, (_, i) => {
    const from = addDays(start, 7 * i), to = addDays(from, 7);
    return totalVolume(finished(workouts).filter((w) => w.date >= from && w.date < to));
  });
}
