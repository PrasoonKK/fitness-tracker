import { MEALS, MUSCLES, type Data } from './types';

export const exportJson = (data: Data): string => JSON.stringify(data);

type Check = (v: unknown) => boolean;
const str: Check = (v) => typeof v === 'string';
const num: Check = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const bool: Check = (v) => typeof v === 'boolean';
const maybe = (c: Check): Check => (v) => v === null || v === undefined || c(v);
const oneOf = (...list: readonly unknown[]): Check => (v) => list.includes(v);
const date: Check = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const obj = (shape: Record<string, Check>): Check => (v) =>
  typeof v === 'object' && v !== null && Object.entries(shape).every(([k, c]) => c((v as Record<string, unknown>)[k]));
const list = (c: Check): Check => (v) => Array.isArray(v) && v.every(c);

const dates: Check = (v) => typeof v === 'object' && v !== null && Object.values(v).every(num);

const food = obj({ id: str, name: str, serving: str, kcal: num, protein: maybe(num), carbs: maybe(num), fat: maybe(num), updatedAt: num });
const valid = obj({
  foods: list(food),
  entries: list(obj({ id: str, date, meal: oneOf(...MEALS), qty: num, food, updatedAt: num })),
  exercises: list(obj({ id: str, name: str, muscle: oneOf(...MUSCLES), deleted: maybe(bool), updatedAt: num })),
  routines: list(obj({ id: str, name: str, exercises: list(obj({ exerciseId: str, sets: num })), updatedAt: num })),
  workouts: list(obj({ id: str, name: str, date, startedAt: num, finishedAt: maybe(num), updatedAt: num,
    exercises: list(obj({ exerciseId: str, sets: list(obj({ kg: maybe(num), reps: maybe(num), done: bool })) })) })),
  weights: list(obj({ id: str, date, kg: num, updatedAt: num })),
  settings: obj({ kcal: num, split: obj({ c: num, p: num, f: num }), rest: num, colour: oneOf('green', 'amber'), mode: oneOf('dark', 'bright') }),
  deleted: maybe(dates), settingsAt: maybe(num),
});

/** Throws when the text is not a backup made by this app. */
export function parseBackup(text: string): Data {
  const value: unknown = JSON.parse(text);
  if (!valid(value)) throw new Error('Not a backup from this app.');
  return value as Data;
}
