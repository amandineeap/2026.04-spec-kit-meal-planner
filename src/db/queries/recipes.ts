import { getDb } from '../index';
import type { Recipe, RecipeWithIngredients, RecipeIngredientDetail } from '../../types';

export async function getRecipesByCategory(category: 'lunch' | 'dinner'): Promise<Recipe[]> {
  const db = await getDb();
  const rows = db.selectObjects(
    'SELECT * FROM recipes WHERE category = ?',
    [category]
  ) as Recipe[];
  return rows;
}

export async function getRecipeById(id: number): Promise<Recipe | null> {
  const db = await getDb();
  const row = db.selectObject('SELECT * FROM recipes WHERE id = ?', [id]) as Recipe | undefined;
  return row ?? null;
}

export async function getRecipeWithIngredients(id: number): Promise<RecipeWithIngredients | null> {
  const db = await getDb();

  const recipe = db.selectObject('SELECT * FROM recipes WHERE id = ?', [id]) as Recipe | undefined;
  if (!recipe) return null;

  const ingredients = db.selectObjects(
    `SELECT
      ri.id, ri.recipe_id, ri.ingredient_id, ri.quantity,
      i.name, i.unit,
      i.calories_per_unit, i.fat_per_unit, i.carb_per_unit, i.protein_per_unit, i.fiber_per_unit,
      ROUND(ri.quantity * i.calories_per_unit, 2) as row_calories,
      ROUND(ri.quantity * i.fat_per_unit, 2) as row_fat,
      ROUND(ri.quantity * i.carb_per_unit, 2) as row_carb,
      ROUND(ri.quantity * i.protein_per_unit, 2) as row_protein,
      ROUND(ri.quantity * i.fiber_per_unit, 2) as row_fiber
    FROM recipe_ingredients ri
    JOIN ingredients i ON i.id = ri.ingredient_id
    WHERE ri.recipe_id = ?`,
    [id]
  ) as RecipeIngredientDetail[];

  return { ...recipe, ingredients };
}
