import { useSyncExternalStore } from 'react';
import type { Data, Exercise, Muscle } from './types';
import { parseBackup } from './backup';
import { LIBRARY } from './library';
import { track } from './merge';

const KEY = 'fitness.v1';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** The local calendar date, YYYY-MM-DD. */
export const today = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const STARTERS: [string, Muscle][] = [
  ['Bench Press (Barbell)', 'Chest'], ['Incline Press (Dumbbell)', 'Chest'], ['Chest Fly (Machine)', 'Chest'],
  ['Squat (Barbell)', 'Legs'], ['Deadlift (Barbell)', 'Back'], ['Pull Up (Weighted)', 'Back'], ['Lat Pulldown', 'Back'],
  ['Shoulder Press (Dumbbell)', 'Shoulders'], ['Lateral Raise (Machine)', 'Shoulders'], ['Bicep Curl (Barbell)', 'Arms'],
  ['Hammer Curl (Dumbbell)', 'Arms'], ['Triceps Pushdown', 'Arms'], ['Triceps Extension (Cable)', 'Arms'],
];
// Fixed ids, so backups from two phones agree on the starter exercises.
const starters = (): Exercise[] => [...STARTERS.map(([name, muscle], i): [string, string, Muscle] => ['ex' + i, name, muscle]), ...LIBRARY]
  .map(([id, name, muscle]) => ({ id, name, muscle, updatedAt: 0 }));

/** Adds built-in exercises that saved data does not have yet. Edited, deleted and same-named ones are left alone. */
export function withLibrary(data: Data): Data {
  const ids = new Set(data.exercises.map((e) => e.id)), names = new Set(data.exercises.map((e) => e.name.toLowerCase()));
  const missing = starters().filter((e) => !ids.has(e.id) && !names.has(e.name.toLowerCase()));
  return missing.length ? { ...data, exercises: [...data.exercises, ...missing] } : data;
}

export const empty = (): Data => ({
  foods: [], entries: [], exercises: starters(), routines: [], workouts: [], weights: [],
  settings: { kcal: 2200, split: { c: 50, p: 25, f: 25 }, rest: 90, colour: 'green', mode: 'dark' },
});

/** True when saved data could not be read. The unreadable text is kept under a second key. */
export let unreadable = false;

export function load(): Data {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
    return text ? withLibrary(parseBackup(text)) : empty();
  } catch {
    if (text) {
      unreadable = true;
      try { localStorage.setItem(KEY + '.bad', text); } catch { /* storage full: nothing more to do */ }
    }
    return empty();
  }
}

export function save(data: Data): void {
  localStorage.setItem(KEY, JSON.stringify(data));
}

let data: Data | undefined;
let failed = false;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => (listeners.add(f), () => void listeners.delete(f));
const get = () => (data ??= load());

function put(next: Data) {
  data = next;
  try { save(data); failed = false; } catch { failed = true; }
  listeners.forEach((f) => f());
}

const editors = new Set<() => void>();
/** Runs after each change made on this device. */
export const onEdit = (f: () => void) => void editors.add(f);
export const current = () => get();

export function update(change: (d: Data) => Data): void {
  const prev = get();
  put(track(prev, change(prev)));
  editors.forEach((f) => f());
}

/** Takes in synced data as it is, without counting it as an edit made here. */
export function adopt(change: (d: Data) => Data): void {
  const next = change(get());
  if (JSON.stringify(next) !== JSON.stringify(get())) put(next);
}

export const useData = () => [useSyncExternalStore(subscribe, get), update] as const;
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => failed);
