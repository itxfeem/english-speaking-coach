'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

test('content: 30+ prompts, every level covered, unique ids', () => {
  assert.ok(L.PROMPTS.length >= 30, 'at least 30 prompts');
  for (const level of L.LEVELS) {
    assert.ok(L.getPromptsByLevel(level).length >= 10, level + ' has 10+ prompts');
  }
  assert.equal(new Set(L.PROMPTS.map((p) => p.id)).size, L.PROMPTS.length);
  for (const p of L.PROMPTS) {
    assert.ok(p.topic && p.text && p.starter, p.id + ' complete');
    assert.ok(L.LEVELS.includes(p.level));
  }
  assert.deepEqual(L.getPromptsByLevel('expert'), []);
});

test('content: vocab and phrases all carry Urdu explanations', () => {
  assert.ok(L.VOCAB.length >= 15);
  for (const v of L.VOCAB) assert.ok(v.word && v.urdu && v.meaning && v.example, v.id);
  for (const cat of ['confidence', 'small-talk', 'interviews']) {
    assert.ok(L.phrasesByCategory(cat).length >= 5, cat);
  }
  assert.equal(L.phrasesByCategory('all').length, L.PHRASES.length);
  for (const p of L.PHRASES) assert.ok(p.english && p.urdu && p.note, p.id);
});

test('daily prompt is deterministic and rotates across days', () => {
  const a = L.promptForDate(new Date('2026-12-24T10:00:00Z'), 'beginner');
  const b = L.promptForDate(new Date('2026-12-24T23:59:00Z'), 'beginner');
  assert.equal(a.id, b.id);
  assert.equal(a.level, 'beginner');
  const ids = new Set();
  for (let d = 0; d < 12; d++) {
    ids.add(L.promptForDate(new Date(Date.UTC(2026, 0, 1 + d)), 'beginner').id);
  }
  assert.equal(ids.size, 12, '12 consecutive days cover all 12 beginner prompts');
  assert.equal(L.promptForDate(new Date(), 'nope'), null);
});

test('pickPrompt excludes current and honours injected rng', () => {
  const first = L.pickPrompt('advanced', null, () => 0);
  const again = L.pickPrompt('advanced', first.id, () => 0);
  assert.notEqual(again.id, first.id);
  const last = L.pickPrompt('advanced', null, () => 0.999999);
  assert.equal(last.id, L.getPromptsByLevel('advanced').at(-1).id);
});

test('timer phases follow opinion → reason → example → wrap', () => {
  assert.equal(L.phaseForSecond(0).key, 'opinion');
  assert.equal(L.phaseForSecond(14).key, 'opinion');
  assert.equal(L.phaseForSecond(15).key, 'reason');
  assert.equal(L.phaseForSecond(39).key, 'reason');
  assert.equal(L.phaseForSecond(40).key, 'example');
  assert.equal(L.phaseForSecond(54).key, 'example');
  assert.equal(L.phaseForSecond(55).key, 'wrap');
  assert.equal(L.phaseForSecond(60).key, 'wrap');
  assert.equal(L.phaseForSecond(999).key, 'wrap', 'clamped');
  assert.equal(L.phaseForSecond(-5).key, 'opinion', 'clamped');
  for (const p of L.TIMER_PHASES) assert.ok(p.hint.length > 5);
});

test('formatTime', () => {
  assert.equal(L.formatTime(60), '1:00');
  assert.equal(L.formatTime(9), '0:09');
  assert.equal(L.formatTime(0), '0:00');
  assert.equal(L.formatTime(-3), '0:00');
});

test('Leitner: correct climbs boxes with growing intervals, wrong resets', () => {
  const now = 1_700_000_000_000;
  let card = L.newCardState('v01', now);
  assert.deepEqual(card, { id: 'v01', box: 1, dueAt: now, reviews: 0, correct: 0 });

  card = L.gradeCard(card, true, now);
  assert.equal(card.box, 2);
  assert.equal(card.dueAt, now + 1 * L.DAY_MS);

  card = L.gradeCard(card, true, now);
  assert.equal(card.box, 3);
  assert.equal(card.dueAt, now + 3 * L.DAY_MS);

  card = L.gradeCard(card, true, now);
  assert.equal(card.box, 4);
  assert.equal(card.dueAt, now + 7 * L.DAY_MS);

  card = L.gradeCard(card, true, now);
  assert.equal(card.box, 5);
  assert.equal(card.dueAt, now + 14 * L.DAY_MS);

  card = L.gradeCard(card, true, now);
  assert.equal(card.box, 5, 'box caps at 5');
  assert.equal(card.reviews, 5);
  assert.equal(card.correct, 5);

  const missed = L.gradeCard(card, false, now);
  assert.equal(missed.box, 1, 'wrong answer returns to box 1');
  assert.equal(missed.dueAt, now, 'due again immediately');
  assert.equal(missed.correct, 5, 'correct count unchanged on a miss');
  assert.equal(card.box, 5, 'gradeCard does not mutate its input');
});

test('dueCards: only due cards, weakest first; boxCounts tallies', () => {
  const now = 1_700_000_000_000;
  const states = [
    { id: 'a', box: 3, dueAt: now - 1000, reviews: 2, correct: 2 },
    { id: 'b', box: 1, dueAt: now - 5000, reviews: 1, correct: 0 },
    { id: 'c', box: 5, dueAt: now + L.DAY_MS, reviews: 4, correct: 4 },
    { id: 'd', box: 1, dueAt: now - 9000, reviews: 3, correct: 1 },
  ];
  assert.deepEqual(L.dueCards(states, now).map((s) => s.id), ['d', 'b', 'a']);
  assert.equal(L.isDue(states[2], now), false);
  assert.deepEqual(L.boxCounts(states), { 1: 2, 2: 0, 3: 1, 4: 0, 5: 1 });
});

test('streaks: consecutive days, today-pending grace, gaps break it', () => {
  const days = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-24'];
  assert.equal(L.computeStreak(days, '2026-12-24'), 1, 'gap on 23rd');
  assert.equal(L.computeStreak(days, '2026-12-22'), 3);
  assert.equal(L.computeStreak(days, '2026-12-23'), 3, 'today not done yet keeps streak');
  assert.equal(L.computeStreak(days, '2026-12-26'), 0, 'two missed days ends it');
  assert.equal(L.computeStreak([], '2026-12-24'), 0);
  // Month and year boundaries.
  assert.equal(
    L.computeStreak(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01'), 3);
  assert.equal(
    L.computeStreak(['2026-02-27', '2026-02-28', '2026-03-01'], '2026-03-01'), 3);
});

test('recordPractice is pure, dedupes days, accumulates sessions/minutes', () => {
  const start = L.emptyProgress();
  const one = L.recordPractice(start, '2026-12-24', 1);
  assert.deepEqual(start, L.emptyProgress(), 'input not mutated');
  const two = L.recordPractice(one, '2026-12-24', 1);
  assert.deepEqual(two.days, ['2026-12-24'], 'same day logged once');
  assert.equal(two.totalSessions, 2);
  assert.equal(two.totalMinutes, 2);
  const three = L.recordPractice(two, '2026-12-23', 5);
  assert.deepEqual(three.days, ['2026-12-23', '2026-12-24'], 'days kept sorted');
  const stats = L.progressStats(three, '2026-12-24');
  assert.deepEqual(stats, {
    streak: 2, practisedToday: true, totalDays: 2, totalSessions: 3, totalMinutes: 7,
  });
});

test('weekly challenge: stable within a week, rotates, ISO week sane', () => {
  // 2026-12-24 is a Thursday; Mon 21st–Sun 27th share one ISO week.
  const mon = L.weeklyChallengeForDate(new Date(2026, 11, 21));
  const sun = L.weeklyChallengeForDate(new Date(2026, 11, 27));
  assert.equal(mon.id, sun.id);
  const nextWeek = L.weeklyChallengeForDate(new Date(2026, 11, 28));
  assert.notEqual(nextWeek.id, mon.id);
  assert.equal(L.isoWeek(new Date(2026, 0, 1)), 1, '2026-01-01 is in ISO week 1');
  assert.ok(L.WEEKLY_CHALLENGES.length >= 6);
  for (const w of L.WEEKLY_CHALLENGES) assert.ok(w.title && w.text);
});

test('toDateString pads month and day', () => {
  assert.equal(L.toDateString(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(L.toDateString(new Date(2026, 11, 24)), '2026-12-24');
});
