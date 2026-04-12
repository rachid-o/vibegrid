---
name: DOM selectors
description: Reliable selectors for Vibegrid game elements -- grid, cells, clues, create grid, nav, win status
type: reference
---

**Play mode grid:** `role="region" aria-label="Nonogram grid"`
**Play cells:** `<button aria-label="Cell row N column M, STATE">` where STATE is empty/filled/marked
**Row clues:** `.clue--row` with `aria-label="Row N: ..."`
**Col clues:** `.clue--col` with `aria-label="Column N: ..."`
**Win message:** `<p class="game-complete" role="status">Puzzle complete!</p>`
**Puzzle selector:** `<select aria-label="Select puzzle">` with `id="puzzle-select"`
**Play copy link:** `<button aria-label="Copy share link">` — text toggles between "Copy link" / "Link copied!"
**Nav buttons:** `<button>Play</button>` and `<button>Create</button>` with `aria-current="page"` on active

**Create mode:**
- Dimension inputs: `aria-label="Number of rows"` / `aria-label="Number of columns"`
- Start drawing: `<button>Start drawing</button>`
- Drawing grid: `role="grid" aria-label="Drawing grid"`
- Create cells: `<button aria-label="Cell R, C: STATE" class="cell cell--STATE create-grid-cell">`
- Puzzle name: `<input aria-label="Puzzle name">`
- Actions: `aria-label="Play this puzzle"` and `aria-label="Copy share link"`
