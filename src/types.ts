export const MUSCLES = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'] as const;
export const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const;
export type Muscle = (typeof MUSCLES)[number];
export type Meal = (typeof MEALS)[number];
export type MacroKey = 'c' | 'p' | 'f';

export type Food = { id: string; name: string; serving: string; kcal: number; protein: number | null; carbs: number | null; fat: number | null; updatedAt: number };
export type Entry = { id: string; date: string; meal: Meal; qty: number; food: Food; updatedAt: number };
// A deleted exercise is only hidden, so past workouts keep its name.
export type Exercise = { id: string; name: string; muscle: Muscle; deleted?: boolean; updatedAt: number };
export type Routine = { id: string; name: string; exercises: { exerciseId: string; sets: number }[]; updatedAt: number };
export type SetRow = { kg: number | null; reps: number | null; done: boolean };
export type Workout = { id: string; name: string; date: string; startedAt: number; finishedAt: number | null; exercises: { exerciseId: string; sets: SetRow[] }[]; updatedAt: number };
export type Weight = { id: string; date: string; kg: number; updatedAt: number };
export type Settings = { kcal: number; split: Record<MacroKey, number>; rest: number; colour: 'green' | 'amber'; mode: 'dark' | 'bright' };

export type Data = { foods: Food[]; entries: Entry[]; exercises: Exercise[]; routines: Routine[]; workouts: Workout[]; weights: Weight[]; settings: Settings;
  /** For syncing: when each removed record was deleted, and when the settings last changed. */
  deleted?: Record<string, number>; settingsAt?: number };
