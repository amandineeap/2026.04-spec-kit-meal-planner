# UI Screen Contracts: Athlete Meal Planner

**Phase 1 output for**: specs/001-athlete-meal-planner/plan.md
**Date**: 2026-04-16

These contracts define what each screen MUST show, what inputs it MUST accept, and what
transitions it MUST support. They are technology-agnostic at the interaction level.

---

## Screen 1: Nutrition Targets

**Route**: `/` (initial screen if no targets saved) or `/targets`

### Displays

- Page title: "Daily Nutrition Targets"
- **Calorie field**: labelled "Daily Calories (kcal)", numeric input, required
- **Macro ratio fields**: three numeric inputs labelled "Fat %", "Carbs %", "Protein %"
- **Derived grams preview** (read-only): shows calculated fat g / carb g / protein g
  as the athlete types, updating live
- **Ratio visual**: a three-segment bar showing the proportional split (fat / carb /
  protein) updating live
- **Save button**: "Save Targets", disabled when values are invalid
- **Validation error region**: inline errors per field + summary if ratios ≠ 100%

### Accepts

| Input | Type | Validation |
|-------|------|------------|
| Daily Calories | Positive integer | Required; > 0 |
| Fat % | Number 0–100 | Required; sum with others = 100 |
| Carbs % | Number 0–100 | Required; sum with others = 100 |
| Protein % | Number 0–100 | Required; sum with others = 100 |

### Transitions

- On valid save → navigate to `/meal-plan`
- If targets already exist → "Generate New Plan" button also shown; clicking navigates
  to `/meal-plan` without saving

---

## Screen 2: Meal Plan

**Route**: `/meal-plan`

### Displays

- Page title: "Today's Meal Plan"
- **Stale banner** (conditional): shown if `is_stale = 1`, offering "Regenerate Plan"
- **Lunch section** heading with slot total (kcal / fat / carb / protein)
- **Dinner section** heading with slot total
- For each recipe in each slot:
  - Recipe name
  - **Ingredient table**: columns — Ingredient | Qty | Unit | Calories | Fat (g) |
    Carbs (g) | Protein (g)
  - Recipe subtotal row
  - "Swap Recipe" button
- **Daily totals bar**: total kcal vs target, total fat g / carb g / protein g vs targets,
  displayed as filled progress bars with numeric labels
- **Over-budget alert** (conditional): shown when daily kcal > target × 1.10

### Transitions

- "Swap Recipe" → opens Recipe Swap overlay (Screen 3) for the selected recipe
- "Regenerate Plan" → generates a new meal plan and refreshes this screen
- Breadcrumb / nav link → `/targets`

---

## Screen 3: Recipe Swap Overlay

**Trigger**: "Swap Recipe" button on any recipe in Screen 2
**Presentation**: Sheet/Dialog overlaying Screen 2

### Displays

- Header: "Swap: {current recipe name}"
- Current recipe summary: slot label, kcal, macros
- **Alternative recipes list**: scrollable, showing for each alternative:
  - Recipe name
  - Macro chips: kcal / fat / carb / protein
  - Delta indicator: `+/-` vs current recipe
  - "Select" button
- **Empty state**: "No alternative recipes available for this slot" when list is empty
- **Over-budget warning chip** on alternatives that would push daily total > target × 1.10

### Accepts

| Action | Effect |
|--------|--------|
| Select alternative | Confirms swap; closes overlay; Screen 2 updates |
| Dismiss overlay (Esc / close button) | Closes overlay; no change to plan |

### Transitions

- On confirm → overlay closes; meal plan screen refreshes affected slot and daily totals
- On dismiss → overlay closes; no state change

---

## Navigation Structure

```
/targets          ←→ /meal-plan
                           │
                     [Swap overlay]
                     (modal, no route change)
```

No authentication screens; single-user, local app.

---

## Component → shadcn/ui Mapping

| UI Element | shadcn Component |
|------------|-----------------|
| Calorie / ratio inputs | `<Input>` (type="number") |
| Macro ratio bar | `<Progress>` (custom three-segment) |
| Save / Generate buttons | `<Button>` (variant="default") |
| Swap Recipe button | `<Button>` (variant="outline") |
| Ingredient table | `<Table>` |
| Swap overlay | `<Sheet>` (side="right") |
| Over-budget warning | `<Alert>` (variant="destructive") |
| Stale plan banner | `<Alert>` (variant="warning") |
| Macro chips | `<Badge>` |
| Validation errors | Inline `<p className="text-destructive">` |
