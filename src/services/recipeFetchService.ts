import { getDb } from '../db/index';
import { getRecipeWithIngredients } from '../db/queries/recipes';
import type { Recipe } from '../types';

const APP_ID = import.meta.env.VITE_EDAMAM_APP_ID as string | undefined;
const APP_KEY = import.meta.env.VITE_EDAMAM_APP_KEY as string | undefined;

// Edamam mealType values must be capitalised.
const SLOT_TO_MEAL_TYPE: Record<'lunch' | 'dinner', string> = {
  lunch: 'Lunch',
  dinner: 'Dinner',
};

// The free Edamam plan requires a search query — `random=true` alone is not
// supported. We pick a random term from these pools to get varied results.
const LUNCH_TERMS  = ['chicken salad', 'grain bowl', 'wrap', 'soup', 'sandwich', 'lentil', 'tuna', 'quinoa salad', 'turkey', 'avocado'];
const DINNER_TERMS = ['salmon', 'chicken dinner', 'beef stir fry', 'pasta', 'curry', 'roasted vegetables', 'shrimp', 'pork', 'tofu', 'lamb'];

function randomTerm(slot: 'lunch' | 'dinner'): string {
  const pool = slot === 'lunch' ? LUNCH_TERMS : DINNER_TERMS;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── Edamam response types ────────────────────────────────────────────────────

interface EdamamNutrient {
  quantity: number;
  unit: string;
}

interface EdamamIngredient {
  text: string;
  food: string;       // normalized ingredient name
  weight: number;     // grams
}

interface EdamamRecipe {
  label: string;
  source?: string;
  url?: string;
  yield: number;      // number of servings
  ingredients: EdamamIngredient[];
  totalNutrients: {
    ENERC_KCAL?: EdamamNutrient;
    FAT?: EdamamNutrient;
    CHOCDF?: EdamamNutrient;
    FIBTG?: EdamamNutrient;
    PROCNT?: EdamamNutrient;
  };
  totalWeight: number;
}

interface EdamamHit {
  recipe: EdamamRecipe;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function perServing(nutrient: EdamamNutrient | undefined, servings: number): number {
  if (!nutrient) return 0;
  return Math.round((nutrient.quantity / servings) * 10) / 10;
}

async function findOrCreateIngredient(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db: any,
  name: string
): Promise<number> {
  const normalized = name.trim();
  const existing = db.selectValue(
    'SELECT id FROM ingredients WHERE name = ? COLLATE NOCASE',
    [normalized]
  );
  if (existing) return existing as number;

  db.exec({
    sql: `INSERT INTO ingredients (name, unit, calories_per_unit, fat_per_unit, carb_per_unit, protein_per_unit, fiber_per_unit)
          VALUES (?, 'g', 0, 0, 0, 0, 0)`,
    bind: [normalized],
  });
  return db.selectValue(
    'SELECT id FROM ingredients WHERE name = ? COLLATE NOCASE',
    [normalized]
  ) as number;
}

// ─── Main export ─────────────────────────────────────────────────────────────

export interface FetchedRecipe {
  recipe: Recipe;
  /** How many ingredients had no macro data in the local DB (showed as 0 per-row). */
  unknownIngredientCount: number;
}

/**
 * Fetch a random recipe from Edamam, persist it to local SQLite, and return it.
 *
 * Macro totals come from Edamam (per serving, divided by `yield`).
 * Per-ingredient rows use the local DB where the name matches; unknowns are
 * stored with 0 macros (the Edamam recipe total is still accurate).
 *
 * After this call the recipe is fully available offline.
 */
export async function fetchAndSaveRandomRecipe(
  slot: 'lunch' | 'dinner'
): Promise<FetchedRecipe> {
  if (!APP_ID || !APP_KEY) {
    throw new Error(
      'Edamam credentials missing. Add VITE_EDAMAM_APP_ID and VITE_EDAMAM_APP_KEY to your .env.local file.'
    );
  }

  const mealType = SLOT_TO_MEAL_TYPE[slot];
  const url = new URL('https://api.edamam.com/api/recipes/v2');
  url.searchParams.set('type', 'public');
  url.searchParams.set('q', randomTerm(slot));
  url.searchParams.set('app_id', APP_ID);
  url.searchParams.set('app_key', APP_KEY);
  url.searchParams.set('mealType', mealType);

  const response = await fetch(url.toString());

  if (response.status === 401 || response.status === 403) {
    throw new Error('Invalid Edamam credentials. Check your VITE_EDAMAM_APP_ID and VITE_EDAMAM_APP_KEY.');
  }
  if (!response.ok) {
    throw new Error(`Edamam API returned ${response.status} ${response.statusText}`);
  }

  const data = await response.json() as { hits?: EdamamHit[] };

  if (!data.hits || data.hits.length === 0) {
    throw new Error(`No ${slot} recipes returned by Edamam.`);
  }

  const { recipe: meal } = data.hits[0];
  const servings = meal.yield > 0 ? meal.yield : 1;

  // Per-serving Edamam macro totals
  const edamamCalories = perServing(meal.totalNutrients.ENERC_KCAL, servings);
  const edamamFat     = perServing(meal.totalNutrients.FAT, servings);
  const edamamCarb    = perServing(meal.totalNutrients.CHOCDF, servings);
  const edamamProtein = perServing(meal.totalNutrients.PROCNT, servings);
  const edamamFiber   = perServing(meal.totalNutrients.FIBTG, servings);

  const db = await getDb();

  // De-duplicate recipe name
  const existingId = db.selectValue('SELECT id FROM recipes WHERE name = ?', [meal.label]);
  if (existingId) {
    const recipe = db.selectObject('SELECT * FROM recipes WHERE id = ?', [existingId]) as Recipe;
    const full = await getRecipeWithIngredients(existingId as number);
    const unknownIngredientCount = full
      ? full.ingredients.filter((i) => i.calories_per_unit === 0 && i.protein_per_unit === 0).length
      : 0;
    return { recipe, unknownIngredientCount };
  }

  const description = meal.source
    ? `From ${meal.source} via Edamam`
    : 'Fetched via Edamam Recipe API';

  db.exec({
    sql: `INSERT INTO recipes (name, category, description, edamam_calories, edamam_fat, edamam_carb, edamam_protein, edamam_fiber)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    bind: [meal.label, slot, description, edamamCalories, edamamFat, edamamCarb, edamamProtein, edamamFiber],
  });
  const recipeId = db.selectValue('SELECT id FROM recipes ORDER BY id DESC LIMIT 1') as number;

  // Insert ingredients at per-serving weights
  let unknownIngredientCount = 0;
  for (const ing of meal.ingredients) {
    if (!ing.food || ing.weight == null) continue;
    const quantityGrams = Math.round((ing.weight / servings) * 10) / 10;
    if (quantityGrams <= 0) continue;

    const ingredientId = await findOrCreateIngredient(db, ing.food);

    // Check if this ingredient has real macro data in the local DB
    const hasMacros = db.selectValue(
      'SELECT 1 FROM ingredients WHERE id = ? AND (calories_per_unit > 0 OR protein_per_unit > 0)',
      [ingredientId]
    );
    if (!hasMacros) unknownIngredientCount++;

    db.exec({
      sql: `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES (?, ?, ?)`,
      bind: [recipeId, ingredientId, quantityGrams],
    });
  }

  const recipe = db.selectObject('SELECT * FROM recipes WHERE id = ?', [recipeId]) as Recipe;
  return { recipe, unknownIngredientCount };
}
