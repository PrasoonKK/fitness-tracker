# Pick up here (noted 1 January 2027)

Done on 1 January (later session): points 1 to 3 built into the demo, point 4 listed in `values.md`. Connections are in `connections.md`. Waiting for your review.

1. **Welcome to Home lag.** After the swipe, Home shows, then animates about a second later. It must animate as it first appears. (Likely cause: `design-tools/demo.js` starts the animation 450 ms after the swipe, when Home is already visible.)
2. **Connections and transitions.** List every link, pop-up, sheet and screen change, and give each one an animation.
3. **Analytics graphs.** Make them prettier; they look unfinished next to the rest.
4. **Then: shared values.** List every value shown in more than one place (or worked out from others), and give each a single source so screens never disagree. Keep the number of sources as small as possible.

## Where things are
- Demo: `demo.html` in the project folder.
- Board: https://claude.ai/artifact/MpNWtNkCF8VYM9ZvLGj5d2 (page "All screens").
- Plan: `docs/superpowers/` (no app code changed yet).
- Rebuild the demo, from `design-tools/`: `node demo.js ../demo.html`
