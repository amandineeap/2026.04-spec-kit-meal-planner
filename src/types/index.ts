export interface NutritionTarget {
  id: number;
  calorie_target: number;
  fat_pct: number;
  carb_pct: number;
  protein_pct: number;
  fiber_pct: number;
  created_at: string;
  updated_at: string;
}

export interface Ingredient {
  id: number;
  name: string;
  unit: string;
  calories_per_unit: number;
  fat_per_unit: number;
  carb_per_unit: number;
  protein_per_unit: number;
  fiber_per_unit: number;
}

export interface Recipe {
  id: number;
  name: string;
  category: 'lunch' | 'dinner';
  description?: string;
  // Edamam-sourced totals (per serving). When present, used as the recipe total
  // instead of summing per-ingredient rows.
  edamam_calories: number | null;
  edamam_fat: number | null;
  edamam_carb: number | null;
  edamam_protein: number | null;
  edamam_fiber: number | null;
}

export interface RecipeIngredient {
  id: number;
  recipe_id: number;
  ingredient_id: number;
  quantity: number;
  // joined fields
  ingredient_name?: string;
  unit?: string;
  calories_per_unit?: number;
  fat_per_unit?: number;
  carb_per_unit?: number;
  protein_per_unit?: number;
  fiber_per_unit?: number;
}

export interface RecipeWithIngredients extends Recipe {
  ingredients: RecipeIngredientDetail[];
}

export interface RecipeIngredientDetail {
  id: number;
  recipe_id: number;
  ingredient_id: number;
  quantity: number;
  name: string;
  unit: string;
  calories_per_unit: number;
  fat_per_unit: number;
  carb_per_unit: number;
  protein_per_unit: number;
  fiber_per_unit: number;
  // derived
  row_calories: number;
  row_fat: number;
  row_carb: number;
  row_protein: number;
  row_fiber: number;
}

export interface MealPlan {
  id: number;
  nutrition_target_id: number;
  plan_date: string;
  created_at: string;
  is_stale: number;
}

export interface MealPlanRecipe {
  id: number;
  meal_plan_id: number;
  recipe_id: number;
  slot: 'lunch' | 'dinner';
  sort_order: number;
  original_recipe_id: number | null;
  // joined
  recipe?: RecipeWithIngredients;
}

export interface MacroTotals {
  calories: number;
  fat: number;
  carb: number;
  protein: number;
  fiber: number;
}

export interface DerivedGrams {
  fat_g: number;
  carb_g: number;
  protein_g: number;
  fiber_g: number;
}

export interface PlanWithDetails {
  plan: MealPlan;
  lunchRecipes: MealPlanRecipeDetail[];
  dinnerRecipes: MealPlanRecipeDetail[];
  totals: MacroTotals;
}

export interface MealPlanRecipeDetail {
  mealPlanRecipeId: number;
  slot: 'lunch' | 'dinner';
  sort_order: number;
  original_recipe_id: number | null;
  recipe: RecipeWithIngredients;
  subtotal: MacroTotals;
}
