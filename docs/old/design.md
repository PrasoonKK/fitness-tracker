# Fitness tracker app design

Draft for your approval · 1 January 2027

## What it is

A gym and food tracker that works first on a phone, with a fuller dashboard on bigger screens. Anyone can open a link and start, with no account.

- **Goals:** log food or a workout in seconds, see progress clearly, and keep it free to run at small scale.
- **Not in version one:** app store apps, social features, coaching or diet advice.
- **Would count as failure:** logging takes too many taps, or calorie numbers are made up without saying so.

[Whiteboard overview](https://claude.ai/artifact/Hri6XqTXiwHnRyMizaJjd7)

## Screens

Design for the phone first, then spread the same screens out on a laptop. It is one website, installable on the home screen.

| Screen | On a phone | On a laptop |
| --- | --- | --- |
| Today | Calories and protein left, today’s workout, a big Log button | Same, beside the weekly view |
| Log | One box for typing or dictating, then a check-and-edit list | Same, in a side panel |
| Food | Meals by day, search, saved recipes | Table with filters |
| Workouts | Current sets, last session’s weights | History by exercise |
| Progress | One chart at a time | Dashboard: intake against target, body weight, training volume, personal records, streak |
| Settings | AI key, targets, export, delete data | Same |

People set their own calorie and protein targets. A laptop shows phone data only after sync arrives in phase 3; before that, a backup file can be moved across.

## How it works

1. The person types or speaks, for example “2 eggs and squats 3x10 at 50 kg”.
2. Their AI provider picks out items and amounts.
3. The app takes food values from its library and labels anything estimated.
4. The person checks, edits and saves.

Manual entry skips steps 1 to 3 and needs no key.

| Part | Choice |
| --- | --- |
| Hosting | GitHub Pages |
| Data for guests | On the phone, with export and import |
| Accounts and sync | Supabase with Google sign-in; each person can read only their own logs |
| AI | Gemini or an OpenAI-compatible provider, using the person’s own key, kept only on their device |
| Food and exercise data | USDA FoodData Central, Open Food Facts, free-exercise-db; Indian Food Composition Tables if reuse is allowed |
| Usage counts | GoatCounter: visits, installs and daily opens, with no log contents |

## Approaches considered

The proposal is local first with optional sign-in.

| Approach | For | Against |
| --- | --- | --- |
| Local only | Simplest, private, no sign-up | Data can be lost; phone and laptop stay separate |
| Account required | Sync from day one | Sign-up puts people off; you hold everyone’s data |
| **Local first, sign-in optional** | Instant start, sync for those who want it | Moving guest data into an account takes extra work |

## Build phases

| Phase | What gets built | Done when |
| --- | --- | --- |
| 1 | Phone-first app, manual logging, simple dashboard, backup, usage counts | You have used it for a week |
| 2 | Food and exercise library, saved recipes | Your usual meals and lifts can be found |
| 3 | Sign-in, sync, laptop dashboard, delete account | A phone entry shows on the laptop |
| 4 | AI logging, with dictation from the keyboard | A spoken sentence becomes correct entries after review |
| 5 | Richer charts, barcode scanning, in-app mic button | Tested on Android and iPhone |

## Resume value

The finished project shows:

- An installable, offline-capable web app designed for phones
- Sign-in, a database with per-user security rules, and data sync
- AI that turns plain language into structured records, with human review
- Data visualisation and privacy-conscious analytics

A possible line, once true: “Built and launched an offline-first fitness tracker with AI logging, used by \[number\] people weekly.” Be ready to explain the decisions yourself, since interviewers will ask.

## Open questions

- Which AI providers accept requests straight from a browser?
- Do the Indian Food Composition Tables allow reuse?
- Gemini use is 18+, and apps offered in Europe, the UK or Switzerland need its paid service. Will the AI feature be limited there?
- What should the app be called?
