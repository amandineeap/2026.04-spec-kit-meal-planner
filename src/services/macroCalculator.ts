import type { NutritionTarget, RecipeWithIngredients, MacroTotals, DerivedGrams, MealPlanRecipeDetail } from '../types';

export function derivedGrams(target: Pick<NutritionTarget, 'calorie_target' | 'fat_pct' | 'carb_pct' | 'protein_pct' | 'fiber_pct'>): DerivedGrams {
  return {
    fat_g:     (target.calorie_target * target.fat_pct     / 100) / 9,
    carb_g:    (target.calorie_target * target.carb_pct    / 100) / 4,
    protein_g: (target.calorie_target * target.protein_pct / 100) / 4,
    fiber_g:   (target.calorie_target * target.fiber_pct   / 100) / 2, // fiber ≈ 2 kcal/g
  };
}

export function recipeMacros(recipe: RecipeWithIngredients): MacroTotals {
  // Edamam totals are authoritative when present — use them directly.
  if (recipe.edamam_calories != null) {
    return {
      calories: recipe.edamam_calories,
      fat: recipe.edamam_fat ?? 0,
      carb: recipe.edamam_carb ?? 0,
      protein: recipe.edamam_protein ?? 0,
      fiber: recipe.edamam_fiber ?? 0,
    };
  }
  return recipe.ingredients.reduce(
    (acc, ing) => ({
      calories: acc.calories + ing.row_calories,
      fat: acc.fat + ing.row_fat,
      carb: acc.carb + ing.row_carb,
      protein: acc.protein + ing.row_protein,
      fiber: acc.fiber + ing.row_fiber,
    }),
    { calories: 0, fat: 0, carb: 0, protein: 0, fiber: 0 }
  );
}

export function planTotals(mealPlanRecipes: MealPlanRecipeDetail[]): MacroTotals {
  return mealPlanRecipes.reduce(
    (acc, mpr) => ({
      calories: acc.calories + mpr.subtotal.calories,
      fat: acc.fat + mpr.subtotal.fat,
      carb: acc.carb + mpr.subtotal.carb,
      protein: acc.protein + mpr.subtotal.protein,
      fiber: acc.fiber + mpr.subtotal.fiber,
    }),
    { calories: 0, fat: 0, carb: 0, protein: 0, fiber: 0 }
  );
}

export function isOverBudget(totals: MacroTotals, target: Pick<NutritionTarget, 'calorie_target'>): boolean {
  return totals.calories > target.calorie_target * 1.10;
}
