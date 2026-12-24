# 🗣️ English Speaking Practice Coach

**One brave minute a day.** A free, offline web app that helps shy speakers
practise spoken English daily — with daily prompts, a structured 60-second
timer, vocabulary flashcards, and ready-made phrases with Urdu explanations.

Built by [Faheem](https://github.com/itxfeem) in Lahore, for learners who
understand English but freeze when it's time to speak — and for free
English-speaking circles/societies that need simple, printable practice material.

![No build step](https://img.shields.io/badge/build-none-brightgreen)
![Offline](https://img.shields.io/badge/works-offline-blue)
![License: MIT](https://img.shields.io/badge/license-MIT-yellow)

## ✨ Features

- **🎯 Daily speaking prompts** — 36 topics (12 each: beginner, intermediate,
  advanced). Everyone sees the same prompt on the same day, so a whole group
  can practise together. Each prompt includes a sentence starter for shy speakers.
- **⏱️ 60-second speaking timer** — with a built-in structure so you never
  wonder what to say next: **Opinion** (0–15s) → **Reason** (15–40s) →
  **Example** (40–55s) → **Wrap up** (55–60s), with live hints and a progress ring.
- **🃏 Vocabulary flashcards with spaced repetition** — a real Leitner system
  (5 boxes; correct answers return after 1/3/7/14 days, missed words return
  immediately). 20 useful speaking words with Urdu meaning and an example
  sentence to say out loud.
- **💬 Phrase bank** — 18 ready-made sentences for **confidence**, **small
  talk**, and **interviews**, each with an Urdu explanation (اردو) and a note
  on when to use it.
- **🔥 Streaks & progress** — daily streak, sessions, and active days, saved in
  `localStorage`. No account, no server, nothing leaves your browser.
- **🌟 Weekly challenge** — a new speaking mission every ISO week (same for
  everyone, so a society can do it together).
- **🖨️ Printable practice sheet** — one click prints today's prompt, structure,
  weekly challenge, phrases, and words with space for notes — handy for a
  speaking circle or classroom wall.
- **📴 Fully offline, zero dependencies** — vanilla HTML/CSS/JS. No CDNs, no
  API keys, no tracking, no build step.

## 🚀 Run it

Just open `index.html` in any browser. That's it.

Or serve it locally (optional):

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then visit the printed local address. It also works from a USB stick or
GitHub Pages — push the repo and enable Pages on the main branch.

## 🧪 Tests

Pure logic (prompts, Leitner grading, streaks, timer phases, weekly
challenge) lives in `js/logic.js`, exported for both the browser and Node.

```bash
node --test "tests/*.test.js"
# or
npm test
```

Requires Node 18+. See [TESTING.md](TESTING.md) for the latest actual results.

## 🗂️ Project structure

```
english-speaking-coach/
├── index.html          # the whole app shell
├── css/styles.css      # warm, encouraging design + print stylesheet
├── js/logic.js         # pure logic + content (browser & Node)
├── js/app.js           # UI wiring, timer, localStorage
└── tests/logic.test.js # Node test suite (node:test, no deps)
```

## 🛣️ Roadmap

- [ ] More prompt packs (IELTS-style, job interviews, storytelling)
- [ ] Optional voice recording with playback (browser MediaRecorder, still offline)
- [ ] Pronunciation hints for tricky words
- [ ] Import/export progress as JSON (move between phones)
- [ ] Urdu-first interface toggle (اردو / English)
- [ ] Group mode: pair prompts and discussion roles for speaking circles

## 🙏 Honest labelling

- This is a **practice coach, not a teacher**: it gives you structure, prompts,
  and repetition — it cannot listen to you, correct your grammar, or judge
  your pronunciation. Speaking with real people (a friend, a teacher, a free
  speaking society) is still the fastest way to improve.
- Urdu translations are written to be clear and helpful for learners; they are
  not a substitute for a dictionary, and regional wording may differ.
- Progress is stored only in your browser's `localStorage` — clearing site
  data resets your streak, and it does not sync between devices.
- Content (prompts, phrases, challenges) is original to this project.

## 🤝 Contributing

Issues and pull requests are welcome — especially new prompts, phrases with
Urdu explanations, and translations for other languages. Keep it dependency-free
and offline-friendly, and add a test when you change logic.

## 📄 License

[MIT](LICENSE) © Faheem. Use it, share it, run your own speaking circle with it.
