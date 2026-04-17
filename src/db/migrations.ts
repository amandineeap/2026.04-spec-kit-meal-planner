import { getDb } from './index';

export async function runMigrations(): Promise<void> {
  const db = await getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS nutrition_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      calorie_target INTEGER NOT NULL CHECK (calorie_target > 0),
      fat_pct REAL NOT NULL CHECK (fat_pct > 0),
      carb_pct REAL NOT NULL CHECK (carb_pct > 0),
      protein_pct REAL NOT NULL CHECK (protein_pct > 0),
      fiber_pct REAL NOT NULL DEFAULT 5,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      unit TEXT NOT NULL,
      calories_per_unit REAL NOT NULL CHECK (calories_per_unit >= 0),
      fat_per_unit REAL NOT NULL CHECK (fat_per_unit >= 0),
      carb_per_unit REAL NOT NULL CHECK (carb_per_unit >= 0),
      protein_per_unit REAL NOT NULL CHECK (protein_per_unit >= 0),
      fiber_per_unit REAL NOT NULL DEFAULT 0 CHECK (fiber_per_unit >= 0)
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL CHECK (category IN ('lunch', 'dinner')),
      description TEXT,
      edamam_calories REAL,
      edamam_fat REAL,
      edamam_carb REAL,
      edamam_protein REAL,
      edamam_fiber REAL
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id),
      ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
      quantity REAL NOT NULL CHECK (quantity > 0)
    );

    CREATE TABLE IF NOT EXISTS meal_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nutrition_target_id INTEGER NOT NULL REFERENCES nutrition_targets(id),
      plan_date TEXT NOT NULL DEFAULT (date('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      is_stale INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS meal_plan_recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meal_plan_id INTEGER NOT NULL REFERENCES meal_plans(id),
      recipe_id INTEGER NOT NULL REFERENCES recipes(id),
      slot TEXT NOT NULL CHECK (slot IN ('lunch', 'dinner')),
      sort_order INTEGER NOT NULL DEFAULT 0,
      original_recipe_id INTEGER REFERENCES recipes(id)
    );
  `);

  // Idempotent column additions for databases created before these fields existed
  try { db.exec(`ALTER TABLE nutrition_targets ADD COLUMN fiber_pct REAL NOT NULL DEFAULT 5`); } catch { /* already exists */ }
  try { db.exec(`ALTER TABLE ingredients ADD COLUMN fiber_per_unit REAL NOT NULL DEFAULT 0`); } catch { /* already exists */ }
  try { db.exec(`ALTER TABLE recipes ADD COLUMN edamam_calories REAL`); } catch { /* already exists */ }
  try { db.exec(`ALTER TABLE recipes ADD COLUMN edamam_fat REAL`); } catch { /* already exists */ }
  try { db.exec(`ALTER TABLE recipes ADD COLUMN edamam_carb REAL`); } catch { /* already exists */ }
  try { db.exec(`ALTER TABLE recipes ADD COLUMN edamam_protein REAL`); } catch { /* already exists */ }
  try { db.exec(`ALTER TABLE recipes ADD COLUMN edamam_fiber REAL`); } catch { /* already exists */ }
}
