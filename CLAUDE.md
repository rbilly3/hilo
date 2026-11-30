# Hilo project rules

## No emoji, ever
- Do not use emoji anywhere in this project: not in code, data, UI text, comments, docs, commit messages or replies about the UI.
- Pictures come from SVG only: category and interface icons in `icons.js` (24x24 stroked style), and item badges built by `HiloIcons.emblem` from flags and solid silhouettes listed in `scripts/art-map.js` and baked into `art.js` by `node scripts/build-art.js`. Never pick emoji-style icon sets (noto, twemoji, openmoji, fluent-emoji and the like).
- The one exception: the green/red squares in the copied share text, which must be written as `\u{...}` escapes in `app.js` so no emoji character appears in the source.
- `scripts/check-no-emoji.js` enforces this and runs as a pre-commit hook (`git config core.hooksPath .githooks`). Run it after any edit.

## Data
- `data.js` is append-only once live: never reorder, remove or re-value items, or the daily puzzles change for everyone. The one exception so far was a launch-day restructure the owner asked for (data version 2). If the owner asks for another, bump `dataVersion` in `puzzle.js` so that day's saved progress resets instead of mismatching.
- After adding items, open `emblems.html` to review how the new emblems look.
