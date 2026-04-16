# Feature Specification: Athlete Meal Planner

**Feature Branch**: `001-athlete-meal-planner`
**Created**: 2026-04-16
**Status**: Draft
**Input**: User description: "Build an application that creates lunch and dinner meal plans for an athlete tracking their calories, with fields to enter the macronutrients daily total and fat vs carb vs protein ratios, list out ingredients and quantities and macros accordingly and add an ability to swap recipes for new ones"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set Daily Nutrition Targets (Priority: P1)

An athlete opens the app and configures their daily calorie goal alongside their
preferred macronutrient split (fat / carbohydrate / protein percentages). Once
saved, these targets serve as the basis for all meal plan generation.

**Why this priority**: Without nutrition targets there is nothing to plan against —
every other feature depends on this data being set.

**Independent Test**: Can be fully tested by navigating to the "Nutrition Targets"
screen, entering a calorie total and macro ratios, saving, and verifying the values
are persisted and displayed correctly on subsequent visits.

**Acceptance Scenarios**:

1. **Given** the athlete has not yet set targets, **When** they open the app for
   the first time, **Then** they are prompted to enter a daily calorie total and
   macro ratios before proceeding.
2. **Given** the athlete has saved targets, **When** they return to the targets
   screen, **Then** their previously saved values are pre-filled and editable.
3. **Given** the athlete enters a macro ratio where fat + carb + protein ≠ 100%,
   **When** they attempt to save, **Then** the app displays a validation error and
   prevents saving until ratios sum to 100%.
4. **Given** the athlete enters a calorie total of zero or a negative number,
   **When** they attempt to save, **Then** the app displays an error requiring a
   positive calorie value.

---

### User Story 2 - Generate Lunch & Dinner Meal Plan (Priority: P1)

Based on the athlete's saved nutrition targets, the app generates a daily meal plan
covering lunch and dinner. Each meal lists its constituent recipes, with each recipe
broken down by ingredients, quantities, and per-ingredient macros. The full-day
totals for calories and macros are shown alongside the plan.

**Why this priority**: This is the core value proposition of the application —
translating targets into an actionable eating plan.

**Independent Test**: Can be fully tested by setting nutrition targets (P1 US1),
generating a plan, and verifying that the displayed meals, ingredients, quantities,
and macros are present and that the summed daily totals match the configured targets
(within a reasonable tolerance).

**Acceptance Scenarios**:

1. **Given** the athlete has set nutrition targets, **When** they request a meal
   plan for the day, **Then** the app displays a lunch meal and a dinner meal, each
   with a list of recipes.
2. **Given** a generated meal plan, **When** the athlete views a recipe, **Then**
   they see every ingredient with its quantity (e.g., 150 g chicken breast) and the
   calories, fat, carbohydrate, and protein values for that ingredient.
3. **Given** a generated meal plan, **When** the athlete views the daily summary,
   **Then** the total calories and macro grams match the athlete's configured targets
   (within ±5% tolerance to account for rounding).
4. **Given** no recipes exist in the system's library, **When** the athlete requests
   a plan, **Then** the app displays an informative message explaining no recipes are
   available.

---

### User Story 3 - Swap a Recipe in the Meal Plan (Priority: P2)

The athlete can replace any recipe in their current lunch or dinner plan with an
alternative recipe from the library. The plan updates immediately to reflect the
new recipe's ingredients, quantities, and macros, and the daily totals are
recalculated accordingly.

**Why this priority**: Swapping recipes is a key personalisation feature that
prevents the athlete from being locked into a single plan, but the core plan must
work first (P1).

**Independent Test**: Can be fully tested by generating a meal plan, selecting a
recipe to swap, choosing a replacement from the available alternatives, and
verifying that the plan reflects the new recipe and that daily macro totals update
correctly.

**Acceptance Scenarios**:

1. **Given** a generated meal plan, **When** the athlete selects the "Swap Recipe"
   action on any recipe, **Then** they see a list of alternative recipes from the
   library that fit within the remaining daily macro budget.
2. **Given** the athlete selects a replacement recipe, **When** the swap is
   confirmed, **Then** the plan replaces the old recipe with the new one, updates
   ingredient details, and recalculates daily macro totals.
3. **Given** the athlete swaps a recipe, **When** the new recipe causes the daily
   calorie total to exceed the target by more than 10%, **Then** the app displays a
   warning but still allows the swap.
4. **Given** no alternative recipes are available for a meal slot, **When** the
   athlete selects "Swap Recipe", **Then** the app communicates that no alternatives
   are currently available.

---

### Edge Cases

- What happens when macro ratios are changed after a plan has already been
  generated? (Plan should be marked stale / regeneration prompted.)
- How does the app handle recipes whose ingredient macro data is incomplete or
  missing?
- What if the athlete's calorie target is very low (e.g., < 800 kcal/day) and no
  single recipe combination fits within that budget?
- What happens when the athlete has only one recipe available for a meal — can it
  still be "swapped"?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST allow the athlete to enter and save a daily calorie target
  as a positive integer (kilocalories).
- **FR-002**: The app MUST allow the athlete to enter and save macronutrient ratios
  for fat, carbohydrate, and protein as percentages that MUST sum to exactly 100%.
- **FR-003**: The app MUST calculate and display the gram targets for each
  macronutrient derived from the calorie total and ratio settings.
- **FR-004**: The app MUST generate a daily meal plan containing at least one lunch
  meal and one dinner meal based on the saved nutrition targets.
- **FR-005**: Each meal in the plan MUST list its recipes with the following
  per-ingredient data: ingredient name, quantity with unit, calories, fat (g),
  carbohydrate (g), and protein (g).
- **FR-006**: The app MUST display a daily summary showing total calories, total fat,
  total carbohydrate, and total protein across all meals.
- **FR-007**: The app MUST allow the athlete to swap any recipe in the current plan
  with an alternative from the recipe library.
- **FR-008**: After a recipe swap the app MUST recalculate and update all affected
  macro totals immediately.
- **FR-009**: The app MUST prevent saving nutrition targets with invalid values
  (non-positive calorie total, macro ratios not summing to 100%).
- **FR-010**: The app MUST display a warning when a recipe swap causes the daily
  calorie total to exceed the athlete's target by more than 10%.

### Key Entities

- **NutritionTarget**: The athlete's configured daily calorie goal and fat / carb /
  protein percentage ratios; derived gram targets for each macro.
- **Recipe**: A named dish belonging to a meal category (lunch or dinner) with a
  list of ingredients and aggregate macro values.
- **Ingredient**: A food item with a name, standard unit of measure, quantity used
  in a specific recipe, and per-unit macro values (calories, fat, carb, protein).
- **MealPlan**: A single day's plan composed of one or more lunch recipes and one
  or more dinner recipes; linked to a specific NutritionTarget snapshot.
- **RecipeSwap**: An event recording that a recipe was replaced within a MealPlan,
  referencing the original and replacement Recipe.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An athlete can configure daily nutrition targets and generate a full
  lunch-and-dinner meal plan in under 2 minutes from first opening the app.
- **SC-002**: Generated meal plans display accurate macro totals that match the
  athlete's targets within ±5% tolerance across all test cases.
- **SC-003**: Recipe swap completes and the plan updates (including recalculated
  totals) within 3 seconds of the athlete confirming the swap.
- **SC-004**: 90% of test users can successfully generate their first meal plan
  without any assistance or help documentation.
- **SC-005**: All validation errors (invalid calorie input, macro ratios not summing
  to 100%) are surfaced before the athlete can proceed, with zero silent failures.

## Assumptions

- A single athlete user is supported per installation; multi-user accounts and
  profiles are out of scope for this version.
- Breakfast and snack meals are out of scope; only lunch and dinner are planned.
- The recipe library is pre-populated with a curated set of recipes; athlete-created
  custom recipes are out of scope for this version.
- Ingredient macro data (calories, fat, carb, protein per unit) is provided as part
  of the recipe library data and assumed to be accurate.
- The app operates in a single currency of measurement — metric units (grams,
  millilitres, kilocalories) are used throughout.
- Internet connectivity is not required for core meal planning functionality;
  the app works fully offline with locally stored data.
- No dietary restriction filtering (vegan, gluten-free, etc.) is in scope for this
  version; athletes select from the full recipe library.
