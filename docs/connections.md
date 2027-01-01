# Connections and their animations

As built in `demo.html` (1 January 2027). The app should match. With "reduce motion" on, movement is switched off.

| From | Action | Goes to | Animation |
| --- | --- | --- | --- |
| Welcome | swipe or tap | Home | Panel lifts while Home sharpens in, bars grow, total counts up |
| Nav bar | tap a tab | Home, Workouts, Calories, Analytics, Profile | About half a second: pages flow past each other, the round marker stretches and glides |
| Home | tap a weekday | same, showing that day | Changed numbers fade |
| Workouts | My Routines | same, list closes or opens | Arrow turns; routines fade in |
| Home | Start workout | Start chooser | Grows out of the button; closes downward |
| Home | Body weight | Weight pop-up | Slides up; closes downward |
| Home | + Add food | Calories, add sheet | Slides up |
| Home | Food today / Latest record | Calories / Analytics | Slides sideways |
| Start chooser, Workouts | routine or Empty workout | Workout sheet | Slides up |
| Workout sheet | arrow button | Workouts, with "back to workout" bar | Sheet drops; bar rises |
| Shrunk bar | tap | Workout sheet | Slides up |
| Workout sheet | tick a set | same | Check draws, row fills, rest timer slides up |
| Workout sheet | Add exercise | Picker | Slides up; closes downward |
| Workout sheet | delete set / Undo | same | Row leaves sideways; returns with a fade |
| Workout sheet | Finish | Workout finished | Colour spreads from Finish, total rolls up |
| Workout finished | Done | Home | Fades out to Home |
| Workout sheet | Discard workout | Workouts | Sheet drops |
| Workouts | New Routine / ••• | Routine editor | Slides up; closes downward |
| Routine editor | move, set count, delete, save | same | Changed text fades; deleted row leaves sideways |
| Calories | previous / next day | same | Page slides that way |
| Calories | add food, new food, edit entry | Sheets | Slide up; close downward |
| Analytics | Overview / Exercises, range chips | same | Content fades; bars resize; line fades in |
| Analytics | tap a bar or point | same | Bar or dot highlights, value fades to it |
| Analytics | exercise, New exercise | Sheets | Slide up; close downward |
| Profile | goal, macro goals, AI, delete all | Pop-ups | Slide up; close downward |
| Profile | colour, dark/bright | same | Old look fades into new |

## Not connected yet
- Sign in, backup and AI are pretend.
- Moving a routine exercise up fades the names; it does not slide the rows. Do the slide in the real app.

## Added 1 January (gaps)
| From | Action | Goes to | Animation |
| --- | --- | --- | --- |
| Workouts History, or a past day on Home | tap | Past workout: edit or delete sets, delete the workout (asks first) | Slides up; closes back where you came from |
| Workout sheet | Discard workout | "Discard this workout?" then Workouts | Pop-up slides up; sheet drops |
| Rest bar | −15 / +15 | same | Numbers fade |
| Profile | Rest timer | Rest length pop-up | Slides up; closes downward |
| Food list | pencil | Edit or delete that food (asks before deleting) | Content fades |
| Exercise page | pencil | Edit or delete that exercise (asks before deleting) | Content fades |
| Profile | Delete everything | Every screen shows its first-day state | — |

