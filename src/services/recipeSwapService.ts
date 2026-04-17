import { getRecipesByCategory, getRecipeWithIngredients } from '../db/queries/recipes';
import { swapRecipe, getMealPlanRecipeIds } from '../db/queries/mealPlans';
import { recipeMacros, planTotals, isOverBudget } from './macroCalculator';
import { getPlanWithDetails } from './mealPlanService';
import { fetchAndSaveRandomRecipe } from './recipeFetchService';
import type { NutritionTarget, MacroTotals, RecipeWithIngredients, PlanWithDetails, MealPlan } from '../types';

export interface AlternativeRecipe {
  recipe: RecipeWithIngredients;
  macros: MacroTotals;
  delta: MacroTotals;
  wouldExceedBudget: boolean;
  fromWeb?: boolean;
}

async function buildAlternative(
  recipeId: number,
  currentMacros: MacroTotals,
  baseTotals: MacroTotals,
  target: NutritionTarget,
  fromWeb = false
): Promise<AlternativeRecipe | null> {
  const recipe = await getRecipeWithIngredients(recipeId);
  if (!recipe) return null;
  const macros = recipeMacros(recipe);
  const delta: MacroTotals = {
    calories: macros.calories - currentMacros.calories,
    fat: macros.fat - currentMacros.fat,
    carb: macros.carb - currentMacros.carb,
    protein: macros.protein - currentMacros.protein,
    fiber: macros.fiber - currentMacros.fiber,
  };
  const projectedTotals: MacroTotals = {
    calories: baseTotals.calories + macros.calories,
    fat: baseTotals.fat + macros.fat,
    carb: baseTotals.carb + macros.carb,
    protein: baseTotals.protein + macros.protein,
    fiber: baseTotals.fiber + macros.fiber,
  };
  return { recipe, macros, delta, wouldExceedBudget: isOverBudget(projectedTotals, target), fromWeb };
}

export async function fetchWebAlternatives(
  currentRecipeId: number,
  slot: 'lunch' | 'dinner',
  planId: number,
  target: NutritionTarget,
  count = 2
): Promise<AlternativeRecipe[]> {
  const currentRecipe = await getRecipeWithIngredients(currentRecipeId);
  const currentMacros = currentRecipe ? recipeMacros(currentRecipe) : { calories: 0, fat: 0, carb: 0, protein: 0, fiber: 0 };

  const planRows = await getMealPlanRecipeIds(planId);
  const otherDetails = [];
  for (const row of planRows) {
    if (row.recipe_id === currentRecipeId) continue;
    const r = await getRecipeWithIngredients(row.recipe_id);
    if (r) otherDetails.push({ mealPlanRecipeId: row.id, slot: row.slot as 'lunch' | 'dinner', sort_order: row.sort_order, original_recipe_id: row.original_recipe_id, recipe: r, subtotal: recipeMacros(r) });
  }
  const baseTotals = planTotals(otherDetails);

  const results: AlternativeRecipe[] = [];
  const fetches = Array.from({ length: count }, () => fetchAndSaveRandomRecipe(slot));
  const settled = await Promise.allSettled(fetches);

  for (const s of settled) {
    if (s.status !== 'fulfilled') continue;
    const { recipe } = s.value;
    if (recipe.id === currentRecipeId) continue;
    const alt = await buildAlternative(recipe.id, currentMacros, baseTotals, target, true);
    if (alt) results.push(alt);
  }

  return results;
}

export async function getAlternatives(
  currentRecipeId: number,
  slot: 'lunch' | 'dinner',
  planId: number,
  target: NutritionTarget
): Promise<AlternativeRecipe[]> {
  const allRecipes = await getRecipesByCategory(slot);
  const alternatives = allRecipes.filter((r) => r.id !== currentRecipeId);

  const currentRecipe = await getRecipeWithIngredients(currentRecipeId);
  const currentMacros = currentRecipe ? recipeMacros(currentRecipe) : { calories: 0, fat: 0, carb: 0, protein: 0, fiber: 0 };

  // Get plan totals excluding current slot
  const planRows = await getMealPlanRecipeIds(planId);
  const otherSlotDetails = [];
  for (const row of planRows) {
    if (row.recipe_id === currentRecipeId) continue;
    const r = await getRecipeWithIngredients(row.recipe_id);
    if (r) {
      const macros = recipeMacros(r);
      otherSlotDetails.push({
        mealPlanRecipeId: row.id,
        slot: row.slot as 'lunch' | 'dinner',
        sort_order: row.sort_order,
        original_recipe_id: row.original_recipe_id,
        recipe: r,
        subtotal: macros,
      });
    }
  }
  const baseTotals = planTotals(otherSlotDetails);

  const result: AlternativeRecipe[] = [];
  for (const alt of alternatives) {
    const built = await buildAlternative(alt.id, currentMacros, baseTotals, target);
    if (built) result.push(built);
  }

  return result;
}

export async function executeSwap(
  mealPlanRecipeId: number,
  newRecipeId: number,
  plan: MealPlan
): Promise<PlanWithDetails> {
  await swapRecipe(mealPlanRecipeId, newRecipeId);
  return getPlanWithDetails(plan);
}
