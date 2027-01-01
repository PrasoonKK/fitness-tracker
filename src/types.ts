export type Meal = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
export const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

type Entry = { id: string; date: string; updatedAt: number };
export type Food = Entry & { meal: Meal; name: string; kcal: number; protein: number; estimated?: boolean };
export type Recipe = { id: string; name: string; kcal: number; protein: number };
export type SetEntry = Entry & { exercise: string; kg: number; reps: number };
export type Weight = Entry & { kg: number };
export type Targets = { kcal: number; protein: number };
export type Data = { foods: Food[]; sets: SetEntry[]; weights: Weight[]; recipes: Recipe[]; targets: Targets };

export type Screen = 'Today' | 'Food' | 'Log' | 'Workouts' | 'Progress' | 'Settings';
export type Props = { data: Data; setData: (d: Data) => void; go: (s: Screen) => void };
