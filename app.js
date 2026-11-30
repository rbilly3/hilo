(function () {
  'use strict';

  const P = window.HiloPuzzle;
  const S = window.HiloSound;
  const I = window.HiloIcons;
  const CFG = P.CONFIG;
  const TOTAL = CFG.total;
  const $ = (id) => document.getElementById(id);

  // ---------- dev mode ----------
  // Visit ?dev=1 once to turn it on for this browser, ?dev=0 to turn it off. Players never see it.
  // Dev games use random puzzle numbers and separate storage, so real progress, stats and streaks are untouched.
  const params = new URLSearchParams(location.search);
  try {
    if (params.get('dev') === '1') localStorage.setItem('hilo:devmode', '1');
    if (params.get('dev') === '0') localStorage.removeItem('hilo:devmode');
  } catch (e) {}
  let DEV = false;
  try { DEV = localStorage.getItem('hilo:devmode') === '1'; } catch (e) {}
  const devPuzzle = DEV ? parseInt(params.get('p'), 10) || null : null;
  const PREFIX = devPuzzle ? 'hilo:dev:' : 'hilo:';

  // ---------- storage (all wrapped: private mode can throw) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} },
  };

  // ---------- today's puzzle ----------
  const today = devPuzzle || P.puzzleNumber();
  const puzzle = P.buildPuzzle(today, window.HILO_CATEGORIES);
  let state = store.get('state', null);
  // A data restructure (dataVersion) restarts the day so saved answers always match the puzzle shown.
  if (!state || state.puzzle !== today || (state.v || 1) !== CFG.dataVersion) state = { puzzle: today, v: CFG.dataVersion, answers: [], current: null, done: false };
  const save = () => store.set('state', state);

  const challenge = parseChallenge();

  // ---------- derived numbers ----------
  const scoreOf = (ans) => ans.filter((a) => a.ok).length;
  const timeOf = (ans) => ans.reduce((s, a) => s + a.ms, 0);
  function runOf(ans) { let r = 0; for (let i = ans.length - 1; i >= 0 && ans[i].ok; i--) r++; return r; }
  function bestRunOf(ans) { let b = 0, r = 0; ans.forEach((a) => { r = a.ok ? r + 1 : 0; b = Math.max(b, r); }); return b; }
  const secs = (ms) => (ms / 1000).toFixed(1);

  // ---------- challenge links ----------
  function encodeChallenge() {
    let bits = 0;
    state.answers.forEach((a, i) => { if (a.ok) bits |= 1 << i; });
    return `${today}.${bits.toString(36)}.${Math.round(timeOf(state.answers) / 100)}`;
  }
  function parseChallenge() {
    const raw = new URLSearchParams(location.search).get('vs');
    if (!raw) return null;
    const [n, b, t] = raw.split('.');
    const num = parseInt(n, 10), bits = parseInt(b, 36), ds = parseInt(t, 10);
    if (!num || isNaN(bits) || isNaN(ds)) return null;
    const res = Array.from({ length: TOTAL }, (_, i) => !!((bits >> i) & 1));
    return { n: num, res, score: res.filter(Boolean).length, ms: ds * 100 };
  }
  const baseUrl = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : null);

  // ---------- screens ----------
  function show(id) {
    ['screenStart', 'screenGame', 'screenResults'].forEach((s) => { $(s).hidden = s !== id; });
    // Mid-game, the help button becomes the exit button (exiting forfeits, so it can't pause or restart).
    $('btnExit').hidden = id !== 'screenGame';
    $('btnHelp').hidden = id === 'screenGame';
  }
  const setTheme = (color) => document.documentElement.style.setProperty('--c', color);

  function renderStart() {
    show('screenStart');
    setTheme('#7c5cff');
    $('btnPlay').textContent = state.answers.length ? `Continue #${today}` : `Play #${today}`;
    const banner = $('challengeBanner');
    if (challenge) {
      banner.hidden = false;
      banner.innerHTML = challenge.n === today
        ? `${I.ui('target')} A friend scored <b>${challenge.score}/${TOTAL}</b> in ${secs(challenge.ms)}s. Can you beat it?`
        : `That challenge was for puzzle #${challenge.n}. Today's puzzle is #${today}.`;
    }
    const st = statsData();
    $('startNote').innerHTML = st.streak > 0 ? `${I.ui('flame')} ${st.streak}-day streak. Keep it going.` : 'New puzzle every day at midnight.';
  }

  // ---------- game ----------
  let locked = true;
  let deadline = 0;
  let raf = 0;
  let lastTickSec = null;

  function buildProgress() {
    const wrap = $('progress');
    wrap.innerHTML = '';
    puzzle.legs.forEach((leg, li) => {
      const g = document.createElement('div');
      g.className = 'leg';
      g.title = leg.cat.name;
      for (let s = 0; s < CFG.steps; s++) {
        const d = document.createElement('i');
        d.className = 'dot';
        d.dataset.i = li * CFG.steps + s;
        g.appendChild(d);
      }
      wrap.appendChild(g);
    });
    updateProgress();
  }

  function updateProgress() {
    const cur = state.answers.length;
    document.querySelectorAll('.dot').forEach((d) => {
      const i = +d.dataset.i;
      d.className = 'dot' + (i < cur ? (state.answers[i].ok ? ' ok' : ' bad') : i === cur && !state.done ? ' cur' : '');
    });
    $('scoreLabel').textContent = `${scoreOf(state.answers)}/${TOTAL}`;
    const run = runOf(state.answers);
    const combo = $('combo');
    combo.innerHTML = run >= 2 ? `${I.ui('flame')}${run}` : '';
    combo.classList.toggle('hot', run >= 5);
  }

  function startGame() {
    S.unlock();
    S.tap();
    show('screenGame');
    buildProgress();
    nextRound();
  }

  function nextRound() {
    if (state.done) return;
    const i = state.answers.length;
    if (i >= TOTAL) return finish();
    const r = puzzle.rounds[i];
    renderRound(r);
    // Reloading mid-guess does not reset the clock.
    if (state.current && state.current.idx === i) {
      deadline = state.current.deadline;
      if (Date.now() >= deadline) { locked = false; resolve(null, true); return; }
      runTimer();
    } else if (r.step === 0) {
      showLeg(r, () => beginRound(i));
    } else {
      beginRound(i);
    }
  }

  function renderRound(r) {
    setTheme(r.cat.color);
    $('catChip').innerHTML = `${I.category(r.cat.icon)}<span>${r.cat.name}</span>`;
    $('aArt').innerHTML = I.emblem(r.a, r.cat);
    $('aName').textContent = r.a.label;
    $('aValue').textContent = P.formatValue(r.cat, r.a.v);
    $('aSub').textContent = P.formatSub(r.cat, r.a.v);
    $('bArt').innerHTML = I.emblem(r.b, r.cat);
    $('bName').textContent = r.b.label;
    $('bPrompt').textContent = `${r.cat.prompt.replace('?', '')} than ${r.a.label}?`;
    $('hiLabel').textContent = r.cat.hi;
    $('loLabel').textContent = r.cat.lo;
    $('choices').hidden = false;
    $('bReveal').hidden = true;
    $('cardB').classList.remove('good', 'wrong');
    $('timer').classList.remove('urgent');
    $('timerBar').style.transform = 'scaleX(1)';
    const vs = $('vs');
    vs.className = 'vs';
    vs.textContent = 'VS';
    updateProgress();
  }

  function showLeg(r, cb) {
    const o = $('legOverlay');
    $('legCount').textContent = `Category ${r.leg + 1} of ${CFG.legs}`;
    $('legIcon').innerHTML = I.category(r.cat.icon);
    $('legName').textContent = r.cat.name;
    o.hidden = false;
    o.classList.remove('out');
    S.whoosh();
    let done = false;
    const finishLeg = () => {
      if (done) return; done = true;
      o.classList.add('out');
      setTimeout(() => { o.hidden = true; cb(); }, 220);
    };
    o.onclick = finishLeg;
    setTimeout(finishLeg, 1150);
  }

  function beginRound(i) {
    if (state.done) return;
    deadline = Date.now() + CFG.roundMs;
    state.current = { idx: i, deadline };
    save();
    runTimer();
  }

  function runTimer() {
    locked = false;
    lastTickSec = null;
    cancelAnimationFrame(raf);
    const loop = () => {
      const rem = deadline - Date.now();
      $('timerBar').style.transform = `scaleX(${Math.max(0, rem / CFG.roundMs)})`;
      const sec = Math.ceil(rem / 1000);
      if (rem <= 3000) {
        $('timer').classList.add('urgent');
        if (sec !== lastTickSec && sec > 0) { S.tick(true); lastTickSec = sec; }
      }
      if (rem <= 0) { resolve(null, true); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  function resolve(dir, timedOut) {
    if (locked) return;
    locked = true;
    cancelAnimationFrame(raf);
    const i = state.answers.length;
    const r = puzzle.rounds[i];
    const ok = !timedOut && (dir === 'hi' ? r.b.v > r.a.v : r.b.v < r.a.v);
    const ms = Math.min(CFG.roundMs, Math.max(0, CFG.roundMs - (deadline - Date.now())));
    state.answers.push({ ok, ms: Math.round(ms), t: timedOut ? 1 : 0 });
    state.current = null;
    save();
    reveal(r, ok, timedOut);
    setTimeout(() => (state.answers.length >= TOTAL ? finish() : advance()), 1500);
  }

  function reveal(r, ok, timedOut) {
    $('choices').hidden = true;
    $('bReveal').hidden = false;
    $('bSub').textContent = P.formatSub(r.cat, r.b.v);
    countUp($('bValue'), r.cat, r.b.v, r.a.v);
    const card = $('cardB');
    card.classList.add(ok ? 'good' : 'wrong');
    const vs = $('vs');
    vs.className = 'vs ' + (ok ? 'ok' : 'bad');
    vs.innerHTML = I.ui(ok ? 'check' : timedOut ? 'clock' : 'x');
    updateProgress();
    if (ok) {
      const run = runOf(state.answers);
      S.correct(run);
      popText(card, run >= 3 ? `+1 · streak ${run}` : '+1');
      if (navigator.vibrate) navigator.vibrate(12);
    } else {
      timedOut ? S.timeout() : S.wrong();
      popText(card, timedOut ? "Time's up" : 'Nope', true);
      if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    }
  }

  function countUp(el, cat, to, from) {
    const start = performance.now();
    const dur = 650;
    let lastSound = 0;
    // Years count from the known card's year; everything else counts up from zero on a log-ish curve.
    const isYear = cat.unit === 'year';
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      let v;
      if (isYear) v = from + (to - from) * e;
      else v = to * e;
      el.textContent = P.formatValue(cat, t === 1 ? to : v);
      if (now - lastSound > 55 && t < 1) { S.count(); lastSound = now; }
      if (t < 1) requestAnimationFrame(step);
      else el.classList.add('pop');
    };
    el.classList.remove('pop');
    requestAnimationFrame(step);
  }

  function popText(card, text, bad) {
    const p = document.createElement('div');
    p.className = 'float' + (bad ? ' bad' : '');
    p.textContent = text;
    card.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }

  function advance() {
    if (state.done) return;
    const arena = $('arena');
    arena.classList.add('leaving');
    setTimeout(() => {
      arena.classList.remove('leaving');
      nextRound();
      arena.classList.add('entering');
      setTimeout(() => arena.classList.remove('entering'), 350);
    }, 200);
  }

  function finish() {
    if (!state.done) {
      state.done = true;
      state.current = null;
      save();
      const hist = store.get('history', {});
      hist[today] = { score: scoreOf(state.answers), ms: timeOf(state.answers), best: bestRunOf(state.answers) };
      store.set('history', hist);
      S.finish(scoreOf(state.answers), TOTAL);
    }
    renderResults();
  }

  // Ends today's game now: every guess left counts as a miss.
  function forfeit() {
    if (state.done) return;
    locked = true;
    cancelAnimationFrame(raf);
    $('legOverlay').hidden = true;
    while (state.answers.length < TOTAL) state.answers.push({ ok: false, ms: 0, t: 2 });
    state.current = null;
    state.forfeit = true;
    save();
    closeModals();
    S.wrong();
    finish();
  }

  // ---------- results ----------
  function verdict(score) {
    if (state.forfeit) return 'Forfeited.';
    if (score === TOTAL) return 'Flawless.';
    if (score >= 13) return 'Razor sharp.';
    if (score >= 11) return 'Strong instincts.';
    if (score >= 8) return 'Solid run.';
    if (score >= 5) return 'Tough one today.';
    return 'The numbers won today.';
  }

  function gridHtml(results) {
    return puzzle.legs.map((leg, li) => {
      const sq = [0, 1, 2].map((s) => {
        const ok = results[li * CFG.steps + s];
        return `<i class="sq ${ok ? 'ok' : 'bad'}" style="animation-delay:${(li * 3 + s) * 45}ms"></i>`;
      }).join('');
      return `<div class="grid-row"><span class="grid-icon" title="${leg.cat.name}">${I.category(leg.cat.icon)}</span>${sq}</div>`;
    }).join('');
  }

  function renderResults() {
    show('screenResults');
    setTheme('#7c5cff');
    const ans = state.answers;
    const score = scoreOf(ans), ms = timeOf(ans), best = bestRunOf(ans);
    const mine = ans.map((a) => a.ok);
    let vsHtml = '';
    if (challenge && challenge.n === today) {
      const win = score > challenge.score || (score === challenge.score && ms < challenge.ms);
      const tie = score === challenge.score && Math.round(ms / 100) === Math.round(challenge.ms / 100);
      const rows = puzzle.rounds.map((r, i) => `
        <div class="h2h-row">
          <i class="sq sm ${mine[i] ? 'ok' : 'bad'}"></i>
          <span class="h2h-item">${r.b.label}</span>
          <i class="sq sm ${challenge.res[i] ? 'ok' : 'bad'}"></i>
        </div>`).join('');
      vsHtml = `
        <div class="panel h2h">
          <div class="h2h-head ${tie ? '' : win ? 'win' : 'lose'}">${tie ? 'Dead heat' : win ? `${I.ui('trophy')} You beat your friend` : 'Your friend wins this one'}</div>
          <div class="h2h-scores"><div><b>${score}</b><span>You · ${secs(ms)}s</span></div><em>vs</em><div><b>${challenge.score}</b><span>Friend · ${secs(challenge.ms)}s</span></div></div>
          <details><summary>Round by round</summary><div class="h2h-cols"><span>You</span><span></span><span>Friend</span></div>${rows}</details>
        </div>`;
    }

    const review = puzzle.rounds.map((r, i) => `
      <div class="rv-row ${ans[i].ok ? 'ok' : 'bad'}">
        <span class="rv-mark">${I.ui(ans[i].ok ? 'check' : ans[i].t ? 'clock' : 'x')}</span>
        <span class="rv-art">${I.emblem(r.b, r.cat, 34)}</span><span class="rv-text"><b>${r.b.label}</b> ${P.formatValue(r.cat, r.b.v)}<small>vs ${r.a.label} · ${P.formatValue(r.cat, r.a.v)}</small></span>
      </div>`).join('');

    const st = statsData();
    $('screenResults').innerHTML = `
      <div class="results">
        <div class="res-score"><span class="num" id="resNum">0</span><span class="of">/${TOTAL}</span></div>
        <div class="res-verdict">${verdict(score)}</div>
        <div class="grid">${gridHtml(mine)}</div>
        <div class="res-stats">
          <div><b>${I.ui('flame')} ${best}</b><span>best run</span></div>
          <div><b>${secs(ms)}s</b><span>total time</span></div>
          <div><b>${st.streak}</b><span>day streak</span></div>
        </div>
        ${vsHtml}
        <div class="res-actions">
          <button class="btn primary big" id="btnShare">Share result</button>
        </div>
        <p class="fine">Friends who open your link see your score to beat, then a head-to-head when they finish.</p>
        <div class="next">Next puzzle in <b id="countdown">--:--:--</b></div>
        <details class="panel review"><summary>Review today's answers</summary>${review}</details>
      </div>`;

    // Score counter roll-up.
    const el = $('resNum');
    let n = 0;
    const tick = () => { el.textContent = n; if (n < score) { n++; setTimeout(tick, 45); } };
    tick();

    $('btnShare').onclick = () => share(shareText(), 'Result copied. Paste it anywhere.');
    startCountdown();
  }

  // The one exception to the no-emoji rule: colored squares in the copied share text.
  // Written as escapes so no emoji character appears in the source.
  const SQ_OK = '\u{1F7E9}', SQ_BAD = '\u{1F7E5}';

  function shareText() {
    const ans = state.answers;
    const lines = [`${CFG.name} #${today} · ${scoreOf(ans)}/${TOTAL}${state.forfeit ? ' (forfeited)' : ''}`];
    puzzle.legs.forEach((leg, li) => {
      lines.push([0, 1, 2].map((s) => (ans[li * CFG.steps + s].ok ? SQ_OK : SQ_BAD)).join('') + ' ' + leg.cat.short);
    });
    lines.push(`Best run ${bestRunOf(ans)} · ${secs(timeOf(ans))}s`);
    const base = baseUrl();
    if (base) lines.push(`Beat my score: ${base}?vs=${encodeChallenge()}`);
    return lines.join('\n');
  }

  async function share(text, copiedMsg) {
    S.tap();
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch && navigator.share) {
      try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      ta.remove();
    }
    toast(copiedMsg);
  }

  let cdTimer = 0;
  function startCountdown() {
    clearInterval(cdTimer);
    const upd = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const left = next - now;
      const el = $('countdown');
      if (!el) return clearInterval(cdTimer);
      if (left <= 0 || (!devPuzzle && P.puzzleNumber() !== today)) {
        el.innerHTML = '<a href="" class="new-link">Play the new puzzle →</a>';
        clearInterval(cdTimer);
        return;
      }
      const h = Math.floor(left / 36e5), m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
      el.textContent = [h, m, s].map((x) => String(x).padStart(2, '0')).join(':');
    };
    upd();
    cdTimer = setInterval(upd, 1000);
  }

  // ---------- stats ----------
  function statsData() {
    const h = store.get('history', {});
    const nums = Object.keys(h).map(Number).sort((a, b) => a - b);
    const played = nums.length;
    const avg = played ? nums.reduce((s, n) => s + h[n].score, 0) / played : 0;
    let streak = 0;
    let d = h[today] ? today : today - 1;
    while (h[d]) { streak++; d--; }
    let maxStreak = 0, run = 0, prev = null;
    nums.forEach((n) => { run = prev !== null && n === prev + 1 ? run + 1 : 1; maxStreak = Math.max(maxStreak, run); prev = n; });
    const dist = Array(TOTAL + 1).fill(0);
    nums.forEach((n) => { dist[h[n].score]++; });
    const bestScore = played ? Math.max(...nums.map((n) => h[n].score)) : 0;
    return { played, avg, streak, maxStreak, dist, bestScore, todayScore: h[today] ? h[today].score : null };
  }

  function renderStats() {
    const st = statsData();
    const maxD = Math.max(1, ...st.dist);
    const bars = st.dist.map((c, s) => `
      <div class="bar-col ${st.todayScore === s ? 'today' : ''}">
        <div class="bar" style="height:${Math.max(4, (c / maxD) * 100)}%"><span>${c || ''}</span></div>
        <em>${s}</em>
      </div>`).join('');
    $('statsBody').innerHTML = `
      <div class="stat-grid">
        <div><b>${st.played}</b><span>Played</span></div>
        <div><b>${st.played ? st.avg.toFixed(1) : '–'}</b><span>Avg score</span></div>
        <div><b>${st.streak}</b><span>Streak</span></div>
        <div><b>${st.maxStreak}</b><span>Best streak</span></div>
      </div>
      <h3>Score distribution</h3>
      <div class="bars">${bars}</div>
      ${st.played ? '' : '<p class="fine center">Play today\'s puzzle to start your stats.</p>'}`;
  }

  // ---------- modals, toast, sound toggle ----------
  function openModal(id) { S.tap(); if (id === 'modalStats') renderStats(); $(id).hidden = false; }
  function closeModals() { document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); }
  document.querySelectorAll('.modal').forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModals(); });
  });

  let toastT = 0;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 2400);
  }

  const SPEAKER_ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const SPEAKER_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
  function renderSoundBtn() { $('btnSound').innerHTML = S.isMuted() ? SPEAKER_OFF : SPEAKER_ON; }
  $('btnSound').onclick = () => { S.setMuted(!S.isMuted()); renderSoundBtn(); S.tap(); };
  $('btnHelp').onclick = () => openModal('modalHelp');
  $('btnStats').onclick = () => openModal('modalStats');
  $('btnPlay').onclick = startGame;
  $('btnExit').onclick = () => {
    S.tap();
    const left = TOTAL - state.answers.length;
    $('forfeitText').textContent = `Your ${left} remaining guess${left === 1 ? '' : 'es'} will count as misses and today's puzzle locks until tomorrow. The timer keeps running while you decide.`;
    $('modalForfeit').hidden = false;
  };
  $('btnForfeit').onclick = forfeit;
  $('btnHi').onclick = () => resolve('hi');
  $('btnLo').onclick = () => resolve('lo');

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeModals();
    if ([...document.querySelectorAll('.modal')].some((m) => !m.hidden)) return;
    if (!$('screenGame').hidden) {
      if (['ArrowUp', 'w', 'k'].includes(e.key)) { e.preventDefault(); flash('btnHi'); resolve('hi'); }
      if (['ArrowDown', 's', 'j'].includes(e.key)) { e.preventDefault(); flash('btnLo'); resolve('lo'); }
    } else if (!$('screenStart').hidden && e.key === 'Enter') {
      startGame();
    }
  });
  function flash(id) { if (locked) return; const b = $(id); b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 150); }

  // ---------- boot ----------
  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = I.ui(el.dataset.icon); });
  document.querySelectorAll('[data-emblem]').forEach((el) => {
    const [catId, name] = el.dataset.emblem.split('|');
    const cat = window.HILO_CATEGORIES.find((c) => c.id === catId);
    el.innerHTML = I.emblem({ n: name }, cat);
  });
  $('puzzleNo').textContent = devPuzzle ? `Test #${today}` : `Daily #${today}`;
  if (DEV) {
    const bar = document.createElement('div');
    bar.className = 'dev-bar';
    bar.innerHTML = `<span class="dev-tag">DEV</span>
      <button id="devNew">New test puzzle</button>
      ${devPuzzle ? '<button id="devReal">Back to daily</button>' : ''}
      <button id="devOff" aria-label="Turn off dev mode">${I.ui('x')}</button>`;
    document.body.appendChild(bar);
    const base = location.pathname;
    $('devNew').onclick = () => {
      try { localStorage.removeItem('hilo:dev:state'); } catch (e) {}
      location.href = `${base}?p=${10000 + Math.floor(Math.random() * 90000)}`;
    };
    if (devPuzzle) $('devReal').onclick = () => { location.href = base; };
    $('devOff').onclick = () => { location.href = `${base}?dev=0`; };
  }
  renderSoundBtn();
  if (state.done) renderResults();
  else if (state.current) { show('screenGame'); buildProgress(); nextRound(); }
  else renderStart();
  if (!devPuzzle && !store.get('seenHelp', false)) { store.set('seenHelp', true); if (!state.done) $('modalHelp').hidden = false; }
})();
