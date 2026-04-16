# Implementation Plan: Athlete Meal Planner

**Branch**: `001-athlete-meal-planner` | **Date**: 2026-04-16 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-athlete-meal-planner/spec.md`

## Summary

An offline-first web application for athletes to configure daily calorie and
macronutrient targets, generate a lunch-and-dinner meal plan from a pre-seeded recipe
library, view per-ingredient macro breakdowns, and swap any recipe for an alternative.

**Technical approach**: Vite + React + TypeScript single-page app; SQLite via
`@sqlite.org/sqlite-wasm` with OPFS persistence; TailwindCSS v4 + shadcn/ui; Playwright
E2E tests covering all three user stories.

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: React 18, Vite 5, `@sqlite.org/sqlite-wasm`, shadcn/ui (canary),
`@tailwindcss/vite` (v4)
**Storage**: SQLite via WebAssembly (OPFS for persistence in browser)
**Testing**: Playwright (E2E only)
**Target Platform**: Modern web browser (Chrome 119+, Firefox 119+, Safari 17+)
**Project Type**: Single-page web application
**Performance Goals**: Core journeys (target save, plan generation, recipe swap) complete
in under 3 seconds; recipe swap UI update under 1 second
**Constraints**: Fully offline-capable; no backend; no network requests at runtime;
COOP/COEP headers required for WASM SharedArrayBuffer
**Scale/Scope**: Single-user; ~40 seed recipes (20 lunch, 20 dinner); 3 screens

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Spec-First Development | ✅ PASS | spec.md complete and accepted before this plan |
| II. User-Scenario-Driven Design | ✅ PASS | All 3 FRs trace to at least one user story; each story independently testable |
| III. Test-First | ✅ PASS | Playwright test files must be authored before implementation tasks; tests listed in tasks.md first |
| IV. Modular & Incremental Architecture | ✅ PASS | `db/`, `services/`, `components/` separation; P1 stories deliverable before P2 |
| V. Simplicity (YAGNI) | ✅ PASS | No multi-user, no custom recipe creation, no dietary filters in v1; complexity justified in research.md |

**Post-design re-check** (after Phase 1): All principles continue to pass. No Complexity
Tracking entries required.

## Project Structure

### Documentation (this feature)

```text
specs/001-athlete-meal-planner/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── ui-screens.md   ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── ui/               # shadcn/ui copied components
│   ├── NutritionTargetsForm.tsx
│   ├── MealPlanView.tsx
│   ├── RecipeCard.tsx
│   └── RecipeSwapSheet.tsx
├── pages/
│   ├── TargetsPage.tsx
│   └── MealPlanPage.tsx
├── services/
│   ├── macroCalculator.ts   # Pure TS, no DOM/DB dependency
│   ├── mealPlanService.ts   # Plan generation logic
│   └── recipeSwapService.ts # Swap logic + over-budget check
├── db/
│   ├── index.ts             # WASM init + OPFS setup
│   ├── migrations.ts        # Schema creation + seed
│   └── queries/
│       ├── nutritionTargets.ts
│       ├── mealPlans.ts
│       └── recipes.ts
├── data/
│   └── recipes-seed.json    # ~40 seeded recipes with ingredients
├── types/
│   └── index.ts             # Shared TypeScript interfaces
├── App.tsx
└── main.tsx

tests/
└── e2e/
    ├── nutrition-targets.spec.ts
    ├── meal-plan-generation.spec.ts
    └── recipe-swap.spec.ts

public/
└── (Vite static assets)
```

**Structure Decision**: Single project (web app). No backend/API split; all data is
local. No `tests/unit/` or `tests/integration/` — Playwright E2E only per user input.

## Complexity Tracking

> No constitution violations. Table not required.
