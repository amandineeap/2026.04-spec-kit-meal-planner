import { RecipeCard } from './RecipeCard';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import { isOverBudget } from '../services/macroCalculator';
import { derivedGrams } from '../services/macroCalculator';
import type { PlanWithDetails, NutritionTarget, MealPlanRecipeDetail } from '../types';

interface Props {
  planDetails: PlanWithDetails;
  target: NutritionTarget;
  onSwap: (detail: MealPlanRecipeDetail) => void;
  onRegenerate: () => void;
  onFetchRandom: (slot: 'lunch' | 'dinner') => void;
  fetchingSlot: 'lunch' | 'dinner' | null;
}

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-gray-500">{value.toFixed(1)} / {max.toFixed(1)}</span>
      </div>
      <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all rounded-full`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function SlotSection({
  title,
  slot,
  recipes,
  onSwap,
  onFetchRandom,
  fetchingSlot,
}: {
  title: string;
  slot: 'lunch' | 'dinner';
  recipes: MealPlanRecipeDetail[];
  onSwap: (d: MealPlanRecipeDetail) => void;
  onFetchRandom: (slot: 'lunch' | 'dinner') => void;
  fetchingSlot: 'lunch' | 'dinner' | null;
}) {
  if (recipes.length === 0) return null;
  const slotTotal = recipes.reduce(
    (acc, r) => ({
      calories: acc.calories + r.subtotal.calories,
      fat: acc.fat + r.subtotal.fat,
      carb: acc.carb + r.subtotal.carb,
      protein: acc.protein + r.subtotal.protein,
      fiber: acc.fiber + r.subtotal.fiber,
    }),
    { calories: 0, fat: 0, carb: 0, protein: 0, fiber: 0 }
  );

  const isFetching = fetchingSlot === slot;

  return (
    <section>
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-bold capitalize">{title}</h2>
          <span className="text-sm text-gray-500">
            {slotTotal.calories.toFixed(0)} kcal · Fat {slotTotal.fat.toFixed(1)}g · Carbs {slotTotal.carb.toFixed(1)}g · Protein {slotTotal.protein.toFixed(1)}g · Fiber {slotTotal.fiber.toFixed(1)}g
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onFetchRandom(slot)}
          disabled={isFetching}
          aria-label={`Fetch random ${title} recipe from online`}
        >
          {isFetching ? 'Fetching…' : '⬇ Random from web'}
        </Button>
      </div>
      <div className="space-y-4">
        {recipes.map((d) => (
          <RecipeCard key={d.mealPlanRecipeId} detail={d} onSwap={() => onSwap(d)} />
        ))}
      </div>
    </section>
  );
}

export function MealPlanView({ planDetails, target, onSwap, onRegenerate, onFetchRandom, fetchingSlot }: Props) {
  const { plan, lunchRecipes, dinnerRecipes, totals } = planDetails;
  const grams = derivedGrams(target);
  const overBudget = isOverBudget(totals, target);

  return (
    <div className="space-y-6">
      {/* Stale banner */}
      {plan.is_stale === 1 && (
        <Alert variant="warning">
          <AlertTitle>Plan is out of date</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            <span>Your nutrition targets have changed since this plan was generated.</span>
            <Button variant="outline" size="sm" onClick={onRegenerate} className="ml-4">
              Regenerate Plan
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Over-budget */}
      {overBudget && (
        <Alert variant="destructive">
          <AlertTitle>Over budget!</AlertTitle>
          <AlertDescription>
            Today's plan ({totals.calories.toFixed(0)} kcal) exceeds your calorie target by more than 10%.
          </AlertDescription>
        </Alert>
      )}

      {/* Sections */}
      <SlotSection title="Lunch" slot="lunch" recipes={lunchRecipes} onSwap={onSwap} onFetchRandom={onFetchRandom} fetchingSlot={fetchingSlot} />
      <SlotSection title="Dinner" slot="dinner" recipes={dinnerRecipes} onSwap={onSwap} onFetchRandom={onFetchRandom} fetchingSlot={fetchingSlot} />

      {/* Daily totals */}
      <div className="border border-gray-200 rounded-lg p-4 space-y-3">
        <h2 className="text-lg font-bold">Daily Totals</h2>
        <MacroBar label={`Calories (kcal)`} value={totals.calories} max={target.calorie_target} color="bg-purple-500" />
        <MacroBar label="Fat (g)" value={totals.fat} max={grams.fat_g} color="bg-yellow-400" />
        <MacroBar label="Carbs (g)" value={totals.carb} max={grams.carb_g} color="bg-blue-400" />
        <MacroBar label="Protein (g)" value={totals.protein} max={grams.protein_g} color="bg-green-400" />
        <MacroBar label="Fiber (g)" value={totals.fiber} max={grams.fiber_g} color="bg-orange-400" />
      </div>
    </div>
  );
}
