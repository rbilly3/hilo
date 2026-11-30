# Hilo project rules

## No emoji, ever
- Do not use emoji anywhere in this project: not in code, data, UI text, comments, docs, commit messages or replies about the UI.
- Pictures come from `icons.js`: hand-drawn SVG line icons for categories and the interface (`HiloIcons.category`, `HiloIcons.ui`), and a generated emblem for every item (`HiloIcons.emblem`). Need a new icon? Draw it as SVG in `icons.js` in the same 24x24 stroked style.
- The one exception: the green/red squares in the copied share text, which must be written as `\u{...}` escapes in `app.js` so no emoji character appears in the source.
- `scripts/check-no-emoji.js` enforces this and runs as a pre-commit hook (`git config core.hooksPath .githooks`). Run it after any edit.

## Data
- `data.js` is append-only once live: never reorder, remove or re-value items, or the daily puzzles change for everyone. Adding a monogram override (an extra last string on an item) is safe.
- After adding items, open `emblems.html` to review how the new emblems look.
