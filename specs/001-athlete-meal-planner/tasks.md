# Tasks: Athlete Meal Planner

**Input**: Design documents from `specs/001-athlete-meal-planner/`
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, research.md ✅, contracts/ui-screens.md ✅

**Tests**: Playwright E2E tests are included — required per the tech stack (Playwright
specified in plan.md). Tests are written before the implementation code they cover
(Constitution Principle III: Test-First).

**Organization**: Tasks are grouped by user story to enable independent implementation
and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths are included in all descriptions

## Path Conventions

- Single web app project at repository root
- Source: `src/`
- Tests: `tests/e2e/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, tooling, and build configuration

- [x] T001 Scaffold Vite + React + TypeScript project with `npm create vite@latest . -- --template react-ts`
- [x] T002 Install dependencies: `@sqlite.org/sqlite-wasm`, `@tailwindcss/vite`, `tailwindcss`, `react-router-dom`, `playwright`
- [x] T003 [P] Configure Vite in `vite.config.ts` with `@tailwindcss/vite` plugin and COOP/COEP headers for SQLite WASM (`Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`)
- [x] T004 [P] Configure Tailwind v4 in `src/index.css` with `@import "tailwindcss"` and `@theme` block for project colours
- [x] T005 [P] Configure Playwright in `playwright.config.ts` with baseURL `http://localhost:5173`, Chromium browser, test dir `tests/e2e/`
- [x] T006 [P] Create shared TypeScript interfaces in `src/types/index.ts`: `NutritionTarget`, `Recipe`, `Ingredient`, `RecipeIngredient`, `MealPlan`, `MealPlanRecipe`
- [x] T007 [P] Add npm scripts to `package.json`: `dev`, `build`, `preview`, `test:e2e`
- [x] T008 Install shadcn/ui canary via CLI and add components: Input, Button, Card, Badge, Progress, Alert, Table, Sheet

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: SQLite database layer and seed data — MUST complete before any user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Implement SQLite WASM initialisation and OPFS persistence in `src/db/index.ts` (export `getDb(): Promise<SQLiteDB>` singleton)
- [x] T010 Implement database migrations in `src/db/migrations.ts`: create all 5 tables (`nutrition_targets`, `ingredients`, `recipes`, `recipe_ingredients`, `meal_plans`, `meal_plan_recipes`) with correct schema per `data-model.md`
- [x] T011 Create recipe seed data file `src/data/recipes-seed.json` with ≥10 lunch recipes and ≥10 dinner recipes, each with full ingredient lists and macro values per unit
- [x] T012 Implement seed runner in `src/db/migrations.ts` that inserts seed data on first launch (empty DB check) and runs all migrations idempotently
- [x] T013 [P] Implement `src/db/queries/nutritionTargets.ts`: `getActiveTarget()`, `upsertTarget(target)` functions
- [x] T014 [P] Implement `src/db/queries/recipes.ts`: `getRecipesByCategory(category)`, `getRecipeById(id)`, `getRecipeWithIngredients(id)` functions
- [x] T015 [P] Implement `src/db/queries/mealPlans.ts`: `getTodaysPlan()`, `createPlan(nutritionTargetId)`, `markPlanStale(planId)`, `addRecipeToPlan(planId, recipeId, slot)`, `swapRecipe(mealPlanRecipeId, newRecipeId)` functions
- [x] T016 Implement pure macro calculation functions in `src/services/macroCalculator.ts`: `derivedGrams(target)`, `recipeMacros(recipe)`, `planTotals(mealPlanRecipes)`, `isOverBudget(totals, target)` — no DOM or DB dependencies
- [x] T017 Set up React Router in `src/App.tsx` with routes: `/` → `TargetsPage`, `/meal-plan` → `MealPlanPage`; add DB init call on app mount

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Set Daily Nutrition Targets (Priority: P1) 🎯 MVP

**Goal**: Athlete can enter and save calorie target + macro ratios with live gram
preview and validation.

**Independent Test**: Navigate to `/`, enter valid targets, save, refresh page —
saved values must reappear pre-filled.

### Tests for User Story 1 ⚠️ Write FIRST — ensure they FAIL before implementation

- [x] T018 [P] [US1] Write Playwright E2E spec `tests/e2e/nutrition-targets.spec.ts` covering:
  - First-time user sees targets form at `/`
  - Valid target saves and navigates to `/meal-plan`
  - Saved targets persist after page refresh
  - Macro ratios not summing to 100 shows validation error and blocks save
  - Zero/negative calorie input shows validation error and blocks save

### Implementation for User Story 1

- [x] T019 [P] [US1] Build `src/components/NutritionTargetsForm.tsx`: controlled form with calorie input, three ratio inputs (fat/carb/protein %), live gram derivation display, ratio bar using `<Progress>`, inline validation errors using `<Alert>`, submit calls `onSave` prop
- [x] T020 [P] [US1] Build `src/pages/TargetsPage.tsx`: loads active target from DB on mount, renders `<NutritionTargetsForm>`, on save calls `upsertTarget()` then navigates to `/meal-plan`
- [x] T021 [US1] Wire up validation logic in `NutritionTargetsForm.tsx`: block submission when `fat_pct + carb_pct + protein_pct ≠ 100` (±0.01 tolerance) or `calorie_target ≤ 0`; show per-field errors

**Checkpoint**: User Story 1 fully functional — athlete can set and persist targets independently

---

## Phase 4: User Story 2 — Generate Lunch & Dinner Meal Plan (Priority: P1)

**Goal**: Based on saved nutrition targets, app generates and displays a full
lunch-and-dinner plan with per-ingredient macro breakdown and daily totals.

**Independent Test**: With targets saved, navigate to `/meal-plan` — plan shows ≥1
lunch and ≥1 dinner recipe; each recipe lists ingredients with quantity, unit, and
macro columns; daily totals are within ±5% of configured targets.

### Tests for User Story 2 ⚠️ Write FIRST — ensure they FAIL before implementation

- [x] T022 [P] [US2] Write Playwright E2E spec `tests/e2e/meal-plan-generation.spec.ts` covering:
  - Plan shows at least one lunch and one dinner after saving targets
  - Each recipe shows ingredient table with Ingredient, Qty, Unit, Calories, Fat, Carbs, Protein columns
  - Daily summary totals are present and within ±5% of target
  - Empty recipe library shows informative message
  - Stale banner shown and "Regenerate Plan" works when targets are changed

### Implementation for User Story 2

- [x] T023 [P] [US2] Implement `src/services/mealPlanService.ts`: `generatePlan(nutritionTarget)` — selects one lunch and one dinner recipe from seed library, creates a `meal_plans` row and associated `meal_plan_recipes` rows; `getPlanWithDetails(planId)` — fetches plan with joined recipe + ingredient + macro data
- [x] T024 [P] [US2] Build `src/components/RecipeCard.tsx`: displays recipe name, ingredient `<Table>` (Ingredient / Qty / Unit / Cal / Fat / Carbs / Protein), recipe subtotal row, "Swap Recipe" button (emits `onSwap` prop)
- [x] T025 [US2] Build `src/components/MealPlanView.tsx`: renders lunch section and dinner section each with slot totals; renders `<RecipeCard>` for each recipe in slot; renders daily totals bar with `<Progress>` per macro; renders `<Alert>` over-budget warning when `isOverBudget` is true; renders stale banner with "Regenerate" action
- [x] T026 [US2] Build `src/pages/MealPlanPage.tsx`: on mount loads today's plan (or generates one if none exists); passes plan data to `<MealPlanView>`; handles "Regenerate" by calling `generatePlan()` and refreshing state

**Checkpoint**: User Stories 1 AND 2 both independently functional

---

## Phase 5: User Story 3 — Swap a Recipe (Priority: P2)

**Goal**: Athlete can replace any recipe in the plan with an alternative; plan and
daily totals update immediately.

**Independent Test**: With a plan generated, click "Swap Recipe" on any recipe — swap
sheet opens with alternatives; select one; plan updates and daily totals recalculate
correctly.

### Tests for User Story 3 ⚠️ Write FIRST — ensure they FAIL before implementation

- [x] T027 [P] [US3] Write Playwright E2E spec `tests/e2e/recipe-swap.spec.ts` covering:
  - Clicking "Swap Recipe" opens the swap sheet with alternative recipes listed
  - Each alternative shows name, macros, and delta vs current recipe
  - Selecting an alternative closes the sheet and updates the plan
  - Daily macro totals update correctly after swap
  - Over-budget warning chip shown on alternatives that exceed target × 1.10
  - "No alternatives available" empty state shown when library has no other recipes for slot

### Implementation for User Story 3

- [x] T028 [P] [US3] Implement `src/services/recipeSwapService.ts`: `getAlternatives(currentRecipeId, slot, planId)` — returns recipes in the same slot excluding the current one, with delta macros; `executeSwap(mealPlanRecipeId, newRecipeId)` — updates `meal_plan_recipes` row, sets `original_recipe_id`, returns updated plan
- [x] T029 [P] [US3] Build `src/components/RecipeSwapSheet.tsx`: `<Sheet>` component listing alternative recipes with macro chips (`<Badge>`), delta indicators, over-budget warning chip, "Select" buttons, empty state message; emits `onSelect(recipeId)` and `onClose`
- [x] T030 [US3] Wire swap flow in `MealPlanPage.tsx`: on `onSwap` from `<RecipeCard>`, open `<RecipeSwapSheet>` for that recipe; on `onSelect`, call `executeSwap()` then refresh plan state; on `onClose`, dismiss sheet

**Checkpoint**: All three user stories independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements affecting multiple stories, UX polish, validation

- [x] T031 [P] Add `window.__db` test hook in `src/db/index.ts` gated by `import.meta.env.VITE_TEST_MODE === 'true'` for Playwright test seeding
- [ ] T032 [P] Add Playwright fixture in `tests/e2e/fixtures.ts` that seeds the DB via `window.__db` before each test (clean state per test)
- [x] T033 [P] Add stale plan detection in `src/pages/MealPlanPage.tsx`: listen for nutrition target changes and call `markPlanStale(planId)` when targets are updated
- [x] T034 [P] Add loading states and skeleton loaders to `MealPlanPage.tsx` and `TargetsPage.tsx` for async DB operations
- [x] T035 [P] Add error boundary in `src/App.tsx` with fallback UI for SQLite WASM init failure (e.g., browser without OPFS support)
- [ ] T036 Run quickstart.md validation checklist and fix any deviations
- [ ] T037 [P] Update `CLAUDE.md` with final project structure and any implementation notes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Phase 2
- **User Story 2 (Phase 4)**: Depends on Phase 2; integrates with US1 outputs but independently testable
- **User Story 3 (Phase 5)**: Depends on Phase 2 + Phase 4 (needs a plan to swap within)
- **Polish (Phase 6)**: Depends on all story phases

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- DB queries before services
- Services before components
- Components before pages
- Core implementation before integration

### Parallel Opportunities

- T003, T004, T005, T006, T007 (Phase 1) — all parallel
- T013, T014, T015, T016 (Phase 2 query layer) — all parallel once T009/T010/T011/T012 complete
- T018, T019, T020 (Phase 3) — test and component can be written in parallel
- T022, T023, T024 (Phase 4) — test and service/component can be written in parallel
- T027, T028, T029 (Phase 5) — test and service/component can be written in parallel
- T031–T037 (Phase 6) — all parallel

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: US1 — targets form
4. Complete Phase 4: US2 — meal plan generation
5. **STOP and VALIDATE**: Can athlete configure targets and see a full macro-broken-down plan?
6. Demo / review before proceeding to swap feature

### Incremental Delivery

1. Setup + Foundational → DB and services ready
2. US1 → Athlete can set targets ✓ (independently useful)
3. US2 → Athlete sees full meal plan with macros ✓ (core MVP)
4. US3 → Athlete can swap recipes ✓ (personalisation)
5. Polish → Error handling, loading states, test fixtures

---

## Notes

- `[P]` tasks operate on different files with no blocking dependencies
- `[US#]` label maps each task to its user story for traceability
- Tests MUST be written first and confirmed failing before implementation starts (Principle III)
- Commit after each checkpoint (or use `/speckit.git.commit`)
- Stop at each Checkpoint to validate the story independently before continuing
