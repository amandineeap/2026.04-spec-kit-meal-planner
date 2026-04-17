import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { NutritionTargetsForm } from '../components/NutritionTargetsForm';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { getActiveTarget, upsertTarget } from '../db/queries/nutritionTargets';
import { markPlanStale } from '../db/queries/mealPlans';
import { getTodaysPlan } from '../db/queries/mealPlans';
import type { NutritionTarget } from '../types';

export function TargetsPage() {
  const navigate = useNavigate();
  const [activeTarget, setActiveTarget] = useState<NutritionTarget | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActiveTarget().then((t) => {
      setActiveTarget(t);
      setLoading(false);
    });
  }, []);

  async function handleSave(values: { calorie_target: number; fat_pct: number; carb_pct: number; protein_pct: number; fiber_pct: number }) {
    // Mark existing plan stale if targets change
    const todayPlan = await getTodaysPlan();
    if (todayPlan && activeTarget) {
      await markPlanStale(todayPlan.id);
    }
    await upsertTarget(values);
    navigate('/meal-plan');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>Daily Nutrition Targets</CardTitle>
            {activeTarget && (
              <p className="text-sm text-gray-500 mt-1">Update your targets below or proceed to your current meal plan.</p>
            )}
          </CardHeader>
          <CardContent>
            <NutritionTargetsForm initialValues={activeTarget ?? undefined} onSave={handleSave} />
            {activeTarget && (
              <div className="mt-4">
                <Button variant="ghost" className="w-full" onClick={() => navigate('/meal-plan')}>
                  View Current Meal Plan →
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
