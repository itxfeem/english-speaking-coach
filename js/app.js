/* English Speaking Practice Coach — UI layer. All rules live in logic.js. */
(function () {
  'use strict';
  const L = window.CoachLogic;
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'english-speaking-coach:v1';
  const LEVEL_KEY = 'english-speaking-coach:level';

  // ---- persistence (localStorage only; nothing leaves the browser) ----
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return L.emptyProgress();
      const parsed = JSON.parse(raw);
      return Object.assign(L.emptyProgress(), parsed);
    } catch (e) {
      return L.emptyProgress();
    }
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* private mode */ }
  }

  let progress = loadProgress();
  let level = 'beginner';
  try {
    const saved = localStorage.getItem(LEVEL_KEY);
    if (L.LEVELS.includes(saved)) level = saved;
  } catch (e) { /* ignore */ }

  const todayStr = () => L.toDateString(new Date());
  let currentPrompt = L.promptForDate(new Date(), level);

  // ---- stats header ----
  function renderStats() {
    const s = L.progressStats(progress, todayStr());
    $('stats').innerHTML = [
      '🔥 ' + s.streak + '-day streak',
      s.practisedToday ? '✅ Practised today' : '⏳ Not yet today — one minute!',
      '🗣️ ' + s.totalSessions + ' sessions',
      '📅 ' + s.totalDays + ' active days',
    ].map((t) => '<span class="stat">' + t + '</span>').join('');
    $('log-hint').textContent = s.practisedToday
      ? 'Already logged today — extra practice still counts toward your sessions. 💪'
      : 'Logging keeps your streak alive. Progress is saved only in this browser.';
  }

  // ---- prompt ----
  function renderPrompt() {
    $('prompt-topic').textContent = currentPrompt.topic + ' · ' + currentPrompt.level;
    $('prompt-text').textContent = currentPrompt.text;
    $('prompt-starter').textContent = '“' + currentPrompt.starter + '”';
    document.querySelectorAll('.level-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.level === level));
    });
  }
  document.querySelectorAll('.level-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      level = btn.dataset.level;
      try { localStorage.setItem(LEVEL_KEY, level); } catch (e) { /* ignore */ }
      currentPrompt = L.promptForDate(new Date(), level);
      renderPrompt();
    });
  });
  $('new-prompt').addEventListener('click', () => {
    currentPrompt = L.pickPrompt(level, currentPrompt.id);
    renderPrompt();
    resetTimer();
  });

  // ---- 60-second timer ----
  const DURATION = 60;
  let elapsed = 0;
  let timerId = null;

  function renderPhases() {
    const active = L.phaseForSecond(elapsed);
    $('phases').innerHTML = L.TIMER_PHASES.map((p) => {
      const cls = elapsed >= p.to ? 'done' : (p.key === active.key && elapsed > 0 ? 'active' : '');
      return '<span class="phase-chip ' + cls + '">' + p.label + ' ' + p.from + '–' + p.to + 's</span>';
    }).join('');
    if (elapsed > 0 && elapsed < DURATION) {
      $('phase-label').textContent = active.label;
      $('phase-hint').textContent = active.hint;
    }
  }
  function renderTimer() {
    const remaining = DURATION - elapsed;
    $('timer-time').textContent = L.formatTime(remaining);
    $('timer-ring').style.setProperty('--pct', String((remaining / DURATION) * 100));
    renderPhases();
  }
  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
    $('timer-toggle').textContent = elapsed > 0 && elapsed < DURATION ? '▶ Keep going' : '▶ Start speaking';
  }
  function resetTimer() {
    stopTimer();
    elapsed = 0;
    $('timer-done').hidden = true;
    $('phase-label').textContent = 'Opinion · Reason · Example';
    $('phase-hint').textContent = 'Press start, then speak out loud. Mistakes are welcome here.';
    renderTimer();
  }
  $('timer-toggle').addEventListener('click', () => {
    if (timerId) { stopTimer(); return; }
    if (elapsed >= DURATION) resetTimer();
    $('timer-toggle').textContent = '⏸ Pause';
    timerId = setInterval(() => {
      elapsed += 1;
      renderTimer();
      if (elapsed >= DURATION) {
        stopTimer();
        $('timer-done').hidden = false;
        $('phase-label').textContent = 'Done! 🎉';
        $('phase-hint').textContent = 'A full minute of English. Be proud — then log it.';
      }
    }, 1000);
  });
  $('timer-reset').addEventListener('click', resetTimer);

  $('log-practice').addEventListener('click', () => {
    progress = L.recordPractice(progress, todayStr(), 1);
    saveProgress();
    renderStats();
    $('log-practice').textContent = '✓ Logged — well done!';
    setTimeout(() => { $('log-practice').textContent = '✓ I practised today'; }, 2500);
  });

  // ---- weekly challenge ----
  const challenge = L.weeklyChallengeForDate(new Date());
  $('challenge-title').textContent = challenge.title;
  $('challenge-text').textContent = challenge.text;

  // ---- flashcards (Leitner) ----
  function cardState(id) {
    if (!progress.cards[id]) progress.cards[id] = L.newCardState(id, Date.now());
    return progress.cards[id];
  }
  L.VOCAB.forEach((v) => cardState(v.id));

  let currentCard = null;
  let flipped = false;

  function nextCard() {
    const states = L.VOCAB.map((v) => progress.cards[v.id]);
    const due = L.dueCards(states, Date.now());
    const pool = due.length ? due : states.slice().sort((a, b) => a.dueAt - b.dueAt);
    // Avoid immediately repeating the same card when others are waiting.
    const pick = pool.find((s) => !currentCard || s.id !== currentCard.id) || pool[0];
    currentCard = L.VOCAB.find((v) => v.id === pick.id);
    flipped = false;
    renderCard(due.length);
  }
  function renderCard(dueCount) {
    const state = progress.cards[currentCard.id];
    $('due-badge').textContent = dueCount > 0
      ? dueCount + ' card' + (dueCount === 1 ? '' : 's') + ' due now'
      : 'All caught up 🎉 (reviewing ahead)';
    $('flash-front').innerHTML = '';
    $('flash-front').appendChild(document.createTextNode(currentCard.word));
    const small = document.createElement('small');
    small.textContent = 'tap to see meaning · اردو معنی دیکھنے کے لیے دبائیں';
    $('flash-front').appendChild(small);
    $('flash-back').innerHTML =
      '<span class="urdu" lang="ur" dir="rtl"></span><br><span class="meaning"></span>' +
      '<br><span class="example"></span>';
    $('flash-back').querySelector('.urdu').textContent = currentCard.urdu;
    $('flash-back').querySelector('.meaning').textContent = currentCard.meaning;
    $('flash-back').querySelector('.example').textContent = '“' + currentCard.example + '”';
    $('flash-front').hidden = flipped;
    $('flash-back').hidden = !flipped;
    const counts = L.boxCounts(L.VOCAB.map((v) => progress.cards[v.id]));
    $('box-line').textContent =
      'This word is in Box ' + state.box + ' of 5 · Boxes: ' +
      [1, 2, 3, 4, 5].map((b) => 'Box ' + b + ': ' + counts[b]).join(' · ');
  }
  $('flashcard').addEventListener('click', () => {
    flipped = !flipped;
    const due = L.dueCards(L.VOCAB.map((v) => progress.cards[v.id]), Date.now()).length;
    renderCard(due);
  });
  function grade(wasCorrect) {
    progress.cards[currentCard.id] =
      L.gradeCard(progress.cards[currentCard.id], wasCorrect, Date.now());
    saveProgress();
    nextCard();
  }
  $('grade-right').addEventListener('click', () => grade(true));
  $('grade-wrong').addEventListener('click', () => grade(false));

  // ---- phrase bank ----
  let phraseCategory = 'all';
  function renderPhrases() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.category === phraseCategory));
    });
    $('phrase-list').innerHTML = '';
    L.phrasesByCategory(phraseCategory).forEach((p) => {
      const li = document.createElement('li');
      const en = document.createElement('span');
      en.className = 'phrase-en';
      en.textContent = p.english;
      const ur = document.createElement('span');
      ur.className = 'phrase-urdu';
      ur.lang = 'ur';
      ur.dir = 'rtl';
      ur.textContent = ' — ' + p.urdu;
      const note = document.createElement('div');
      note.className = 'phrase-note';
      note.textContent = p.note;
      li.append(en, ur, note);
      $('phrase-list').appendChild(li);
    });
  }
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      phraseCategory = btn.dataset.category;
      renderPhrases();
    });
  });

  // ---- printable sheet ----
  function buildPrintSheet() {
    const phrases = L.PHRASES.slice(0, 5);
    const words = L.VOCAB.slice(0, 5);
    const esc = (s) => s.replace(/[&<>"]/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    $('print-area').innerHTML =
      '<h1>🗣️ English Speaking Practice Sheet</h1>' +
      '<p>Date: ' + esc(todayStr()) + ' · Level: ' + esc(level) + '</p>' +
      '<h2>🎯 Speak for 60 seconds</h2>' +
      '<p><strong>' + esc(currentPrompt.topic) + ':</strong> ' + esc(currentPrompt.text) + '</p>' +
      '<p>Structure: <strong>Opinion</strong> (0–15s) → <strong>Reason</strong> (15–40s) → ' +
      '<strong>Example</strong> (40–55s) → <strong>Wrap up</strong> (55–60s)</p>' +
      '<p>Starter: <em>' + esc(currentPrompt.starter) + '</em></p>' +
      '<h2>🌟 Weekly challenge: ' + esc(challenge.title) + '</h2>' +
      '<p>' + esc(challenge.text) + '</p>' +
      '<h2>💬 Phrases to try today</h2><ul>' +
      phrases.map((p) => '<li>' + esc(p.english) + ' — <span lang="ur" dir="rtl">' + esc(p.urdu) + '</span></li>').join('') +
      '</ul>' +
      '<h2>🃏 Words to use</h2><ul>' +
      words.map((v) => '<li><strong>' + esc(v.word) + '</strong> (<span lang="ur" dir="rtl">' + esc(v.urdu) + '</span>) — ' + esc(v.example) + '</li>').join('') +
      '</ul>' +
      '<h2>✍️ My notes / میرے نوٹس</h2><div class="lines"><div></div><div></div><div></div><div></div></div>' +
      '<p>One brave minute a day. Mistakes mean you are learning. 💪</p>';
  }
  $('print-sheet').addEventListener('click', () => {
    buildPrintSheet();
    window.print();
  });

  // ---- init ----
  renderStats();
  renderPrompt();
  renderTimer();
  nextCard();
  renderPhrases();
})();
