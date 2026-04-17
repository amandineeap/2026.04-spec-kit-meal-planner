# 2026.04-spec-kit-meal-planner Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-16

## Active Technologies

- TypeScript 5.x + React 18, Vite 5, `@sqlite.org/sqlite-wasm`, shadcn/ui (canary), (001-athlete-meal-planner)

## Project Structure

```text
src/
├── components/
│   ├── ui/               # shadcn/ui-style components (Button, Input, Card, Badge, Progress, Alert, Table, Sheet)
│   ├── NutritionTargetsForm.tsx
│   ├── MealPlanView.tsx
│   ├── RecipeCard.tsx
│   └── RecipeSwapSheet.tsx
├── pages/
│   ├── TargetsPage.tsx
│   └── MealPlanPage.tsx
├── services/
│   ├── macroCalculator.ts   # Pure functions, no DOM/DB
│   ├── mealPlanService.ts
│   └── recipeSwapService.ts
├── db/
│   ├── index.ts             # SQLite WASM singleton (OPFS)
│   ├── migrations.ts        # Schema + seed runner
│   └── queries/
│       ├── nutritionTargets.ts
│       ├── mealPlans.ts
│       └── recipes.ts
├── data/
│   └── recipes-seed.json    # 11 lunch + 11 dinner recipes
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx

tests/e2e/
├── nutrition-targets.spec.ts
├── meal-plan-generation.spec.ts
└── recipe-swap.spec.ts
```

## Commands

npm run dev          # Start dev server at http://localhost:5173
npm run build        # Production build
npm run test:e2e     # Playwright E2E tests
npx playwright install --with-deps   # First-time Playwright setup

## Code Style

TypeScript 5.x: Follow standard conventions

## Recent Changes

- 001-athlete-meal-planner: Added TypeScript 5.x + React 18, Vite 5, `@sqlite.org/sqlite-wasm`, shadcn/ui (canary),

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
