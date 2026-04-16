# Quickstart: Athlete Meal Planner

**How to run and validate the app from scratch**
**Date**: 2026-04-16

## Prerequisites

- Node.js ≥ 20
- npm ≥ 10
- A modern browser (Chrome 119+, Firefox 119+, Safari 17+ for OPFS support)

## 1. Install dependencies

```bash
npm install
```

## 2. Start the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> **Note**: The app requires `Cross-Origin-Opener-Policy` and
> `Cross-Origin-Embedder-Policy` headers (set in `vite.config.ts`) for SQLite WASM
> to work. These are only active on the Vite dev server and the production build
> server — do not serve the `dist/` folder with a plain static file server without
> adding the headers.

## 3. First-run experience

1. You will be redirected to the **Nutrition Targets** screen.
2. Enter a daily calorie goal (e.g., 2500) and macro ratios (e.g., Fat 30 / Carbs 45
   / Protein 25).
3. Click **Save Targets**. The app navigates to the **Meal Plan** screen.
4. A lunch and a dinner are generated automatically from the seed recipe library.
5. Expand any recipe to see the ingredient breakdown with macros.
6. Click **Swap Recipe** on any recipe to open the swap overlay and select an
   alternative.

## 4. Run E2E tests

```bash
npx playwright install --with-deps   # first time only
npm run test:e2e
```

Tests run in headless Chromium by default. To watch in a headed browser:

```bash
npm run test:e2e -- --headed
```

Individual test files:
```bash
npx playwright test tests/e2e/nutrition-targets.spec.ts
npx playwright test tests/e2e/meal-plan-generation.spec.ts
npx playwright test tests/e2e/recipe-swap.spec.ts
```

## 5. Build for production

```bash
npm run build
```

Output is in `dist/`. Serve it behind a server that sets:
```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

## 6. Validation checklist (post-build)

- [ ] Nutrition targets can be saved and survive a page refresh
- [ ] Macro gram derivations are correct (fat: cal×%/9, carb/protein: cal×%/4)
- [ ] Meal plan shows at least one lunch and one dinner recipe
- [ ] Each recipe lists all ingredients with quantity, unit, and macro columns
- [ ] Daily totals match the entered targets within ±5%
- [ ] Swapping a recipe updates the plan and recalculates daily totals
- [ ] Over-budget warning appears when daily kcal > target × 1.10
- [ ] All Playwright tests pass
