import { readReturn } from './drive';
import { merge, track } from './merge';
import { beforeEach, expect, test, vi } from 'vitest';
import { empty, load, save, today, unreadable, withLibrary } from './store';
import { exportJson, parseBackup } from './backup';
import { addDays, dayTotals, macroText, monday, records, shiftSplit, volume, weeklyVolume } from './stats';
import type { Entry, Food, Workout } from './types';

const box = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
beforeEach(() => box.clear());

const workout = (date: string, sets: [number, number, boolean][], finishedAt: number | null = 1): Workout => ({
  id: date, name: 'w', date, startedAt: 0, finishedAt, updatedAt: 0, exercises: [{ exerciseId: 'ex0', sets: sets.map(([kg, reps, done]) => ({ kg, reps, done })) }],
});
const food = (kcal: number, protein: number | null): Food => ({ id: 'f', name: 'f', serving: '1', kcal, protein, carbs: null, fat: 0, updatedAt: 0 });
const entry = (f: Food, qty = 1): Entry => ({ id: f.name + qty, date: '2027-01-01', meal: 'Lunch', qty, food: f, updatedAt: 0 });

test('save then load returns the same data, including an unfinished workout', () => {
  const data = { ...empty(), workouts: [workout('2027-01-01', [[50, 10, true]], null)] };
  save(data);
  expect(load()).toEqual(data);
});

test('empty storage gives no logs and the default goals', () => {
  const d = load();
  expect([d.entries, d.workouts, d.weights, d.foods, d.routines]).toEqual([[], [], [], [], []]);
  expect([d.settings.kcal, d.settings.split, d.settings.colour, d.settings.mode]).toEqual([2200, { c: 50, p: 25, f: 25 }, 'green', 'dark']);
});

test('unreadable saved data is kept aside, not lost', () => {
  box.set('fitness.v1', 'broken');
  expect(load()).toEqual(empty());
  expect(box.get('fitness.v1.bad')).toBe('broken');
  expect(unreadable).toBe(true);
});

test('built-in exercises reach old data without undoing your changes', () => {
  const all = empty().exercises;
  expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
  expect(new Set(all.map((e) => e.name.toLowerCase())).size).toBe(all.length);
  const mine = { id: 'mine', name: 'plank', muscle: 'Core' as const, updatedAt: 1 };
  const gone = { ...all[0], deleted: true };
  const merged = withLibrary({ ...empty(), exercises: [gone, mine] }).exercises;
  expect(merged.slice(0, 2)).toEqual([gone, mine]);
  expect(merged).toHaveLength(all.length);
  expect(merged.filter((e) => e.name.toLowerCase() === 'plank')).toEqual([mine]);
});

test('dates are local', () => {
  expect(today(new Date(2027, 0, 1, 23, 59))).toBe('2027-01-01');
  expect(monday('2027-01-01')).toBe('2026-12-28');
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
});

test('only ticked sets count', () => {
  expect(volume(workout('2027-01-01', [[50, 10, true], [50, 10, true], [50, 10, true], [90, 10, false]]))).toBe(1500);
});

test('a record is the heaviest ticked weight of a finished workout', () => {
  const list = [workout('2026-12-20', [[60, 5, true]]), workout('2026-12-27', [[55, 8, true], [80, 1, false]]), workout('2027-01-01', [[100, 1, true]], null)];
  expect(records(list)).toMatchObject([{ kg: 60, date: '2026-12-20' }]);
  expect(weeklyVolume(list, 3, '2027-01-01')).toEqual([300, 440, 0]);
});

test('a food without a macro marks the total partial', () => {
  const t = dayTotals([entry(food(100, 10), 2), entry(food(50, null))]);
  expect(t.kcal).toBe(250);
  expect(macroText(t.p, true)).toBe('20 +');
  expect(macroText(t.c, true)).toBe('—');
});

test('macro shares always total 100 and undo cleanly', () => {
  const start = { c: 50, p: 25, f: 25 };
  expect(shiftSplit(start, start, 'c', 10)).toEqual({ c: 60, p: 20, f: 20 });
  expect(shiftSplit(start, shiftSplit(start, start, 'c', 10), 'c', -10)).toEqual(start);
  expect(shiftSplit(start, start, 'p', 200)).toEqual({ c: 0, p: 100, f: 0 });
});

test('backup round trip; foreign or broken files are refused', () => {
  const data = empty();
  expect(parseBackup(exportJson(data))).toEqual(data);
  for (const bad of ['{}', 'not json', 'null', exportJson({ ...data, settings: { ...data.settings, kcal: -1 } })])
    expect(() => parseBackup(bad)).toThrow();
});

test('a Google sign-in reply is only accepted for our own request', () => {
  expect(readReturn('', 'a')).toBeNull();
  expect(readReturn('#access_token=t&state=a', 'a')).toEqual({ token: 't', seconds: 3600 });
  expect(readReturn('#access_token=t&state=b', 'a')).toHaveProperty('problem');
  expect(readReturn('#access_token=t&state=a', null)).toHaveProperty('problem');
  expect(readReturn('#error=access_denied&state=a', 'a')).toEqual({ problem: 'Google said: access_denied' });
});

test('two devices combine without losing or reviving anything', () => {
  const start = { ...empty(), entries: [entry(food(100, 1), 1)] };
  const phone = track(start, { ...start, workouts: [workout('2027-01-01', [[50, 10, true]])] }, 1000);
  const laptop = track(start, { ...start, entries: [] }, 2000);
  for (const both of [merge(phone, laptop), merge(laptop, phone)]) {
    expect(both.entries).toEqual([]);
    expect(both.workouts).toHaveLength(1);
  }
});

test('undoing a delete beats the delete that already synced', () => {
  const start = { ...empty(), entries: [entry(food(100, 1), 1)] };
  const gone = track(start, { ...start, entries: [] }, 1000);
  const back = track(gone, { ...gone, entries: start.entries }, 2000);
  expect(merge(back, gone).entries).toHaveLength(1);
});

test('a fresh device takes your goals instead of replacing them with defaults', () => {
  const mine = track(empty(), { ...empty(), settings: { ...empty().settings, kcal: 3000 } }, 1000);
  expect(merge(empty(), mine).settings.kcal).toBe(3000);
  expect(merge(mine, empty()).settings.kcal).toBe(3000);
  expect(parseBackup(exportJson(mine))).toEqual(mine);
});
