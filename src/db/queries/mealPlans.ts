import { getDb } from '../index';
import type { MealPlan } from '../../types';

export async function getTodaysPlan(): Promise<MealPlan | null> {
  const db = await getDb();
  const today = new Date().toISOString().split('T')[0];
  const row = db.selectObject(
    'SELECT * FROM meal_plans WHERE plan_date = ? ORDER BY created_at DESC LIMIT 1',
    [today]
  ) as MealPlan | undefined;
  return row ?? null;
}

export async function createPlan(nutritionTargetId: number): Promise<MealPlan> {
  const db = await getDb();
  const today = new Date().toISOString().split('T')[0];
  db.exec({
    sql: `INSERT INTO meal_plans (nutrition_target_id, plan_date) VALUES (?, ?)`,
    bind: [nutritionTargetId, today],
  });
  const plan = db.selectObject(
    'SELECT * FROM meal_plans ORDER BY id DESC LIMIT 1'
  ) as MealPlan;
  return plan;
}

export async function markPlanStale(planId: number): Promise<void> {
  const db = await getDb();
  db.exec({
    sql: 'UPDATE meal_plans SET is_stale = 1 WHERE id = ?',
    bind: [planId],
  });
}

export async function addRecipeToPlan(
  planId: number,
  recipeId: number,
  slot: 'lunch' | 'dinner',
  sortOrder = 0
): Promise<void> {
  const db = await getDb();
  db.exec({
    sql: `INSERT INTO meal_plan_recipes (meal_plan_id, recipe_id, slot, sort_order) VALUES (?, ?, ?, ?)`,
    bind: [planId, recipeId, slot, sortOrder],
  });
}

export async function swapRecipe(
  mealPlanRecipeId: number,
  newRecipeId: number
): Promise<void> {
  const db = await getDb();
  // Get current recipe_id to store as original
  const current = db.selectObject(
    'SELECT recipe_id, original_recipe_id FROM meal_plan_recipes WHERE id = ?',
    [mealPlanRecipeId]
  ) as { recipe_id: number; original_recipe_id: number | null } | undefined;

  if (!current) throw new Error('MealPlanRecipe not found');

  const originalId = current.original_recipe_id ?? current.recipe_id;

  db.exec({
    sql: `UPDATE meal_plan_recipes SET recipe_id = ?, original_recipe_id = ? WHERE id = ?`,
    bind: [newRecipeId, originalId, mealPlanRecipeId],
  });
}

/**
 * Replace the first recipe in a specific slot with a new recipe.
 * Used after fetching a new recipe from the API to slot it directly into the plan.
 */
export async function replaceSlotRecipe(
  planId: number,
  slot: 'lunch' | 'dinner',
  newRecipeId: number
): Promise<void> {
  const db = await getDb();
  // Find the first meal_plan_recipe in this slot
  const existing = db.selectObject(
    'SELECT id, recipe_id FROM meal_plan_recipes WHERE meal_plan_id = ? AND slot = ? ORDER BY sort_order LIMIT 1',
    [planId, slot]
  ) as { id: number; recipe_id: number } | undefined;

  if (existing) {
    // Swap it in place (preserves original_recipe_id tracking)
    const originalId = existing.recipe_id;
    db.exec({
      sql: `UPDATE meal_plan_recipes SET recipe_id = ?, original_recipe_id = ? WHERE id = ?`,
      bind: [newRecipeId, originalId, existing.id],
    });
  } else {
    // Slot was empty — add the recipe
    await addRecipeToPlan(planId, newRecipeId, slot, 0);
  }
}

export async function getMealPlanRecipeIds(planId: number): Promise<Array<{ id: number; recipe_id: number; slot: string; sort_order: number; original_recipe_id: number | null }>> {
  const db = await getDb();
  return db.selectObjects(
    'SELECT * FROM meal_plan_recipes WHERE meal_plan_id = ? ORDER BY slot, sort_order',
    [planId]
  ) as Array<{ id: number; recipe_id: number; slot: string; sort_order: number; original_recipe_id: number | null }>;
}
