# Hilo: the daily higher or lower game

A static web game with no build step and no backend. Everyone gets the same 15 guesses each day:
5 mixed categories with 3 guesses each, and 10 seconds per guess.

## Run it locally

```bash
python3 -m http.server 8642
```

Then open http://localhost:8642. Opening `index.html` directly also works, but challenge links need an http(s) address.

## Files

| File | What it does |
|---|---|
| `data.js` | Every category and item. **Append only once live** (see the note at the top of the file). |
| `puzzle.js` | Daily seed, puzzle generation, number formatting. Settings live in `CONFIG` (name, launch date, timer, counts). |
| `app.js` | Screens, timer, reveal, results, share, challenge links, stats. |
| `sound.js` | Synthesized sound effects (no audio files). |
| `styles.css` | All styling. Mobile stacks the cards, desktop puts them side by side. |

## How "same puzzle for everyone" works

The puzzle number is the number of days since `CONFIG.launch`, using the player's local date. That number seeds
a random generator that picks 5 of the 9 categories and builds a chain of 4 items in each one. Later categories in the day
use closer pairs, so the puzzle gets harder as you go. Items that are too close to call fairly are never paired.

## Hosting

Upload the folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages). Nothing else is needed.
