# Phase 1 design

Updated 1 January 2027 to match the settled board. Product design: [design.md](../../design.md). Previous version: [old/phase1-design.md](../../old/phase1-design.md).

**The board is the reference for layout, wording and behaviour:** [Fitness tracker pages](https://claude.ai/artifact/MpNWtNkCF8VYM9ZvLGj5d2)
Everything is on its **All screens** page: dark and bright screens, welcome, colour switch and the four animations. Earlier drafts are on **Old drafts**.

## Why
A gym and food tracker that is quick to log with on a phone. Gym first, calories second. Phase 1 is done when you have used it for a week.

## Screens
Five tabs in a floating pill: Home, Workouts, Calories, Analytics, Profile. Pop-ups are only as tall as their contents. Workout, food and exercise flows use full-height sheets.

| Screen | What it does |
| --- | --- |
| Welcome | "Ready when you are." Swipe (or tap) to start. |
| Home | This week's workouts, kg lifted and days trained; Start workout (empty or a routine); food today (calories left, protein, carbs, fat, + Add food); 6-week volume; latest record; body weight (tap to log). Food today opens Calories, latest record opens Analytics. |
| Workouts | Start empty workout; New routine; routines with Start routine and ••• to edit. |
| New / Edit routine | Name; exercises picked from the searchable list; 1 or more sets each (starts at 3); move up; swipe left to remove, with Undo. Needs a name not already used and at least one exercise. Delete asks first; past workouts stay. |
| Workout sheet | Sets with last time, kg, reps and tick; add set; swipe left to delete, with Undo; rest timer 1:30 with Skip; add several exercises at once from a searchable list; shrinks to a bar; Finish or Discard. |
| Workout finished | Total kg, minutes, sets, exercises, new record, Done. |
| Calories | One day at a time (back and forward); calories left; macros; Breakfast, Lunch, Dinner, Snacks; swipe to delete, with Undo; tap a food to change servings in steps of 0.5. |
| Add food / New food | Search and tick several; new food needs a name and calories, macros optional; saved for next time. |
| Analytics: Overview | 1 month, 3 months, 1 year; volume, sets per muscle, body weight, average calories and protein against goals, personal records. |
| Analytics: Exercises | Search and muscle filter; exercise detail (best weight, top set per session, past sets); new exercise needs a name and muscle, no duplicates. |
| Profile | Body weight, calorie goal and macro goals (carbs, protein, fat as a % split, default 50/25/25, always 100%; changing one shares the rest between the other two); appearance; Google sign-in; AI provider and key; export, import, delete all (confirmed, offers export first). |

## Look
- Frosted glass cards on a soft colour background, 28 px corners, pill buttons.
- Font: Geist. Large numbers weight 300, tight spacing. Doto for the rest timer digits. Both fonts ship with the app so it works offline.
- Green is the main colour; amber is the other. Each in dark and bright. Default: green dark.

| Theme | Base | Text | Muted text | Accent | On accent |
| --- | --- | --- | --- | --- | --- |
| Green dark | #0b1b13 | #f1f7ee | #b7c9b9 | #cbe4a8 | #142414 |
| Green bright | #e7ede6 | #122018 | #43554a | #1f5a3d | #f4faf0 |
| Amber dark | #0e0d13 | #f7f5fa | #c4c0ce | #ffbe55 | #201400 |
| Amber bright | #efeae6 | #17151c | #4d4955 | #ffbe55 | #201400 |

In amber bright, amber is a fill only, never text (too faint to read).

## Motion
| Moment | What happens |
| --- | --- |
| App opens | Cards come into focus in turn, numbers roll up, bars grow. Once per opening, not on each tab change. |
| Start workout | The button grows into the chooser (420 ms) and shrinks back (280 ms). |
| Tick a set | Tick draws, row fills from the left, rest timer slides up. |
| Finish workout | Green spreads from Finish, total rolls up, record appears last. |

Buttons shrink slightly when pressed. With reduced motion on, things appear without moving. The board's animations are drawn in green dark; other themes use the same timing with their own colours.

## In scope for phase 1
- Every screen above, built with sample data first, then saving on the phone.
- Your own exercises and foods, records, goals, appearance.
- Backup, installable and offline, GitHub Pages, GoatCounter counts with no log contents.

## Not in scope
Built-in food and exercise library (phase 2); sign-in, sync and laptop layout (phase 3); AI logging (phase 4); barcode and mic (phase 5). Google sign-in and AI settings show in Profile, labelled "Not ready yet", and are hidden before your week of use.

## Approaches
| Option | Trade-off |
| --- | --- |
| **Rebuild the screens in React from the board (chosen)** | Clean code that matches the designs; the current preview screens are replaced |
| Restyle the current preview | Less new code, but its screens and tabs no longer match |
| Ship the board mockups as the app | Quickest, but they are fixed-size drawings with no saving or shared parts |

## Decisions
- Front end first; the back end is shaped by these screens.
- Data lives in browser local storage behind one module.
- Every record has an `id` and `updatedAt` for later sync.
- Numbers are only what you typed. The app never guesses calories; a missing macro shows "+" or "—".
- Dates are your local dates.

## Open questions
These are not on the board. "Proposed" is used unless you say otherwise.

| # | Question | Proposed | Needed by |
| --- | --- | --- | --- |
| 2 | What do "Explore" and the ••• menu inside a workout do? | Hide both until they have a job | Task 3 |
| 3 | Discard workout? | Ask "Discard this workout?" first | Task 3 |
| 4 | Where is the colour and brightness switch? The mockup has a header button. | Profile → Appearance | Task 2 |
| 5 | When does Welcome show? | Each time the app starts, not when returning to it | Task 2 |
| 6 | What counts as a new record? | Heaviest weight yet for that exercise | Task 7 |
| 7 | Where do you type or speak for AI logging? The new screens have no place for it. | Design before phase 4 | Phase 4 |

## Added after the first front-end review (1 January 2027)
These are part of phase 1. Screens are on the design board and in `demo.html`.

- **Past workouts:** listed under History on Workouts, and opened from a past day on Home. Sets can be edited or removed (with Undo); deleting the whole workout asks first. Totals and records follow.
- **Your own foods:** edit or delete from the food list. Days already logged keep their copy.
- **Exercises:** edit or delete from the exercise page. Past workouts keep them.
- **Rest timer:** length set in Profile (default 1:30, steps of 15 s); −15 / +15 while resting.
- **First day:** Home, Workouts, Calories and Analytics each say what to do when there is no data.
- **Discard workout** asks first. **Explore** and the in-workout ••• are left out until they have a job (closes open questions 2 and 3).
