// Daily puzzle generation and value formatting. No DOM here, so it can be tested in Node.
(function (root) {
  'use strict';

  const CONFIG = {
    name: 'Hilo',
    launch: [2026, 10, 29], // Year, month (0-based: 10 = November), day. Puzzle #1 is this date.
    legs: 5,                // categories per day
    steps: 3,               // guesses per category
    roundMs: 10000,         // time per guess
    dataVersion: 2,         // bump only if data.js is restructured; resets that day's progress
    bandsFrom: 2,           // puzzles from #2 on keep every pair within a fair difficulty range
  };
  CONFIG.total = CONFIG.legs * CONFIG.steps;

  // Puzzle number for a date, using the player's local calendar day (like most daily games).
  function puzzleNumber(date) {
    const d = date || new Date();
    const day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    const n = Math.floor((day - Date.UTC(...CONFIG.launch)) / 864e5) + 1;
    return Math.max(1, n);
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function dist(cat, a, b) {
    return cat.scale === 'abs' ? Math.abs(a.v - b.v) : Math.abs(Math.log(a.v / b.v));
  }

  function farEnough(cat, a, b) {
    if (cat.scale === 'abs') return Math.abs(a.v - b.v) >= cat.minGap;
    return Math.max(a.v, b.v) / Math.min(a.v, b.v) >= 1 + cat.minGap;
  }

  // How far apart each pair should be, by position in the day (later = closer = harder).
  // Ratio for sizes, weights and speeds; years apart for dates; degrees C apart for temperatures.
  // The category's own minGap still applies as the floor, so a pair is never a coin flip.
  const BANDS = {
    ratio: [[1.3, 4.5], [1.25, 2.6], [1.2, 2.3], [1.15, 2.0], [1.12, 1.8]],
    year: [[15, 150], [10, 110], [8, 80], [6, 60], [4, 45]],
    c: [[25, 300], [20, 250], [15, 200], [15, 150], [12, 120]],
  };
  const bandFor = (cat, leg) => (cat.scale === 'abs' ? (BANDS[cat.unit] || BANDS.year) : BANDS.ratio)[Math.min(leg, 4)];
  function inBand(cat, band, a, b) {
    if (!farEnough(cat, a, b)) return false;
    const g = cat.scale === 'abs' ? Math.abs(a.v - b.v) : Math.max(a.v, b.v) / Math.min(a.v, b.v);
    return g >= band[0] && g <= band[1];
  }

  function pickChain(cat, rng, legIdx, n) {
    if (n < CONFIG.bandsFrom) return pickChainV1(cat, rng, legIdx);
    const band = bandFor(cat, legIdx);
    const pool = shuffle(cat.items.slice(), rng);
    const hasNext = (it, rest) => rest.some((o) => o !== it && inBand(cat, band, it, o));
    // Start from an item that has at least one fair partner (outliers like the speed of light rarely do).
    const startIdx = Math.max(0, pool.findIndex((it) => hasNext(it, pool)));
    const chain = pool.splice(startIdx, 1);
    while (chain.length < CONFIG.steps + 1) {
      const last = chain[chain.length - 1];
      let cands = pool.filter((it) => inBand(cat, band, last, it));
      const needMore = chain.length < CONFIG.steps;
      if (needMore) {
        const ahead = cands.filter((it) => hasNext(it, pool));
        if (ahead.length) cands = ahead;
      }
      if (!cands.length) {
        // Nothing in range: take the closest fair pair instead.
        cands = pool.filter((it) => farEnough(cat, last, it)).sort((x, y) => dist(cat, last, x) - dist(cat, last, y)).slice(0, 1);
      }
      if (!cands.length) throw new Error(`Not enough items in ${cat.id}`);
      const pick = cands[Math.floor(rng() * cands.length)];
      pool.splice(pool.indexOf(pick), 1);
      chain.push(pick);
    }
    return chain;
  }

  // Puzzle #1 used this original picker; kept so it never changes.
  const CLOSENESS = [1, 0.75, 0.6, 0.5, 0.45];
  function pickChainV1(cat, rng, legIdx) {
    const pool = shuffle(cat.items.slice(), rng);
    const chain = [pool.shift()];
    const frac = CLOSENESS[legIdx] ?? 0.45;
    while (chain.length < CONFIG.steps + 1) {
      const last = chain[chain.length - 1];
      const cands = pool.filter((it) => farEnough(cat, last, it));
      if (!cands.length) throw new Error(`Not enough items in ${cat.id}`);
      cands.sort((x, y) => dist(cat, last, x) - dist(cat, last, y));
      const k = Math.max(1, Math.ceil(cands.length * frac));
      const pick = cands[Math.floor(rng() * k)];
      pool.splice(pool.indexOf(pick), 1);
      chain.push(pick);
    }
    return chain;
  }

  function buildPuzzle(n, categories) {
    const toItem = (it) => (typeof it[1] === 'number'
      ? { n: it[0], v: it[1], mono: it[2] || null }
      : { code: it[0], n: it[1], v: it[2], mono: it[3] || null });
    // Display name: "Nile" shows as "Nile River". Names that already say it (Yellow River, Rio Grande) stay as they are.
    const withLabel = (c) => (it) => {
      const has = c.labelSuffix && new RegExp(`\\b${c.labelSuffix}\\b|^Rio `, 'i').test(it.n);
      return { ...it, label: c.labelSuffix && !has ? `${it.n} ${c.labelSuffix}` : it.n };
    };
    const cats = categories.map((c) => ({ ...c, items: c.items.map(toItem).map(withLabel(c)) }));
    const rng = mulberry32(n * 7919 + 104729);
    const chosen = shuffle(cats.slice(), rng).slice(0, CONFIG.legs);
    const legs = chosen.map((cat, i) => ({ cat, chain: pickChain(cat, rng, i, n) }));
    const rounds = [];
    legs.forEach((leg, li) => {
      for (let s = 0; s < CONFIG.steps; s++) {
        rounds.push({ leg: li, step: s, cat: leg.cat, a: leg.chain[s], b: leg.chain[s + 1] });
      }
    });
    return { n, legs, rounds };
  }

  // ---------- formatting ----------
  const nf = (v, d) => v.toLocaleString('en-US', { maximumFractionDigits: d });
  const smart = (v) => { const a = Math.abs(v); return nf(v, a < 1 ? 2 : a < 10 ? 1 : 0); };

  // Data is stored in metric. U.S. units are shown first, metric underneath.
  const US = {
    m: (v) => { const ft = v * 3.28084; return nf(ft, ft < 10 ? 1 : 0) + ' ft'; },
    km: (v) => nf(v * 0.621371, 0) + ' mi',
    km2: (v) => { const sq = v * 0.386102; return nf(sq, sq < 10 ? 2 : 0) + ' sq mi'; },
    kmh: (v) => smart(v * 0.621371) + ' mph',
    // Animal weights are averages, so big conversions are rounded to 3 significant figures (309,000 lb, not 308,647).
    kg: (v) => {
      const lb = v * 2.20462;
      if (lb < 1) return nf(lb * 16, lb * 16 < 1 ? 2 : 1) + ' oz';
      if (lb >= 1e9) return nf(lb / 1e9, 1) + ' billion lb';
      if (lb >= 1e6) return nf(lb / 1e6, lb < 1e7 ? 2 : 1) + ' million lb';
      return nf(lb >= 1000 ? Number(lb.toPrecision(3)) : lb, lb < 10 ? 1 : 0) + ' lb';
    },
    // One decimal under 100 F where it matters (body 98.6 F); whole degrees above. "+ 0" avoids "-0".
    c: (v) => { const f = v * 9 / 5 + 32; return nf((Math.abs(f) < 100 ? Math.round(f * 10) / 10 : Math.round(f)) + 0, 1) + ' \u00b0F'; },
  };
  const METRIC = {
    m: (v) => nf(v, v < 10 ? 1 : 0) + ' m',
    km: (v) => nf(v, 0) + ' km',
    km2: (v) => nf(v, v < 10 ? 2 : 0) + ' km²',
    kmh: (v) => smart(v) + ' km/h',
    kg: (v) => {
      if (v < 1) return nf(v * 1000, v * 1000 < 10 ? 1 : 0) + ' g';
      if (v >= 1e9) return nf(v / 1e9, 1) + ' billion kg';
      if (v >= 1e6) return nf(v / 1e6, v < 1e7 ? 2 : 1) + ' million kg';
      return nf(v, v < 10 ? 1 : 0) + ' kg';
    },
    c: (v) => nf(Math.round(v) + 0, 0) + ' \u00b0C',
  };

  function formatValue(cat, v) {
    switch (cat.unit) {
      case 'people':
        if (v >= 1e9) return nf(v / 1e9, 2) + ' billion';
        if (v >= 1e6) return nf(v / 1e6, v < 1e7 ? 1 : 0) + ' million';
        return nf(Math.round(v), 0);
      case 'year': {
        const y = Math.round(v);
        return y < 0 ? `${-y} BC` : y < 1000 ? `AD ${y}` : String(y);
      }
      case 'kcal': return nf(Math.round(v), 0) + ' cal';
      default: {
        const u = US[cat.unit];
        return u ? u(v) : smart(v);
      }
    }
  }

  function formatSub(cat, v, nowYear) {
    switch (cat.unit) {
      case 'm': case 'km': case 'km2': case 'kmh': case 'kg': case 'c': return METRIC[cat.unit](v);
      case 'year': {
        const ago = (nowYear || new Date().getFullYear()) - Math.round(v);
        return ago <= 0 ? 'this year' : `${nf(ago, 0)} year${ago === 1 ? '' : 's'} ago`;
      }
      default: return '';
    }
  }

  root.HiloPuzzle = { CONFIG, puzzleNumber, buildPuzzle, formatValue, formatSub, farEnough };
})(typeof window !== 'undefined' ? window : globalThis);
