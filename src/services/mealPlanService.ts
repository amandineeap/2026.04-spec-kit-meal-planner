import { getRecipesByCategory, getRecipeWithIngredients } from '../db/queries/recipes';
import { createPlan, addRecipeToPlan, getMealPlanRecipeIds } from '../db/queries/mealPlans';
import { fetchAndSaveRandomRecipe } from './recipeFetchService';
import { recipeMacros, planTotals } from './macroCalculator';
import type { NutritionTarget, PlanWithDetails, MealPlanRecipeDetail, MealPlan, Recipe } from '../types';

async function getOrFetchRecipeForSlot(slot: 'lunch' | 'dinner'): Promise<Recipe> {
  const local = await getRecipesByCategory(slot);
  if (local.length > 0) {
    return local[Math.floor(Math.random() * local.length)];
  }
  // No local recipes — fetch one from Edamam and cache it
  const { recipe } = await fetchAndSaveRandomRecipe(slot);
  return recipe;
}

export async function generatePlan(target: NutritionTarget): Promise<PlanWithDetails> {
  const [lunch, dinner] = await Promise.all([
    getOrFetchRecipeForSlot('lunch'),
    getOrFetchRecipeForSlot('dinner'),
  ]);

  const plan = await createPlan(target.id);
  await addRecipeToPlan(plan.id, lunch.id, 'lunch', 0);
  await addRecipeToPlan(plan.id, dinner.id, 'dinner', 0);

  return getPlanWithDetails(plan);
}

export async function getPlanWithDetails(plan: MealPlan): Promise<PlanWithDetails> {
  const mealPlanRecipeRows = await getMealPlanRecipeIds(plan.id);

  const allDetails: MealPlanRecipeDetail[] = [];

  for (const row of mealPlanRecipeRows) {
    const recipe = await getRecipeWithIngredients(row.recipe_id);
    if (!recipe) continue;
    const subtotal = recipeMacros(recipe);
    allDetails.push({
      mealPlanRecipeId: row.id,
      slot: row.slot as 'lunch' | 'dinner',
      sort_order: row.sort_order,
      original_recipe_id: row.original_recipe_id,
      recipe,
      subtotal,
    });
  }

  const lunchRecipes = allDetails.filter((d) => d.slot === 'lunch');
  const dinnerRecipes = allDetails.filter((d) => d.slot === 'dinner');
  const totals = planTotals(allDetails);

  return { plan, lunchRecipes, dinnerRecipes, totals };
}
