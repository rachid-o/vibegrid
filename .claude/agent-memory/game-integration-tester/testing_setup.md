---
name: Testing setup
description: Playwright e2e test infrastructure for Vibegrid nonogram PWA -- config, directory, server, test count
type: project
---

Playwright integration tests live in `e2e/vibegrid.spec.ts` with config in `playwright.config.ts`.

**Why:** No browser tests existed before; only Vitest unit tests in `src/lib/*.test.ts`.

**How to apply:** Run `npx playwright test` from project root. The config auto-starts `npm run dev` on port 5173 (reuses existing server in non-CI). Tests run in Chromium only. Screenshots captured on failure to `test-results/`.
