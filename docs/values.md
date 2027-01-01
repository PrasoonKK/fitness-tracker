# Shared values and where they come from

Rule: save only what the person typed or did. Work out everything else when showing it.

## Saved (the only sources)
1. **Workouts**: date, start and finish time, exercises, sets (kg, reps, done).
2. **Food entries**: date, meal, quantity, and a copy of the food as it was then.
3. **Body weight entries**: date, kg.
4. **Settings**: calorie goal, macro split, rest timer length, colour, dark/bright, AI provider, welcome seen.
5. **Lists** you pick from: exercises (name, muscle), foods, routines.

These are the types already in the plan (`superpowers/plans`, Task 1).

## Worked out, never saved
| Shown | Where | From |
| --- | --- | --- |
| Chosen day, weekday dots | Home | clock + 1 |
| Kg lifted this week, workout count | Home | 1 |
| Volume bars | Home (6 weeks), Analytics (range) | 1 |
| Calories left, protein, carbs, fat | Home, Calories | 2 + 4 |
| Macro goals in grams | Profile, Home, Calories, Analytics | 4 (calorie goal x split) |
| Daily average calories and protein | Analytics | 2 + 4 |
| Body weight now, arrow, graph | Home, Profile, Analytics | 3 |
| Records, best weight, top-set graph, past sets | Home, Analytics, Finished | 1 |
| Sets per muscle | Analytics | 1 + exercise list |
| "Last time" in a workout | Workout sheet | 1 |
| Timer, sets done, kg so far | Workout sheet, shrunk bar | the open workout in 1 |
| Minutes, sets, exercises, total kg, new record | Finished | that workout in 1 |
| Routine names and exercise summary | Home chooser, Workouts, editor | routines |
| Exercise choices | workout picker, routine picker, Analytics list | exercise list (one list) |

## Where the demo disagrees today
Each is sample text typed into a screen; the table above fixes it.

| Value | One screen says | Another says |
| --- | --- | --- |
| Finished workout | 48 min, 14 sets, 3 exercises | The routine has 4 exercises, 10 sets, timer 12:04 |
| New record | Bench press | The workout had no bench press |

## One choice to make
Home shows 6 weeks of volume and Analytics starts at 1 month. Both come from the same workouts, so they agree, but a single period would be simpler to read.
