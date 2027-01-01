# Phase 1 design

Approved 1 January 2027. Full product design: [design.md](../../design.md).

## Why
A gym and food tracker that is quick to log with on a phone. Phase 1 is done when you have used it for a week.

## In scope
- Screens: Today, Log, Food, Workouts, Progress, Settings. Phone width first.
- Manual entry of food (name, meal, calories, protein), sets (exercise, weight, reps) and body weight.
- One-tap "Recent" entries for repeat meals and lifts.
- Your own calorie and protein targets.
- Progress charts, one at a time: intake against target, body weight, training volume.
- Workouts shows last session's weights for an exercise.
- Backup: export to a file, import it back, delete all data.
- Installable, works offline, hosted on GitHub Pages, GoatCounter visit and install counts with no log contents.

## Not in scope
AI type-or-dictate box (phase 4), food and exercise library, search, recipes (phase 2), sign-in, sync, laptop dashboard (phase 3), personal records, streak, barcode scanning (phase 5).

## Approaches
| Option | Trade-off |
| --- | --- |
| **React + TypeScript + Vite (chosen)** | Suits later phases and a resume; needs a build step |
| Plain HTML and JavaScript | Simplest now; gets messy once sync and AI arrive |

## Decisions
- Front end first: clickable screens with sample data, then saving.
- Data lives in browser local storage, behind one module so it can be swapped.
- Every record has an `id` and `updatedAt`, to make phase 3 sync easier.
- Numbers are only what you typed. The app never guesses calories.

## Change: the whole UI first
You asked for the complete interface before anything is built behind it. So every screen in [design.md](../../design.md), phases 1-5, is built as a clickable preview with sample data. The back end is then built to fit these screens, still in phase order.

| Screen | Added to the preview | Real in phase |
| --- | --- | --- |
| Log | Type-or-speak box with check-and-edit list; food search; mic and barcode buttons | 4, 2, 5 |
| Food | Edit entries, saved recipes, table with filters on laptop | 1, 2, 3 |
| Workouts | History by exercise | 1 |
| Progress | Personal records, streak, all charts at once on laptop | 5, 3 |
| Settings | Google sign-in, AI key, delete account | 3, 4, 3 |

Preview-only features are labelled on screen. Ones not yet real are hidden before you start your week of use.

## Priority: gym first
Training is the main thing; calories and protein are secondary. Today leads with sets and one-tap "+ Set", Workouts comes before Food in the menu, Log opens on a set, and Progress opens on training volume.
