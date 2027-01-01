// Made-up data for trying the screens. Replaced by real saving in Task 2.
import type { Data, Food, Meal } from './types';

/** Local calendar date, not UTC. */
export const today = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return today(d);
};

export const stamp = () => ({ id: Math.random().toString(36).slice(2), updatedAt: Date.now() });

const food = (ago: number, meal: Meal, name: string, kcal: number, protein: number): Food =>
  ({ ...stamp(), date: daysAgo(ago), meal, name, kcal, protein });

const past = [6, 5, 4, 3, 2, 1];

export const sample: Data = {
  targets: { kcal: 2200, protein: 130 },
  recipes: [{ id: 'r1', name: 'Protein oats', kcal: 500, protein: 40 }],
  foods: [
    ...past.flatMap((ago, i) => [
      food(ago, 'Breakfast', 'Oats with milk', 380, 16),
      food(ago, 'Lunch', 'Dal rice', 620 + i * 30, 22),
      food(ago, 'Dinner', 'Paneer roti', 700 + (i % 3) * 90, 34),
    ]),
    food(0, 'Breakfast', 'Eggs x2', 160, 13),
    food(0, 'Breakfast', 'Oats with milk', 380, 16),
    food(0, 'Lunch', 'Dal rice', 650, 22),
  ],
  sets: [
    ...[5, 3, 1].flatMap((ago, i) =>
      [1, 2, 3].map(() => ({ ...stamp(), date: daysAgo(ago), exercise: 'Squat', kg: 45 + i * 2.5, reps: 10 })),
    ),
    ...[1, 2, 3].map(() => ({ ...stamp(), date: daysAgo(3), exercise: 'Bench press', kg: 35, reps: 8 })),
    { ...stamp(), date: daysAgo(0), exercise: 'Squat', kg: 50, reps: 10 },
  ],
  weights: past.map((ago, i) => ({ ...stamp(), date: daysAgo(ago), kg: 70 - i * 0.15 })),
};
