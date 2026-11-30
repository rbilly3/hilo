// All sounds are synthesized with the Web Audio API, so there are no audio files to load.
window.HiloSound = (function () {
  'use strict';
  let ctx = null, master = null;
  let muted = false;
  try { muted = localStorage.getItem('hilo:muted') === '1'; } catch (e) {}

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.7;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, { at = 0, dur = 0.15, type = 'sine', vol = 0.2, to = null } = {}) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const t0 = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noise({ at = 0, dur = 0.35, from = 400, to = 3000, vol = 0.12 } = {}) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const t0 = c.currentTime + at;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t0); src.stop(t0 + dur);
  }

  const semis = (base, n) => base * Math.pow(2, n / 12);
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33]; // pentatonic climb

  return {
    unlock() { if (!muted) ac(); },
    isMuted: () => muted,
    setMuted(m) {
      muted = m;
      try { localStorage.setItem('hilo:muted', m ? '1' : '0'); } catch (e) {}
      if (!m) ac();
    },
    tap() { tone(700, { dur: 0.05, vol: 0.06, type: 'triangle' }); },
    tick(urgent) { tone(urgent ? 1400 : 1100, { dur: 0.045, vol: urgent ? 0.09 : 0.05, type: 'square' }); },
    // Pitch climbs with the current combo.
    correct(combo) {
      const base = semis(440, SCALE[Math.min(combo - 1, SCALE.length - 1)] || 0);
      tone(base, { dur: 0.14, vol: 0.18, type: 'triangle' });
      tone(base * 1.5, { at: 0.07, dur: 0.24, vol: 0.16, type: 'triangle' });
      tone(base * 2, { at: 0.07, dur: 0.3, vol: 0.05, type: 'sine' });
    },
    wrong() {
      tone(196, { dur: 0.32, vol: 0.12, type: 'sawtooth', to: 98 });
      tone(207, { dur: 0.32, vol: 0.06, type: 'square', to: 104 });
    },
    timeout() {
      tone(330, { dur: 0.12, vol: 0.1, type: 'square' });
      tone(220, { at: 0.13, dur: 0.3, vol: 0.12, type: 'sawtooth', to: 110 });
    },
    whoosh() { noise({ dur: 0.4, from: 300, to: 2600, vol: 0.1 }); },
    count() { tone(1800 + Math.random() * 300, { dur: 0.02, vol: 0.025, type: 'sine' }); },
    finish(score, total) {
      const r = score / total;
      const notes = r === 1 ? [0, 4, 7, 12, 16, 19, 24] : r >= 0.6 ? [0, 4, 7, 12] : [0, 3, 7];
      notes.forEach((n, i) => tone(semis(392, n), { at: i * 0.09, dur: 0.35, vol: 0.14, type: 'triangle' }));
    },
  };
})();
