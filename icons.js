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
    const mono = item.code || monogram(item);
    const fs = mono.length >= 3 ? 30 : 40;
    const s = size ? ` width="${size}" height="${size}"` : '';
    return `<svg class="emblem" viewBox="0 0 100 100"${s} aria-hidden="true">
      <defs>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <clipPath id="${id}c">${shape}</clipPath>
      </defs>
      <g clip-path="url(#${id}c)">
        <rect width="100" height="100" fill="url(#${id}g)"/>
        ${pattern((h >> 9) % 6, h >> 13)}
        <rect width="100" height="50" fill="rgba(255,255,255,0.06)"/>
      </g>
      <g fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2">${shape}</g>
      <text x="50" y="51.5" text-anchor="middle" dominant-baseline="central" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="${fs}" letter-spacing="-1" fill="rgba(0,0,0,0.22)" transform="translate(0 2)">${mono}</text>
      <text x="50" y="51.5" text-anchor="middle" dominant-baseline="central" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="${fs}" letter-spacing="-1" fill="#fff">${mono}</text>
    </svg>`;
  }

  root.HiloIcons = { category, ui, emblem, monogram };
})(typeof window !== 'undefined' ? window : globalThis);
