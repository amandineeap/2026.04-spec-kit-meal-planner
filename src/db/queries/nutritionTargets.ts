import { getDb } from '../index';
import type { NutritionTarget } from '../../types';

export async function getActiveTarget(): Promise<NutritionTarget | null> {
  const db = await getDb();
  const row = db.selectObject(
    'SELECT * FROM nutrition_targets ORDER BY updated_at DESC LIMIT 1'
  ) as NutritionTarget | undefined;
  return row ?? null;
}

export async function upsertTarget(
  target: Omit<NutritionTarget, 'id' | 'created_at' | 'updated_at'>
): Promise<NutritionTarget> {
  const db = await getDb();

  // Delete existing targets (single active config)
  db.exec('DELETE FROM nutrition_targets');

  db.exec({
    sql: `INSERT INTO nutrition_targets (calorie_target, fat_pct, carb_pct, protein_pct, fiber_pct)
          VALUES (?, ?, ?, ?, ?)`,
    bind: [target.calorie_target, target.fat_pct, target.carb_pct, target.protein_pct, target.fiber_pct],
  });

  const saved = db.selectObject('SELECT * FROM nutrition_targets ORDER BY id DESC LIMIT 1') as NutritionTarget;
  return saved;
}
