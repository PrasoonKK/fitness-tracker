import { daysAgo } from './sample';
import type { Data } from './types';

/** Sum of value per date, oldest first, last 7 dates that have data. */
export const daily = <T extends { date: string }>(items: T[], value: (t: T) => number) => {
  const sums = new Map<string, number>();
  for (const i of items) sums.set(i.date, (sums.get(i.date) ?? 0) + value(i));
  return [...sums].sort(([a], [b]) => a.localeCompare(b)).slice(-7);
};

/** Days in a row with something logged. Today not being logged yet does not break it. */
export const streak = (data: Data) => {
  const days = new Set([...data.foods, ...data.sets].map((e) => e.date));
  let ago = days.has(daysAgo(0)) ? 0 : 1;
  let n = 0;
  while (days.has(daysAgo(ago++))) n++;
  return n;
};

/** Days with at least one set in the last 7. */
export const trainingDays = (data: Data) => {
  const from = daysAgo(6);
  return new Set(data.sets.filter((s) => s.date >= from).map((s) => s.date)).size;
};

/** Heaviest set per exercise. */
export const records = (data: Data) => {
  const best = new Map<string, number>();
  for (const s of data.sets) best.set(s.exercise, Math.max(best.get(s.exercise) ?? 0, s.kg));
  return [...best];
};
