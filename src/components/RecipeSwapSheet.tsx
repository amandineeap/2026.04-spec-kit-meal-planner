import { useState, useEffect } from 'react';
import { Sheet, SheetHeader, SheetTitle, SheetContent, SheetClose } from './ui/sheet';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { getAlternatives, fetchWebAlternatives, AlternativeRecipe } from '../services/recipeSwapService';
import type { MealPlanRecipeDetail, NutritionTarget } from '../types';

interface Props {
  open: boolean;
  detail: MealPlanRecipeDetail | null;
  planId: number;
  target: NutritionTarget;
  onSelect: (newRecipeId: number) => void;
  onClose: () => void;
}

export function RecipeSwapSheet({ open, detail, planId, target, onSelect, onClose }: Props) {
  const [alternatives, setAlternatives] = useState<AlternativeRecipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingWeb, setFetchingWeb] = useState(false);
  const [webError, setWebError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !detail) return;
    setAlternatives([]);
    setWebError(null);

    setLoading(true);
    getAlternatives(detail.recipe.id, detail.slot, planId, target)
      .then(setAlternatives)
      .finally(() => setLoading(false));

    setFetchingWeb(true);
    fetchWebAlternatives(detail.recipe.id, detail.slot, planId, target)
      .then((webAlts) => setAlternatives((prev) => [...prev, ...webAlts]))
      .catch((err: unknown) => setWebError(err instanceof Error ? err.message : 'Failed to fetch online recipes'))
      .finally(() => setFetchingWeb(false));
  }, [open, detail?.recipe.id]);

  function fmt(n: number) {
    return n > 0 ? `+${n.toFixed(1)}` : n.toFixed(1);
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <SheetHeader>
        <SheetTitle>Swap: {detail?.recipe.name}</SheetTitle>
        <SheetClose onClose={onClose} />
      </SheetHeader>
      <SheetContent>
        {detail && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
            <p className="font-medium text-gray-700 mb-1">Current recipe</p>
            <div className="flex gap-2 flex-wrap">
              <Badge variant="secondary">{detail.subtotal.calories.toFixed(0)} kcal</Badge>
              <Badge variant="secondary">Fat {detail.subtotal.fat.toFixed(1)}g</Badge>
              <Badge variant="secondary">Carbs {detail.subtotal.carb.toFixed(1)}g</Badge>
              <Badge variant="secondary">Protein {detail.subtotal.protein.toFixed(1)}g</Badge>
              <Badge variant="secondary">Fiber {detail.subtotal.fiber.toFixed(1)}g</Badge>
            </div>
          </div>
        )}

        {loading && <p className="text-center text-gray-500 py-8">Loading alternatives…</p>}

        {fetchingWeb && !loading && (
          <p className="text-center text-gray-400 text-sm py-2">Fetching online suggestions…</p>
        )}

        {webError && (
          <p className="text-center text-red-500 text-sm py-2">{webError}</p>
        )}

        {!loading && alternatives.length === 0 && !fetchingWeb && (
          <p className="text-center text-gray-500 py-8">No alternative recipes available for this slot.</p>
        )}

        {alternatives.length > 0 && (
          <div className="space-y-3">
            {alternatives.map((alt) => (
              <div key={`${alt.fromWeb ? 'web' : 'local'}-${alt.recipe.id}`} className="border border-gray-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{alt.recipe.name}</span>
                  <div className="flex gap-1">
                    {alt.fromWeb && <Badge variant="outline">Online</Badge>}
                    {alt.wouldExceedBudget && (
                      <Badge variant="destructive">Over budget</Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="secondary">{alt.macros.calories.toFixed(0)} kcal</Badge>
                  <Badge variant="secondary">Fat {alt.macros.fat.toFixed(1)}g</Badge>
                  <Badge variant="secondary">Carbs {alt.macros.carb.toFixed(1)}g</Badge>
                  <Badge variant="secondary">Protein {alt.macros.protein.toFixed(1)}g</Badge>
                  <Badge variant="secondary">Fiber {alt.macros.fiber.toFixed(1)}g</Badge>
                </div>
                <div className="flex gap-2 flex-wrap text-xs text-gray-500">
                  <span>Δ {fmt(alt.delta.calories)} kcal</span>
                  <span>Fat {fmt(alt.delta.fat)}g</span>
                  <span>Carbs {fmt(alt.delta.carb)}g</span>
                  <span>Protein {fmt(alt.delta.protein)}g</span>
                  <span>Fiber {fmt(alt.delta.fiber)}g</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onSelect(alt.recipe.id)}
                  aria-label={`Select ${alt.recipe.name}`}
                >
                  Select
                </Button>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
