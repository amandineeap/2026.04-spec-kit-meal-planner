# Data Model: Athlete Meal Planner

**Phase 1 output for**: specs/001-athlete-meal-planner/plan.md
**Date**: 2026-04-16

## Entity Relationship Overview

```
NutritionTarget (1) ──── (many) MealPlan
MealPlan (1) ──── (many) MealPlanRecipe
MealPlanRecipe (many) ──── (1) Recipe
Recipe (1) ──── (many) RecipeIngredient
RecipeIngredient (many) ──── (1) Ingredient
MealPlanRecipe ──── (0..1) RecipeSwap (the replaced recipe)
```

---

## SQLite Schema

### `nutrition_targets`

Stores the athlete's single active nutrition configuration. Only one active row
is kept; updates overwrite it.

| Column         | Type    | Constraints                     | Notes                        |
|----------------|---------|----------------------------------|------------------------------|
| id             | INTEGER | PRIMARY KEY AUTOINCREMENT        |                              |
| calorie_target | INTEGER | NOT NULL, CHECK (value > 0)      | Daily kilocalories            |
| fat_pct        | REAL    | NOT NULL, CHECK (0 < fat_pct)    | Percentage 0–100              |
| carb_pct       | REAL    | NOT NULL, CHECK (0 < carb_pct)   | Percentage 0–100              |
| protein_pct    | REAL    | NOT NULL, CHECK (0 < protein_pct)| Percentage 0–100              |
| created_at     | TEXT    | NOT NULL DEFAULT (datetime())    | ISO 8601                      |
| updated_at     | TEXT    | NOT NULL DEFAULT (datetime())    | ISO 8601                      |

**Validation rule**: `fat_pct + carb_pct + protein_pct = 100` enforced at application
layer (SQLite CHECK constraints cannot reference multiple columns cleanly).

**Derived (not stored)**:
- `fat_grams = (calorie_target × fat_pct / 100) / 9`
- `carb_grams = (calorie_target × carb_pct / 100) / 4`
- `protein_grams = (calorie_target × protein_pct / 100) / 4`

---

### `ingredients`

Master ingredient list. Part of seed data.

| Column       | Type    | Constraints              | Notes                              |
|--------------|---------|--------------------------|-------------------------------------|
| id           | INTEGER | PRIMARY KEY AUTOINCREMENT|                                     |
| name         | TEXT    | NOT NULL, UNIQUE         | e.g., "Chicken Breast"              |
| unit         | TEXT    | NOT NULL                 | e.g., "g", "ml", "piece"           |
| calories_per_unit | REAL | NOT NULL, CHECK (≥ 0) | kcal per 1 unit                    |
| fat_per_unit      | REAL | NOT NULL, CHECK (≥ 0) | grams fat per 1 unit               |
| carb_per_unit     | REAL | NOT NULL, CHECK (≥ 0) | grams carbohydrate per 1 unit      |
| protein_per_unit  | REAL | NOT NULL, CHECK (≥ 0) | grams protein per 1 unit           |

---

### `recipes`

Named dishes with a meal-slot category.

| Column      | Type    | Constraints                          | Notes                           |
|-------------|---------|---------------------------------------|---------------------------------|
| id          | INTEGER | PRIMARY KEY AUTOINCREMENT             |                                 |
| name        | TEXT    | NOT NULL, UNIQUE                      | e.g., "Grilled Salmon Bowl"     |
| category    | TEXT    | NOT NULL, CHECK IN ('lunch','dinner') | Meal slot                       |
| description | TEXT    |                                       | Optional short description      |

---

### `recipe_ingredients`

Join table linking recipes to ingredients with per-recipe quantities.

| Column        | Type    | Constraints                    | Notes                           |
|---------------|---------|----------------------------------|----------------------------------|
| id            | INTEGER | PRIMARY KEY AUTOINCREMENT        |                                  |
| recipe_id     | INTEGER | NOT NULL, FOREIGN KEY (recipes)  |                                  |
| ingredient_id | INTEGER | NOT NULL, FOREIGN KEY (ingredients) |                               |
| quantity      | REAL    | NOT NULL, CHECK (> 0)            | In `ingredient.unit` units       |

**Derived per row**:
- `row_calories = quantity × ingredient.calories_per_unit`
- `row_fat = quantity × ingredient.fat_per_unit`
- `row_carb = quantity × ingredient.carb_per_unit`
- `row_protein = quantity × ingredient.protein_per_unit`

---

### `meal_plans`

One row per generated daily plan.

| Column               | Type    | Constraints                           | Notes                     |
|----------------------|---------|----------------------------------------|---------------------------|
| id                   | INTEGER | PRIMARY KEY AUTOINCREMENT              |                           |
| nutrition_target_id  | INTEGER | NOT NULL, FOREIGN KEY (nutrition_targets) | Snapshot reference     |
| plan_date            | TEXT    | NOT NULL DEFAULT (date())              | ISO 8601 date             |
| created_at           | TEXT    | NOT NULL DEFAULT (datetime())          |                           |
| is_stale             | INTEGER | NOT NULL DEFAULT 0                     | 1 if targets changed      |

---

### `meal_plan_recipes`

Which recipes are included in a meal plan and in which slot.

| Column           | Type    | Constraints                          | Notes                         |
|------------------|---------|---------------------------------------|-------------------------------|
| id               | INTEGER | PRIMARY KEY AUTOINCREMENT             |                               |
| meal_plan_id     | INTEGER | NOT NULL, FOREIGN KEY (meal_plans)    |                               |
| recipe_id        | INTEGER | NOT NULL, FOREIGN KEY (recipes)       | Current (possibly swapped) recipe |
| slot             | TEXT    | NOT NULL, CHECK IN ('lunch','dinner') |                               |
| sort_order       | INTEGER | NOT NULL DEFAULT 0                    | Display order within slot     |
| original_recipe_id | INTEGER | FOREIGN KEY (recipes)               | Set when a swap has occurred  |

**State**: If `original_recipe_id IS NOT NULL`, this slot has been swapped at least once.

---

## State Transitions

### MealPlan `is_stale` flag

```
Generated (is_stale=0)
    │
    ├─ [nutrition targets changed] → Stale (is_stale=1)
    │       └─ [user regenerates] → Generated (new row, is_stale=0)
    │
    └─ [recipe swapped] → stays Generated (is_stale unchanged)
```

### Recipe Swap within MealPlanRecipe

```
Original (original_recipe_id = NULL)
    │
    └─ [user swaps] → Swapped (original_recipe_id = previous recipe_id,
                                recipe_id = new recipe_id)
```

---

## Key Validation Rules (Application Layer)

| Rule | Entities | Condition |
|------|----------|-----------|
| Macro ratios sum to 100 | NutritionTarget | `fat_pct + carb_pct + protein_pct = 100` (±0.01 float tolerance) |
| Positive calorie target | NutritionTarget | `calorie_target > 0` |
| Swap over-budget warning | MealPlan | New plan total > `calorie_target × 1.10` triggers UI warning |
| Plan has at least one lunch and one dinner | MealPlan | Enforced at generation time |
