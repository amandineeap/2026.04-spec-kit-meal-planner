# Research: Athlete Meal Planner

**Phase 0 output for**: specs/001-athlete-meal-planner/plan.md
**Date**: 2026-04-16

## SQLite in a Vite Browser App

**Decision**: Use `sql.js` (SQLite compiled to WebAssembly) via `@sqlite.org/sqlite-wasm`
or the lighter `sql.js` package for in-browser SQLite. Persist the database binary to
`localStorage` or the Origin Private File System (OPFS) so data survives page refreshes.

**Rationale**: Vite targets the browser by default. The user specified a local SQLite
database — the only way to run SQLite client-side without a backend process is via
WebAssembly. OPFS persistence is the modern standard (supported in all major browsers
since 2023) and avoids the 5 MB `localStorage` cap.

**Alternative considered**: Electron desktop app with `better-sqlite3` (synchronous,
no WASM). Rejected because no Electron was mentioned and a plain web app is simpler
to run and distribute.

**Alternative considered**: IndexedDB directly (no SQLite). Rejected because the user
explicitly requested SQLite.

**Chosen package**: `@sqlite.org/sqlite-wasm` (official SQLite WASM build, maintained
by the SQLite team). Wrap in a thin `db/` service module so the rest of the app is
agnostic of the WASM initialisation.

---

## Vite + React + TypeScript Setup

**Decision**: Vite with the React + TypeScript template (`vite create --template react-ts`).

**Rationale**: Standard Vite scaffold, aligns with the stated tech stack, ships with
hot-reload and fast build out of the box.

**Key Vite config note**: `@sqlite.org/sqlite-wasm` requires the following Vite plugin
config to handle SharedArrayBuffer (required for OPFS):
```js
// vite.config.ts
server: { headers: { 'Cross-Origin-Opener-Policy': 'same-origin',
                     'Cross-Origin-Embedder-Policy': 'require-corp' } }
```
This is standard for WASM apps and imposes no user-facing change.

---

## TailwindCSS v4

**Decision**: Use the Vite-native `@tailwindcss/vite` plugin (Tailwind v4 beta).

**Rationale**: Tailwind v4 removes the need for `tailwind.config.js`; configuration is
done via CSS `@import "tailwindcss"` and `@theme` blocks. The `@tailwindcss/vite`
plugin handles the integration. shadcn/ui components are compatible with Tailwind v4
when using the `canary` shadcn CLI.

**Key difference from v3**: No `content` array needed — Tailwind v4 auto-scans.

---

## shadcn/ui Component Strategy

**Decision**: Use shadcn/ui (canary for Tailwind v4 support) for the following
component categories only:
- Input / NumberInput (calorie and ratio fields)
- Button (primary actions, swap trigger)
- Card (meal and recipe display)
- Badge (macro chip display)
- Dialog / Sheet (recipe swap overlay)
- Progress / Slider (macro ratio visualisation)
- Alert (validation errors, over-budget warnings)

**Rationale**: shadcn/ui components are copy-pasted into `src/components/ui/`; the
project owns them fully with no runtime library dependency. Only the components
actually needed are added, keeping the bundle lean.

---

## Playwright E2E Test Strategy

**Decision**: Playwright with `@playwright/test` for all end-to-end tests covering
the three user stories. Unit tests are not in scope (spec says Playwright only).

**Test files**:
- `tests/e2e/nutrition-targets.spec.ts` — US1 acceptance scenarios
- `tests/e2e/meal-plan-generation.spec.ts` — US2 acceptance scenarios
- `tests/e2e/recipe-swap.spec.ts` — US3 acceptance scenarios

**Data strategy**: Playwright tests seed the SQLite database via a custom fixture
that writes a `.sqlite` binary through the app's exposed `window.__db` test hook
(injected only when `import.meta.env.VITE_TEST_MODE === 'true'`).

---

## Macro Calculation Logic

**Decision**: All macro calculations are pure TypeScript functions in
`src/services/macroCalculator.ts`, fully unit-testable without a DOM or database.

**Formula**:
- Fat grams = (calorieTarget × fatPct / 100) / 9
- Carb grams = (calorieTarget × carbPct / 100) / 4
- Protein grams = (calorieTarget × proteinPct / 100) / 4

**Tolerance**: ±5% is applied at display/validation level, not at data level.

---

## Recipe Library Seeding

**Decision**: Bundle a static JSON seed file at `src/data/recipes-seed.json` with
~20 lunch recipes and ~20 dinner recipes. On first launch (empty DB), the app runs
the seed migration automatically.

**Rationale**: No network dependency; fully offline; meets the constitution's
offline-capable constraint.
