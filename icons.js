// Hilo icon set: hand-drawn category and interface icons, plus a generated emblem for every item.
// No emoji anywhere in this project (see CLAUDE.md). Add new icons here as SVG.
(function (root) {
  'use strict';

  // ---------- line icons (24x24, stroked) ----------
  const CATEGORY = {
    pop: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.1c2.9.4 5 2.8 5 5.9"/>',
    area: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    height: '<path d="M2.5 21h19"/><path d="M4.5 21V11h4.5v10M9 21V3h6v18M15 21V8h4.5v13"/><path d="M11.3 7h1.4M11.3 11h1.4M11.3 15h1.4"/>',
    peak: '<path d="M2 20 9 7.5l4 6.5 3-4.5L22 20z"/><path d="m6.9 11.2 2.1 1.6 1.9-1.9"/>',
    year: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14.5h3v3h-3z"/>',
    speed: '<path d="M3.5 17.5a8.5 8.5 0 1 1 17 0"/><path d="m12 17.5 4.6-5.4"/><circle cx="12" cy="17.5" r="1.4"/><path d="M6.4 11.4 7.6 12.4M12 8v1.6M17.6 11.4l-1.2 1"/>',
    weight: '<path d="M9 9V7.5a3 3 0 0 1 6 0V9"/><path d="M7 9h10l2.3 9.3A2 2 0 0 1 17.4 21H6.6a2 2 0 0 1-1.9-2.7z"/>',
    river: '<path d="M2 7.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6 0"/><path d="M2 12.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6 0"/><path d="M2 17.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6 0"/>',
    kcal: '<path d="M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 3v18"/><path d="M18 21V3c-2.6 1.5-3.8 4.6-3.8 8.5H18"/>',
    temp: '<path d="M14 14.6V5a2 2 0 0 0-4 0v9.6a4.2 4.2 0 1 0 4 0z"/><path d="M12 10v7.4"/><path d="M17 6h2.5M17 9.5h2.5"/>',
  };

  const UI = {
    flame: { fill: true, d: '<path d="M12.3 2.5c.4 3.4 5.2 5.4 5.2 11a5.5 5.5 0 0 1-11 0c0-2.8 1.3-4.6 2.7-6 .3 1.9 1.1 3 2.3 3.6-.3-3.7.1-6.4.8-8.6z"/>' },
    clock: { d: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M12 2.5V6"/>' },
    eye: { d: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' },
    shuffle: { d: '<path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.6 0 2.8-1.3 3.8-3M13.7 10c1-1.7 2.2-3 3.8-3H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>' },
    share: { d: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.8 7.4-4.4M8.3 13.2l7.4 4.4"/>' },
    target: { d: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>' },
    trophy: { d: '<path d="M8 21h8M12 16.5V21M7 3.5h10V9a5 5 0 0 1-10 0z"/><path d="M17 5h3v1.8a3.3 3.3 0 0 1-3.3 3.3M7 5H4v1.8a3.3 3.3 0 0 0 3.3 3.3"/>' },
    check: { d: '<path d="m5 12.5 4.5 4.5L19 7.5"/>' },
    x: { d: '<path d="M6 6l12 12M18 6 6 18"/>' },
    exit: { d: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="m9.5 16-4-4 4-4M5.5 12H15"/>' },
    stats: { fill: true, d: '<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="6" width="4" height="15" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>' },
  };

  function svg(inner, size, fill, cls) {
    const s = size ? ` width="${size}" height="${size}"` : '';
    const paint = fill ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    return `<svg class="${cls || 'ic'}" viewBox="0 0 24 24"${s} ${paint} aria-hidden="true">${inner}</svg>`;
  }
  const category = (id, size) => svg(CATEGORY[id] || CATEGORY.pop, size, false, 'ic cat-ic');
  const ui = (name, size) => { const i = UI[name]; return svg(i.d, size, i.fill); };

  // ---------- generated emblems ----------
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  const STOP = new Set(['of', 'the', 'a', 'an', 'and', 'with', 'to', 'in', 'on', 'one', 'cup', 'slice', 'glass', 'can', 'pint', 'tablespoon', 'handful', 'whole', 'large', 'first', 'stalk',
    'launched', 'released', 'founded', 'opens', 'completed', 'discovered', 'created', 'invented', 'sinks', 'built',
    'begun', 'signed', 'sent', 'arrive', 'patented', 'sold', 'commercially', 'goes', 'public', 'reaches', 'disaster']);
  function monogram(item) {
    if (item.mono) return item.mono;
    const clean = item.n.replace(/\(.*?\)/g, '').replace(/[^A-Za-z0-9\s'-]/g, ' ');
    const words = clean.split(/[\s-]+/).filter(Boolean);
    const key = words.filter((w) => !STOP.has(w.toLowerCase()));
    const use = key.length ? key : words;
    const numeric = use.find((w) => /^\d{2,4}$/.test(w));
    if (numeric) return numeric; // Taipei 101 -> 101
    if (use.length === 1) {
      const w = use[0].replace(/'/g, '');
      const caps = w.replace(/[^A-Z]/g, '');
      if (caps.length >= 2 && caps !== w.toUpperCase()) return caps.slice(0, 2); // YouTube -> YT
      return (/\d/.test(w) && w.length <= 3 ? w : w.slice(0, 2)).toUpperCase();
    }
    return (use[0][0] + use[1][0]).toUpperCase();
  }

  function hexToHsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0; const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s * 100, l * 100];
  }
  const hsl = (h, s, l) => `hsl(${((h % 360) + 360) % 360} ${Math.max(0, Math.min(100, s))}% ${Math.max(0, Math.min(100, l))}%)`;

  const SHAPES = [
    '<circle cx="50" cy="50" r="46"/>',
    '<rect x="4" y="4" width="92" height="92" rx="28"/>',
    '<path d="M50 3 91 26.5v47L50 97 9 73.5v-47z"/>',
    '<path d="M50 4c14 0 30 4 40 9v31c0 27-19 44-40 52C29 88 10 71 10 44V13C20 8 36 4 50 4z"/>',
    '<rect x="4" y="4" width="92" height="92" rx="14"/>',
    '<path d="M50 2.5 97.5 50 50 97.5 2.5 50z"/>',
  ];

  function pattern(kind, h) {
    const w = 'rgba(255,255,255,';
    switch (kind) {
      case 0: { // diagonal stripes
        let p = ''; for (let i = -100; i < 200; i += 14) p += `<path d="M${i} 100 L${i + 100} 0" stroke="${w}0.10)" stroke-width="5"/>`;
        return p;
      }
      case 1: { // rings from a corner
        const cx = h & 1 ? 0 : 100, cy = h & 2 ? 0 : 100; let p = '';
        for (let r = 20; r < 150; r += 18) p += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${w}0.11)" stroke-width="4"/>`;
        return p;
      }
      case 2: { // dot grid
        let p = ''; for (let x = 10; x < 100; x += 13) for (let y = 10; y < 100; y += 13) p += `<circle cx="${x}" cy="${y}" r="2.2" fill="${w}0.14)"/>`;
        return p;
      }
      case 3: // big orb
        return `<circle cx="${h & 1 ? 82 : 18}" cy="${h & 2 ? 80 : 20}" r="46" fill="${w}0.13)"/>`;
      case 4: { // chevrons
        let p = ''; for (let y = -10; y < 120; y += 18) p += `<path d="M-5 ${y} 50 ${y - 22} 105 ${y}" fill="none" stroke="${w}0.10)" stroke-width="5"/>`;
        return p;
      }
      default: // split
        return `<path d="M0 ${h & 1 ? 0 : 100} L100 ${h & 1 ? 100 : 0} L100 100 L0 100z" fill="rgba(0,0,0,0.16)"/>`;
    }
  }

  // ---------- item pictures ----------
  // Silhouettes drawn by hand for landmarks no open icon set covers (24x24, filled).
  const CUSTOM = {
    arch: '<path d="M3 21.5C3 9 7 2.5 12 2.5S21 9 21 21.5h-2.6C18.4 11 15.6 5.4 12 5.4S5.6 11 5.6 21.5z"/><path d="M1.5 21.5h21v1H1.5z"/>',
    shard: '<path d="M11.2 1.5 5 22.5h6.2zM12.8 3.5l6.2 19h-6.2z"/>',
    cntower: '<path d="M11.4.8h1.2v5.4h-1.2z"/><path d="M8.6 6.2h6.8l-.9 3.2H9.5z"/><path d="M10.6 9.4h2.8l1.5 13.1H9.1z"/><path d="M7.5 22.5h9v1h-9z"/>',
    petronas: '<path d="M3.5 22.5V9.5l1.4-2.2V4.7l.8-.9V1.2h.6v2.6l.8.9v2.6l1.4 2.2v13zM15.5 22.5V9.5l1.4-2.2V4.7l.8-.9V1.2h.6v2.6l.8.9v2.6l1.4 2.2v13z"/><path d="M8.5 11.6h7v1.4h-7z"/>',
    chrysler: '<path d="M8.6 22.5V9.4h6.8v13.1z"/><path d="M9.4 9.4c0-2.6 1.1-4.3 2.6-5.6 1.5 1.3 2.6 3 2.6 5.6z"/><path d="M11.65 1h.7v3h-.7z"/><path d="M6 22.5v-8h2.6v8zM15.4 22.5v-8H18v8z"/>',
    unity: '<circle cx="12" cy="3.4" r="1.9"/><path d="M9.4 6.1h5.2l1.3 8.4h-1.4l-.5 5H9.9l-.5-5H8.1z"/><path d="M7 19.6h10v2.9H7z"/>',
    colosseum: '<path fill-rule="evenodd" d="M2 8.5C2 6 6.5 4 12 4s10 2 10 4.5v10.2C22 20.6 17.5 22 12 22S2 20.6 2 18.7zm2.6 2.3v2.4h1.8v-2.4a.9.9 0 0 0-1.8 0m4 .4v2.4h1.8v-2.4a.9.9 0 0 0-1.8 0m4 0v2.4h1.8v-2.4a.9.9 0 0 0-1.8 0m4-.4v2.4h1.8v-2.4a.9.9 0 0 0-1.8 0M4.6 16v2.3h1.8V16a.9.9 0 0 0-1.8 0m4 .3v2.4h1.8v-2.4a.9.9 0 0 0-1.8 0m4 0v2.4h1.8v-2.4a.9.9 0 0 0-1.8 0m4-.3v2.3h1.8V16a.9.9 0 0 0-1.8 0"/>',
    bagel: '<path fill-rule="evenodd" d="M12 3.5c5.5 0 9.5 3.6 9.5 8.5s-4 8.5-9.5 8.5-9.5-3.6-9.5-8.5 4-8.5 9.5-8.5m0 6.2c-1.6 0-2.8 1-2.8 2.3s1.2 2.3 2.8 2.3 2.8-1 2.8-2.3-1.2-2.3-2.8-2.3"/><g fill="rgba(0,0,0,0.28)"><ellipse cx="7" cy="9" rx=".9" ry=".5"/><ellipse cx="12" cy="6.4" rx=".9" ry=".5"/><ellipse cx="16.8" cy="8.6" rx=".9" ry=".5"/><ellipse cx="17.4" cy="14.8" rx=".9" ry=".5"/><ellipse cx="7.2" cy="15.2" rx=".9" ry=".5"/><ellipse cx="12.2" cy="17.6" rx=".9" ry=".5"/></g>',
    shanghai: '<path d="M8.6 22.5c0-7.6 1.4-14.2 4.4-20.5l2.2.9c-1.6 5.7-.6 12.5.2 19.6z"/><path d="M6.5 22.5h11v1h-11z"/>',
  };

  const ART = root.HILO_ART || { flags: {}, icons: {}, items: {}, flagGlyph: {} };

  // Ids inside a flag must be unique on the page, since two flags can be on screen at once.
  const scope = (body, id) => body
    .replace(/id="([^"]+)"/g, (m, a) => `id="${id}-${a}"`)
    .replace(/url\(#([^)]+)\)/g, (m, a) => `url(#${id}-${a})`)
    .replace(/href="#([^"]+)"/g, (m, a) => `href="#${id}-${a}"`);

  const flagLayer = (code, id) => {
    const f = ART.flags[code];
    return f ? `<svg width="100" height="100" viewBox="0 0 ${f[0]} ${f[1]}" preserveAspectRatio="xMidYMid slice">${scope(f[2], id)}</svg>` : '';
  };

  // White silhouette centered on the badge.
  function iconLayer(refSpec, box, color) {
    const [ref, scaleStr] = refSpec.split('@');
    const scale = parseFloat(scaleStr) || 1;
    let vb, body;
    if (ref.startsWith('custom:')) { vb = [24, 24]; body = CUSTOM[ref.slice(7)]; }
    else { const ic = ART.icons[ref]; if (ic) { vb = [ic[0], ic[1]]; body = ic[2]; } }
    if (!body) return '';
    const w = box[2] * scale, x = box[0] - (w - box[2]) / 2, y = box[1] - (w - box[2]) / 2;
    const c = color || '#fff';
    return `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 ${vb[0]} ${vb[1]}" color="${c}" fill="${c}" style="color:${c}">${body}</svg>`;
  }

  // Mountains: each one's own profile over its country's flag (base line y=96 on a 100 grid).
  const PEAKS = {
    pyramid: 'M8 96 50 30l42 66z',
    hook: 'M10 96 40 48l6-14 6-8 4 10-2 6 34 54z',
    cone: 'M0 96 37 44h26l37 52z',
    crater: 'M2 96 34 48l9 7 7-6 7 5 9-6 30 48z',
    flatvolcano: 'M0 96 30 54h40l30 42z',
    shield: 'M0 96c18-24 33-34 50-34s32 10 50 34z',
    dome: 'M2 96c12-30 30-46 48-46s36 16 48 46z',
    hill: 'M0 96c16-22 32-30 50-30s34 8 50 30z',
    ridge: 'M0 96 24 58l10 9 18-36 12 22 10-10 26 53z',
    double: 'M2 96 32 50l10 7 16-12 40 51z',
    massif: 'M0 96 20 66l14-10 18-18 16 14 12 8 20 36z',
    spire: 'M10 96 36 58l8-24 6 16 6-12 34 58z',
    rocky: 'M2 96 20 66l8 5 12-20 8 6 10-12 10 14 10-4 18 41z',
    table: 'M0 96 16 58h68l16 38z',
  };
  const SNOW = { cone: 'M37 44h26l8 11-7-2-5 5-6-5-6 5-5-5-7 2z', flatvolcano: 'M30 54h40l6 8-8-2-6 4-6-4-6 4-6-4-8 2z', pyramid: 'm50 30 11 17-6-2-5 5-5-5-6 2z', hook: 'm52 26 4 10-2 6-5-3-5 4 2-9z' };

  function peakLayer(shape) {
    const d = PEAKS[shape] || PEAKS.pyramid;
    const snow = SNOW[shape] ? `<path d="${SNOW[shape]}" fill="rgba(10,14,30,0.18)"/>` : '';
    return `<path d="${d}" fill="#fff"/>${snow}`;
  }

  // Rivers: a winding course generated from the river's name, so each river has its own shape.
  function riverLayer(h) {
    const r = (k, lo, hi) => lo + (((h >>> k) & 255) / 255) * (hi - lo);
    const x0 = r(0, 22, 78), x3 = r(8, 22, 78);
    const c1x = r(16, 0, 100), c2x = r(24, 0, 100), c1y = r(3, 45, 62), c2y = r(11, 70, 88);
    const d = `M${x0.toFixed(1)} 34 C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x3.toFixed(1)} 104`;
    return `<path d="${d}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="rgba(120,200,255,0.55)" stroke-width="4" stroke-linecap="round"/>`;
  }

  let uid = 0;
  function emblem(item, cat, size) {
    const h = hash(cat.id + ':' + item.n);
    const [ch, cs, cl] = hexToHsl(cat.color);
    const shift = ((h >> 4) % 36) - 18;
    const light = ((h >> 20) % 14) - 7;
    const c1 = hsl(ch + shift, cs, cl + 4 + light);
    const c2 = hsl(ch + shift - 14, cs - 8, cl - 24 + light);
    const shape = SHAPES[h % SHAPES.length];
    const id = `em${h.toString(36)}${uid++}`;
    const s = size ? ` width="${size}" height="${size}"` : '';

    const key = `${cat.id}:${item.n}`;
    const glyphSpec = ART.flagGlyph[cat.id] && ART.flagGlyph[cat.id][item.n];
    const [glyphCountry, peakShape] = glyphSpec ? glyphSpec.split(':') : [];
    const flagCode = item.code ? item.code.toLowerCase() : glyphCountry;
    const iconRef = ART.items[key];

    const tint = ART.color && ART.color[key];
    let fill, top = '', rim = 'rgba(255,255,255,0.32)', rimW = 2;
    if (flagCode && ART.flags[flagCode]) {
      fill = flagLayer(flagCode, id);
      if (glyphCountry) {
        const glyph = cat.id === 'river' ? riverLayer(h) : peakLayer(peakShape);
        fill += `<rect y="22" width="100" height="78" fill="url(#${id}s)"/><g filter="url(#${id}d)">${glyph}</g>`;
      }
    } else if (tint && iconRef) {
      // Natural-color silhouette on a neutral tile; the rim carries the category color.
      fill = `<rect width="100" height="100" fill="url(#${id}n)"/><circle cx="50" cy="44" r="46" fill="url(#${id}r)"/>`;
      top = `<g filter="url(#${id}d)">${iconLayer(iconRef, [20, 20, 60], tint)}</g>`;
      rim = cat.color; rimW = 3;
    } else {
      fill = `<rect width="100" height="100" fill="url(#${id}g)"/>${pattern((h >> 9) % 6, h >> 13)}`;
      const art = iconRef && iconLayer(iconRef, [21, 21, 58]);
      if (art) {
        top = `<g filter="url(#${id}d)">${art}</g>`;
      } else {
        const mono = item.code || monogram(item);
        const fs = mono.length >= 3 ? 30 : 40;
        const t = (fill2, dy) => `<text x="50" y="51.5" text-anchor="middle" dominant-baseline="central" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="${fs}" letter-spacing="-1" fill="${fill2}"${dy ? ` transform="translate(0 ${dy})"` : ''}>${mono}</text>`;
        top = t('rgba(0,0,0,0.22)', 2) + t('#fff', 0);
      }
    }

    return `<svg class="emblem" viewBox="0 0 100 100"${s} aria-hidden="true">
      <defs>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262c52"/><stop offset="1" stop-color="#141831"/></linearGradient>
        <radialGradient id="${id}r"><stop offset="0" stop-color="${cat.color}" stop-opacity="0.22"/><stop offset="1" stop-color="${cat.color}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(6,8,20,0)"/><stop offset="1" stop-color="rgba(6,8,20,0.72)"/></linearGradient>
        <filter id="${id}d" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#000" flood-opacity="0.3"/></filter>
        <clipPath id="${id}c">${shape}</clipPath>
      </defs>
      <g clip-path="url(#${id}c)">
        ${fill}
        <rect width="100" height="46" fill="rgba(255,255,255,0.08)"/>
      </g>
      <g fill="none" stroke="${rim}" stroke-width="${rimW}" stroke-opacity="0.9">${shape}</g>
      ${top}
    </svg>`;
  }

  root.HiloIcons = { category, ui, emblem, monogram };
})(typeof window !== 'undefined' ? window : globalThis);
