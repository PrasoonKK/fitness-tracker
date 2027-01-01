# Fitness tracker

A phone-first gym and calorie tracker. Everything is saved on the phone; there is no server or account.

- Run it: `npm run dev`
- Try it on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address it prints.
  Data typed there stays under that address, and offline use needs the published (https) version.
- Check it: `npm test` and `npm run build`

## Not done yet
- Publishing: create the GitHub repository, set Pages to "GitHub Actions", push to `main` (`.github/workflows/deploy.yml`).
- Usage counting (GoatCounter): needs an account.
