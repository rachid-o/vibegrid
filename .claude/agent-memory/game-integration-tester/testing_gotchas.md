---
name: Testing gotchas
description: Non-obvious pitfalls discovered writing Vibegrid e2e tests -- aria-label precedence, hash navigation, auto-solve
type: feedback
---

1. **aria-label overrides text for accessible name:** Playwright `getByRole('button', { name: '...' })` matches `aria-label`, not visible text. The "Copy link" button has `aria-label="Copy share link"` that never changes; only the inner text toggles to "Link copied!". Use `toHaveText()` to assert text changes, not `getByRole` with the changed text.

**Why:** Wasted a test iteration before discovering the accessible name mismatch.
**How to apply:** Always check if an element has an explicit `aria-label` before using `getByRole({ name })` to match dynamic text.

2. **Hash-only navigation doesn't reload the page:** `page.goto('/#puzzle=...')` when already on `/` doesn't trigger a full page load. Navigate to `about:blank` first, then to the target URL.

**Why:** Browser spec says same-origin hash changes don't reload; React app reads hash only in `getInitialPuzzle()` which runs on mount.
**How to apply:** When testing URL hash decoding, always force a fresh load by navigating away first.

3. **Test (1x2) puzzle auto-solves on one click:** The smallest puzzle has solution `[[true, false]]`. A single left-click on cell (1,1) solves it and disables all cells. Don't use this puzzle for testing toggle behavior; use Heart (5x5) or larger instead.

**Why:** The toggle test was failing because clicking the cell filled it, triggered puzzle complete, and disabled further clicks so the "click to empty" assertion failed.
**How to apply:** Choose larger puzzles for any test that needs multiple interactions without triggering a win.
