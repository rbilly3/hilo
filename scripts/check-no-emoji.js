#!/usr/bin/env node
// Fails if any project file contains an emoji. Hilo uses its own SVG icons (icons.js) instead.
// Runs automatically before every commit (.githooks/pre-commit). Run by hand: node scripts/check-no-emoji.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const EXTS = new Set(['.js', '.html', '.css', '.md', '.json', '.txt', '.svg']);
const SKIP = new Set(['.git', 'node_modules']);
// Extended_Pictographic covers emoji; also catch flag letters, the emoji variation selector and keycaps.
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{20E3}]/u;

const hits = [];
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) { walk(full); continue; }
    if (!EXTS.has(path.extname(name))) continue;
    fs.readFileSync(full, 'utf8').split('\n').forEach((line, i) => {
      const m = line.match(EMOJI);
      if (m) hits.push(`${path.relative(ROOT, full)}:${i + 1}  ${JSON.stringify(m[0])}  ${line.trim().slice(0, 80)}`);
    });
  }
})(ROOT);

if (hits.length) {
  console.error('Emoji found. Hilo uses its own SVG icons (icons.js), not emoji:\n  ' + hits.join('\n  '));
  console.error('\nThe only allowed exception is the share-text squares in app.js, written as \\u{...} escapes.');
  process.exit(1);
}
console.log('No emoji found.');
