/**
 * English Speaking Practice Coach — pure logic + content.
 * No DOM, no network, no keys. Works in the browser (window.CoachLogic)
 * and in Node (module.exports) so the same code is unit-tested.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CoachLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LEVELS = ['beginner', 'intermediate', 'advanced'];

  // 36 prompts — 12 per level. `starter` is a sentence opener for shy speakers.
  const PROMPTS = [
    // Beginner
    { id: 'b01', level: 'beginner', topic: 'My day', text: 'Talk about your day today. What did you do in the morning, afternoon, and evening?', starter: 'Today was a good day because…' },
    { id: 'b02', level: 'beginner', topic: 'My family', text: 'Introduce your family. Who do you live with, and what do you enjoy doing together?', starter: 'There are … people in my family.' },
    { id: 'b03', level: 'beginner', topic: 'Favourite food', text: 'What is your favourite food? Describe its taste and when you like to eat it.', starter: 'My favourite food is … because…' },
    { id: 'b04', level: 'beginner', topic: 'My city', text: 'Describe your city or village. What places do you like there?', starter: 'I live in …, and I like it because…' },
    { id: 'b05', level: 'beginner', topic: 'Weekend plans', text: 'What are your plans for this weekend? Who will you spend time with?', starter: 'This weekend, I am going to…' },
    { id: 'b06', level: 'beginner', topic: 'A hobby', text: 'Talk about a hobby you enjoy. When did you start, and why do you like it?', starter: 'One hobby I enjoy is…' },
    { id: 'b07', level: 'beginner', topic: 'My best friend', text: 'Describe your best friend. How did you meet, and what do you do together?', starter: 'My best friend is … . We met when…' },
    { id: 'b08', level: 'beginner', topic: 'Weather', text: 'What is the weather like today? What weather do you like most, and why?', starter: 'Today the weather is…' },
    { id: 'b09', level: 'beginner', topic: 'My studies or work', text: 'What do you study or do for work? What is one thing you like about it?', starter: 'I study / work as … . I like it because…' },
    { id: 'b10', level: 'beginner', topic: 'A happy memory', text: 'Tell a happy memory from your childhood or last year.', starter: 'One happy memory I have is…' },
    { id: 'b11', level: 'beginner', topic: 'Morning routine', text: 'Describe your morning routine, step by step.', starter: 'First, I wake up at… Then I…' },
    { id: 'b12', level: 'beginner', topic: 'A place to visit', text: 'Which place in Pakistan would you like to visit? Why?', starter: 'I would like to visit … because…' },
    // Intermediate
    { id: 'i01', level: 'intermediate', topic: 'Social media', text: 'Do you think social media helps or harms friendships? Give reasons and an example.', starter: 'In my opinion, social media…' },
    { id: 'i02', level: 'intermediate', topic: 'Learning English', text: 'What is the hardest part of learning English for you, and how do you practise?', starter: 'For me, the hardest part is…' },
    { id: 'i03', level: 'intermediate', topic: 'City vs village', text: 'Would you prefer to live in a big city or a small village? Explain your choice.', starter: 'I would prefer … because…' },
    { id: 'i04', level: 'intermediate', topic: 'A skill to learn', text: 'If you could learn any skill in one month, what would it be and how would you use it?', starter: 'If I could learn one skill, I would choose…' },
    { id: 'i05', level: 'intermediate', topic: 'Healthy habits', text: 'What small daily habits keep a person healthy in body and mind?', starter: 'I believe small habits matter because…' },
    { id: 'i06', level: 'intermediate', topic: 'Online vs classroom', text: 'Compare learning online with learning in a classroom. Which suits you better?', starter: 'Both have advantages, but…' },
    { id: 'i07', level: 'intermediate', topic: 'A difficult decision', text: 'Describe a difficult decision you made. What happened in the end?', starter: 'A difficult decision I once made was…' },
    { id: 'i08', level: 'intermediate', topic: 'Money and happiness', text: 'Can money buy happiness? Share your view with an example from real life.', starter: 'Money can buy comfort, but…' },
    { id: 'i09', level: 'intermediate', topic: 'Public transport', text: 'How could public transport in your city be improved?', starter: 'One improvement I would suggest is…' },
    { id: 'i10', level: 'intermediate', topic: 'A person you admire', text: 'Talk about a person you admire. What qualities do you want to copy?', starter: 'A person I really admire is…' },
    { id: 'i11', level: 'intermediate', topic: 'Work from home', text: 'What are the benefits and problems of working from home?', starter: 'Working from home has both benefits and problems. For example…' },
    { id: 'i12', level: 'intermediate', topic: 'Saving for the future', text: 'Why is saving money difficult for young people, and what helps?', starter: 'Saving is difficult because…' },
    // Advanced
    { id: 'a01', level: 'advanced', topic: 'AI and jobs', text: 'How will artificial intelligence change jobs in Pakistan over the next ten years?', starter: 'Over the next decade, I expect…' },
    { id: 'a02', level: 'advanced', topic: 'Education reform', text: 'If you could change one thing in the education system, what would it be and why?', starter: 'The single change I would prioritise is…' },
    { id: 'a03', level: 'advanced', topic: 'Climate and cities', text: 'What should fast-growing cities do about heat, smog, and water shortages?', starter: 'Cities face three connected pressures…' },
    { id: 'a04', level: 'advanced', topic: 'Success', text: 'How do you define success, and has your definition changed over time?', starter: 'I used to define success as…, but now…' },
    { id: 'a05', level: 'advanced', topic: 'Free speech online', text: 'Where should the limits of free speech on social media be drawn?', starter: 'This is a balance between…' },
    { id: 'a06', level: 'advanced', topic: 'Brain drain', text: 'Why do many talented young people leave their home country, and what could persuade them to stay?', starter: 'People rarely leave for one reason alone…' },
    { id: 'a07', level: 'advanced', topic: 'Leadership', text: 'What makes a good leader in a student society or a small team?', starter: 'A good leader, in my view, does three things…' },
    { id: 'a08', level: 'advanced', topic: 'Technology and attention', text: 'Are phones making us less able to concentrate? Argue your case.', starter: 'The evidence from my own life suggests…' },
    { id: 'a09', level: 'advanced', topic: 'Tradition and change', text: 'Which traditions should a society protect, and which should it let go?', starter: 'Not every old practice deserves protection, because…' },
    { id: 'a10', level: 'advanced', topic: 'Failure', text: 'Describe a failure that taught you something valuable. What would you do differently?', starter: 'At the time it felt like…, but it taught me…' },
    { id: 'a11', level: 'advanced', topic: 'Remote work economy', text: 'Can remote work give young people in smaller cities the same chances as those in big cities?', starter: 'Remote work levels some playing fields, but not others…' },
    { id: 'a12', level: 'advanced', topic: 'The purpose of university', text: 'Is university mainly for getting a job, or for something more? Defend your answer.', starter: 'A degree is a means, but…' },
  ];

  // Vocabulary flashcards. Urdu meaning + an example you can say out loud.
  const VOCAB = [
    { id: 'v01', word: 'confident', urdu: 'پُراعتماد', meaning: 'feeling sure about yourself', example: 'I feel more confident when I practise every day.' },
    { id: 'v02', word: 'gradually', urdu: 'آہستہ آہستہ', meaning: 'slowly, step by step', example: 'My speaking is improving gradually.' },
    { id: 'v03', word: 'opportunity', urdu: 'موقع', meaning: 'a chance to do something', example: 'This society is a great opportunity to speak.' },
    { id: 'v04', word: 'in my opinion', urdu: 'میری رائے میں', meaning: 'used to share your view politely', example: 'In my opinion, practice matters more than perfection.' },
    { id: 'v05', word: 'for example', urdu: 'مثال کے طور پر', meaning: 'used to give a specific case', example: 'For example, yesterday I spoke for one full minute.' },
    { id: 'v06', word: 'however', urdu: 'تاہم / لیکن', meaning: 'but; used to contrast ideas', example: 'Speaking is hard; however, it gets easier.' },
    { id: 'v07', word: 'improve', urdu: 'بہتر بنانا', meaning: 'to become better', example: 'I want to improve my pronunciation.' },
    { id: 'v08', word: 'hesitate', urdu: 'ہچکچانا', meaning: 'to pause because you feel unsure', example: 'Do not hesitate to ask a question.' },
    { id: 'v09', word: 'encourage', urdu: 'حوصلہ افزائی کرنا', meaning: 'to give someone support and hope', example: 'We encourage each other in our group.' },
    { id: 'v10', word: 'achievement', urdu: 'کامیابی / کارنامہ', meaning: 'something good you succeed in doing', example: 'Speaking for a minute is a real achievement.' },
    { id: 'v11', word: 'discuss', urdu: 'بحث کرنا / گفتگو کرنا', meaning: 'to talk about a topic together', example: 'Today we will discuss our hobbies.' },
    { id: 'v12', word: 'particularly', urdu: 'خاص طور پر', meaning: 'especially', example: 'I particularly enjoy speaking with friends.' },
    { id: 'v13', word: 'suitable', urdu: 'مناسب', meaning: 'right for a purpose or person', example: 'This topic is suitable for beginners.' },
    { id: 'v14', word: 'experience', urdu: 'تجربہ', meaning: 'knowledge gained by doing something', example: 'Every conversation gives me experience.' },
    { id: 'v15', word: 'responsibility', urdu: 'ذمہ داری', meaning: 'a duty you must take care of', example: 'It is my responsibility to practise daily.' },
    { id: 'v16', word: 'although', urdu: 'اگرچہ', meaning: 'despite the fact that', example: 'Although I feel shy, I still try to speak.' },
    { id: 'v17', word: 'in addition', urdu: 'اس کے علاوہ', meaning: 'also; used to add a point', example: 'In addition, I read English for ten minutes.' },
    { id: 'v18', word: 'finally', urdu: 'آخر میں', meaning: 'at the end; lastly', example: 'Finally, I would like to thank everyone.' },
    { id: 'v19', word: 'suggest', urdu: 'تجویز دینا', meaning: 'to offer an idea', example: 'I suggest we meet every Sunday.' },
    { id: 'v20', word: 'grateful', urdu: 'شکر گزار', meaning: 'thankful', example: 'I am grateful for this chance to speak.' },
  ];

  // Phrase bank: confidence / small talk / interviews, each with Urdu help.
  const PHRASES = [
    { id: 'p01', category: 'confidence', english: 'Let me think for a moment.', urdu: 'مجھے ایک لمحہ سوچنے دیں۔', note: 'Buys you time without silence or panic.' },
    { id: 'p02', category: 'confidence', english: 'What I mean is…', urdu: 'میرا مطلب ہے کہ…', note: 'Use it to restart a sentence calmly.' },
    { id: 'p03', category: 'confidence', english: 'Could you say that again, please?', urdu: 'براہ کرم دوبارہ کہیں گے؟', note: 'Asking again is polite, not weak.' },
    { id: 'p04', category: 'confidence', english: 'I am still learning, but I will try.', urdu: 'میں ابھی سیکھ رہا/رہی ہوں، لیکن کوشش کروں گا/گی۔', note: 'Honest and brave — people respect it.' },
    { id: 'p05', category: 'confidence', english: 'In my opinion, …', urdu: 'میری رائے میں…', note: 'Start any answer with structure.' },
    { id: 'p06', category: 'confidence', english: 'That is a good question.', urdu: 'یہ اچھا سوال ہے۔', note: 'A friendly pause before you answer.' },
    { id: 'p07', category: 'small-talk', english: 'How is your day going?', urdu: 'آپ کا دن کیسا جا رہا ہے؟', note: 'Warmer than just “How are you?”' },
    { id: 'p08', category: 'small-talk', english: 'It is nice to meet you. Where are you from?', urdu: 'آپ سے مل کر خوشی ہوئی۔ آپ کہاں سے ہیں؟', note: 'A safe opener with new people.' },
    { id: 'p09', category: 'small-talk', english: 'What do you like to do in your free time?', urdu: 'آپ فارغ وقت میں کیا کرنا پسند کرتے ہیں؟', note: 'Almost everyone can answer this.' },
    { id: 'p10', category: 'small-talk', english: 'The weather is lovely today, is it not?', urdu: 'آج موسم بہت اچھا ہے، ہے نا؟', note: 'Classic small talk, anywhere.' },
    { id: 'p11', category: 'small-talk', english: 'I really enjoyed talking with you.', urdu: 'آپ سے بات کر کے بہت اچھا لگا۔', note: 'End a chat warmly.' },
    { id: 'p12', category: 'small-talk', english: 'See you next week, In Sha Allah.', urdu: 'اگلے ہفتے ملتے ہیں، ان شاء اللہ۔', note: 'Friendly closing for a regular group.' },
    { id: 'p13', category: 'interviews', english: 'Thank you for giving me this opportunity.', urdu: 'مجھے یہ موقع دینے کا شکریہ۔', note: 'A strong, polite opening.' },
    { id: 'p14', category: 'interviews', english: 'I am a quick learner and I work well in a team.', urdu: 'میں جلدی سیکھتا/سیکھتی ہوں اور ٹیم میں اچھا کام کرتا/کرتی ہوں۔', note: 'Two strengths in one sentence.' },
    { id: 'p15', category: 'interviews', english: 'In my previous role, I learned to…', urdu: 'اپنے پچھلے کام میں، میں نے سیکھا کہ…', note: 'Follow with one concrete example.' },
    { id: 'p16', category: 'interviews', english: 'I am available in the evening and at night.', urdu: 'میں شام اور رات کو دستیاب ہوں۔', note: 'State your availability clearly.' },
    { id: 'p17', category: 'interviews', english: 'Could you please tell me more about the role?', urdu: 'براہ کرم اس کام کے بارے میں مزید بتائیں گے؟', note: 'Asking shows genuine interest.' },
    { id: 'p18', category: 'interviews', english: 'I look forward to hearing from you.', urdu: 'آپ کے جواب کا منتظر رہوں گا/گی۔', note: 'A professional closing line.' },
  ];

  const WEEKLY_CHALLENGES = [
    { id: 'w1', title: 'One-Minute Week', text: 'Speak for 60 seconds every day this week. Same time, same place — make it a habit.' },
    { id: 'w2', title: 'New Person Week', text: 'Start a short English conversation with one new person. Even two minutes counts.' },
    { id: 'w3', title: 'Phrase Week', text: 'Use one new phrase from the phrase bank every day, in a real conversation.' },
    { id: 'w4', title: 'Story Week', text: 'Tell one short story from your life each day: beginning, middle, end.' },
    { id: 'w5', title: 'Question Week', text: 'Ask at least three questions in English every day. Questions keep conversations alive.' },
    { id: 'w6', title: 'Record & Listen Week', text: 'Record your 60 seconds on your phone twice this week and listen kindly — note one thing that improved.' },
    { id: 'w7', title: 'Teach-Back Week', text: 'Teach a friend or family member five English words this week. Teaching builds confidence.' },
    { id: 'w8', title: 'No-Translation Week', text: 'For your daily minute, think in English only. If a word is missing, describe it instead of stopping.' },
  ];

  // 60-second structure: opinion → reason → example → wrap-up.
  const TIMER_PHASES = [
    { key: 'opinion', label: 'Opinion', from: 0, to: 15, hint: 'Say your opinion clearly: “In my opinion…”' },
    { key: 'reason', label: 'Reason', from: 15, to: 40, hint: 'Give your reasons: “This is because…”' },
    { key: 'example', label: 'Example', from: 40, to: 55, hint: 'Give a real example: “For example…”' },
    { key: 'wrap', label: 'Wrap up', from: 55, to: 60, hint: 'Finish strong: “So, that is why I think…”' },
  ];

  // Leitner boxes 1–5: days until the card is due again after a correct answer.
  const LEITNER_INTERVALS_DAYS = [0, 1, 3, 7, 14]; // index = box - 1

  const DAY_MS = 24 * 60 * 60 * 1000;

  function getPromptsByLevel(level) {
    if (!LEVELS.includes(level)) return [];
    return PROMPTS.filter((p) => p.level === level);
  }

  /** Deterministic day number (UTC) so everyone sees the same daily prompt. */
  function dayNumber(date) {
    const d = date instanceof Date ? date : new Date(date);
    return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY_MS);
  }

  function promptForDate(date, level) {
    const list = getPromptsByLevel(level);
    if (!list.length) return null;
    const n = ((dayNumber(date) % list.length) + list.length) % list.length;
    return list[n];
  }

  function pickPrompt(level, excludeId, rng) {
    const list = getPromptsByLevel(level).filter((p) => p.id !== excludeId);
    if (!list.length) return getPromptsByLevel(level)[0] || null;
    const r = typeof rng === 'function' ? rng() : Math.random();
    return list[Math.min(list.length - 1, Math.floor(r * list.length))];
  }

  function phaseForSecond(elapsedSeconds) {
    const s = Math.max(0, Math.min(60, elapsedSeconds));
    if (s >= 60) return TIMER_PHASES[TIMER_PHASES.length - 1];
    return TIMER_PHASES.find((p) => s >= p.from && s < p.to) || TIMER_PHASES[0];
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  // ---- Leitner flashcards -------------------------------------------------
  function newCardState(id, now) {
    return { id, box: 1, dueAt: now, reviews: 0, correct: 0 };
  }

  /**
   * Grade a card. Correct → move up one box (max 5), due after that box's
   * interval. Wrong → back to box 1, due immediately (same session).
   * Returns a new state object; the input is not mutated.
   */
  function gradeCard(state, wasCorrect, now) {
    const box = wasCorrect ? Math.min(5, state.box + 1) : 1;
    const intervalDays = wasCorrect ? LEITNER_INTERVALS_DAYS[box - 1] : 0;
    return {
      id: state.id,
      box,
      dueAt: now + intervalDays * DAY_MS,
      reviews: state.reviews + 1,
      correct: state.correct + (wasCorrect ? 1 : 0),
    };
  }

  function isDue(state, now) {
    return state.dueAt <= now;
  }

  /** Due cards, weakest (lowest box, earliest due) first. */
  function dueCards(states, now) {
    return states
      .filter((s) => isDue(s, now))
      .sort((a, b) => a.box - b.box || a.dueAt - b.dueAt);
  }

  function boxCounts(states) {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    states.forEach((s) => { if (counts[s.box] !== undefined) counts[s.box] += 1; });
    return counts;
  }

  // ---- Streaks & progress ---------------------------------------------------
  function toDateString(date) {
    const d = date instanceof Date ? date : new Date(date);
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseDateString(str) {
    const [y, m, d] = String(str).split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  /**
   * Current streak: consecutive practised days ending today, or ending
   * yesterday (today not done yet does not break the streak).
   */
  function computeStreak(dateStrings, todayStr) {
    const days = new Set(dateStrings);
    let cursor = parseDateString(todayStr);
    if (!days.has(todayStr)) {
      cursor -= DAY_MS;
      if (!days.has(utcDateString(cursor))) return 0;
    }
    let streak = 0;
    while (days.has(utcDateString(cursor))) {
      streak += 1;
      cursor -= DAY_MS;
    }
    return streak;
  }

  function utcDateString(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  function emptyProgress() {
    return { days: [], totalSessions: 0, totalMinutes: 0, cards: {} };
  }

  /** Record one practice session. Pure: returns a new progress object. */
  function recordPractice(progress, dateStr, minutes) {
    const mins = Math.max(0, Number(minutes) || 0);
    const days = progress.days.includes(dateStr)
      ? progress.days.slice()
      : progress.days.concat(dateStr).sort();
    return {
      days,
      totalSessions: progress.totalSessions + 1,
      totalMinutes: progress.totalMinutes + mins,
      cards: progress.cards || {},
    };
  }

  function progressStats(progress, todayStr) {
    return {
      streak: computeStreak(progress.days, todayStr),
      practisedToday: progress.days.includes(todayStr),
      totalDays: progress.days.length,
      totalSessions: progress.totalSessions,
      totalMinutes: progress.totalMinutes,
    };
  }

  // ---- Weekly challenge -------------------------------------------------------
  /** ISO-8601 week number (1–53). */
  function isoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = (d.getUTCDay() + 6) % 7; // Mon=0 … Sun=6
    d.setUTCDate(d.getUTCDate() - dayNum + 3); // Thursday of this week
    const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
    const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
    firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
    return 1 + Math.round((d - firstThursday) / (7 * DAY_MS));
  }

  function weeklyChallengeForDate(date) {
    const week = isoWeek(date);
    return WEEKLY_CHALLENGES[(week - 1) % WEEKLY_CHALLENGES.length];
  }

  function phrasesByCategory(category) {
    if (category === 'all') return PHRASES.slice();
    return PHRASES.filter((p) => p.category === category);
  }

  return {
    LEVELS, PROMPTS, VOCAB, PHRASES, WEEKLY_CHALLENGES, TIMER_PHASES,
    LEITNER_INTERVALS_DAYS, DAY_MS,
    getPromptsByLevel, dayNumber, promptForDate, pickPrompt,
    phaseForSecond, formatTime,
    newCardState, gradeCard, isDue, dueCards, boxCounts,
    toDateString, computeStreak, emptyProgress, recordPractice, progressStats,
    isoWeek, weeklyChallengeForDate, phrasesByCategory,
  };
});
