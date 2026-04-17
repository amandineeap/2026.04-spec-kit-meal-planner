import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MealPlanView } from '../components/MealPlanView';
import { RecipeSwapSheet } from '../components/RecipeSwapSheet';
import { Alert, AlertDescription } from '../components/ui/alert';
import { getActiveTarget } from '../db/queries/nutritionTargets';
import { getTodaysPlan, replaceSlotRecipe } from '../db/queries/mealPlans';
import { generatePlan, getPlanWithDetails } from '../services/mealPlanService';
import { executeSwap } from '../services/recipeSwapService';
import { fetchAndSaveRandomRecipe } from '../services/recipeFetchService';
import type { NutritionTarget, PlanWithDetails, MealPlanRecipeDetail } from '../types';

export function MealPlanPage() {
  const [target, setTarget] = useState<NutritionTarget | null>(null);
  const [planDetails, setPlanDetails] = useState<PlanWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [swapDetail, setSwapDetail] = useState<MealPlanRecipeDetail | null>(null);
  const [swapOpen, setSwapOpen] = useState(false);
  const [fetchingSlot, setFetchingSlot] = useState<'lunch' | 'dinner' | null>(null);
  const [fetchWarning, setFetchWarning] = useState<string | null>(null);

  useEffect(() => {
    loadPlan();
  }, []);

  async function loadPlan() {
    setLoading(true);
    setError(null);
    try {
      const t = await getActiveTarget();
      if (!t) {
        setError('No nutrition targets set. Please configure your targets first.');
        setLoading(false);
        return;
      }
      setTarget(t);

      let plan = await getTodaysPlan();
      if (plan) {
        const details = await getPlanWithDetails(plan);
        setPlanDetails(details);
      } else {
        const details = await generatePlan(t);
        setPlanDetails(details);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load meal plan');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegenerate() {
    if (!target) return;
    setLoading(true);
    try {
      const details = await generatePlan(target);
      setPlanDetails(details);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to regenerate plan');
    } finally {
      setLoading(false);
    }
  }

  async function handleFetchRandom(slot: 'lunch' | 'dinner') {
    if (!planDetails) return;
    setFetchingSlot(slot);
    setFetchWarning(null);
    setError(null);
    try {
      const result = await fetchAndSaveRandomRecipe(slot);
      await replaceSlotRecipe(planDetails.plan.id, slot, result.recipe.id);
      const updated = await getPlanWithDetails(planDetails.plan);
      setPlanDetails(updated);
      if (result.unknownIngredientCount > 0) {
        setFetchWarning(
          `"${result.recipe.name}" added — recipe totals are from Edamam. ` +
          `${result.unknownIngredientCount} ingredient${result.unknownIngredientCount > 1 ? 's' : ''} ` +
          `had no local macro data and show 0 per-row, but the recipe total is accurate.`
        );
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? `Could not fetch recipe: ${e.message}`
          : 'Could not fetch recipe. Check your internet connection and try again.'
      );
    } finally {
      setFetchingSlot(null);
    }
  }

  function handleSwapOpen(detail: MealPlanRecipeDetail) {
    setSwapDetail(detail);
    setSwapOpen(true);
  }

  async function handleSwapSelect(newRecipeId: number) {
    if (!swapDetail || !planDetails) return;
    setSwapOpen(false);
    try {
      const updated = await executeSwap(swapDetail.mealPlanRecipeId, newRecipeId, planDetails.plan);
      setPlanDetails(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Swap failed');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Generating your meal plan…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Today's Meal Plan</h1>
          <Link to="/" className="text-sm text-blue-600 hover:underline">
            ← Edit Targets
          </Link>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>
              {error}{' '}
              {error.includes('targets') && (
                <Link to="/" className="underline font-medium">Set targets</Link>
              )}
            </AlertDescription>
          </Alert>
        )}

        {fetchWarning && (
          <Alert variant="warning">
            <AlertDescription>{fetchWarning}</AlertDescription>
          </Alert>
        )}

        {planDetails && target && (
          <>
            <MealPlanView
              planDetails={planDetails}
              target={target}
              onSwap={handleSwapOpen}
              onRegenerate={handleRegenerate}
              onFetchRandom={handleFetchRandom}
              fetchingSlot={fetchingSlot}
            />

            <RecipeSwapSheet
              open={swapOpen}
              detail={swapDetail}
              planId={planDetails.plan.id}
              target={target}
              onSelect={handleSwapSelect}
              onClose={() => setSwapOpen(false)}
            />
          </>
        )}
      </div>
    </div>
  );
}
