# Testing

Last run: **2026-12-24**, Node **v24.22.1** (any Node ≥ 18 should work).

## How to run

```bash
npm test
# equivalent to:
node --test "tests/*.test.js"
```

> Note: `node --test tests/` (a bare directory) fails on Node 24 with
> `Cannot find module '.../tests'` — use the glob form above, which is what
> `npm test` runs.

Syntax check for the browser scripts:

```bash
node --check js/logic.js && node --check js/app.js
```

## Actual results

```
✔ content: 30+ prompts, every level covered, unique ids
✔ content: vocab and phrases all carry Urdu explanations
✔ daily prompt is deterministic and rotates across days
✔ pickPrompt excludes current and honours injected rng
✔ timer phases follow opinion → reason → example → wrap
✔ formatTime
✔ Leitner: correct climbs boxes with growing intervals, wrong resets
✔ dueCards: only due cards, weakest first; boxCounts tallies
✔ streaks: consecutive days, today-pending grace, gaps break it
✔ recordPractice is pure, dedupes days, accumulates sessions/minutes
✔ weekly challenge: stable within a week, rotates, ISO week sane
✔ toDateString pads month and day
ℹ tests 12
ℹ pass 12
ℹ fail 0
```

## What is covered

- **Content integrity** — 36 prompts (12 per level), unique IDs, every prompt
  has topic/text/starter; every vocab card and phrase has an Urdu explanation.
- **Daily prompt** — deterministic within a day; 12 consecutive days cover all
  12 prompts of a level; invalid level returns `null`.
- **Timer structure** — phase boundaries at 0/15/40/55/60s, clamping outside
  the range; `formatTime` padding and negatives.
- **Leitner flashcards** — box climbs 1→5 with 1/3/7/14-day intervals, caps at
  box 5, wrong answer resets to box 1 due immediately, no input mutation;
  due-card ordering (weakest first) and box tallies.
- **Streaks & progress** — consecutive days, "today not done yet" grace, gaps
  break the streak, month/year boundaries; `recordPractice` purity, day
  de-duplication, sorted days, session/minute totals.
- **Weekly challenge** — stable Monday–Sunday, rotates the next week, ISO
  week sanity check.

## Additional manual checks performed

- `node --check` passes for `js/logic.js` and `js/app.js`.
- Grep of `index.html`, `css/`, `js/` finds **no external URLs, CDNs, API keys,
  or secrets** — the app is fully offline.
- Every element ID referenced from `js/app.js` exists in `index.html`
  (27 used IDs, 0 missing).

## Not covered (honest limits)

- No automated browser/UI test: timer rendering, flashcard flipping, print
  layout, and `localStorage` persistence were verified by code inspection and
  ID cross-checks, not by a headless browser. Open `index.html` and click
  through once before publishing.
- Urdu text was written for learner clarity and not proofread by a second
  native speaker.
