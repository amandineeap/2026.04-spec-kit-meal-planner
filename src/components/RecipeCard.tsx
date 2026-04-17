import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import type { MealPlanRecipeDetail } from '../types';

interface Props {
  detail: MealPlanRecipeDetail;
  onSwap: () => void;
}

function distributeEdamamMacros(detail: MealPlanRecipeDetail) {
  const { recipe, subtotal } = detail;
  if (recipe.edamam_calories == null) return null;

  const totalWeight = recipe.ingredients.reduce((s, i) => s + i.quantity, 0);
  if (totalWeight === 0) return null;

  return recipe.ingredients.map((ing) => {
    const share = ing.quantity / totalWeight;
    return {
      ...ing,
      row_calories: Math.round(share * subtotal.calories * 10) / 10,
      row_fat:      Math.round(share * subtotal.fat      * 10) / 10,
      row_carb:     Math.round(share * subtotal.carb     * 10) / 10,
      row_protein:  Math.round(share * subtotal.protein  * 10) / 10,
      row_fiber:    Math.round(share * subtotal.fiber    * 10) / 10,
    };
  });
}

export function RecipeCard({ detail, onSwap }: Props) {
  const { recipe, subtotal } = detail;
  const totalLabel = recipe.edamam_calories != null ? 'Recipe Total (Edamam)' : 'Recipe Total';
  const displayIngredients = distributeEdamamMacros(detail) ?? recipe.ingredients;

  return (
    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">{recipe.name}</h3>
          {recipe.edamam_calories != null && (
            <Badge variant="secondary" className="text-xs">Edamam</Badge>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={onSwap} aria-label={`Swap recipe ${recipe.name}`}>
          Swap Recipe
        </Button>
      </div>
      {recipe.description && (
        <p className="text-sm text-gray-500">{recipe.description}</p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ingredient</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead>Unit</TableHead>
            <TableHead className="text-right">Calories</TableHead>
            <TableHead className="text-right">Fat (g)</TableHead>
            <TableHead className="text-right">Carbs (g)</TableHead>
            <TableHead className="text-right">Protein (g)</TableHead>
            <TableHead className="text-right">Fiber (g)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayIngredients.map((ing) => (
            <TableRow key={ing.id}>
              <TableCell>{ing.name}</TableCell>
              <TableCell className="text-right">{ing.quantity}</TableCell>
              <TableCell>{ing.unit}</TableCell>
              <TableCell className="text-right">{ing.row_calories.toFixed(0)}</TableCell>
              <TableCell className="text-right">{ing.row_fat.toFixed(1)}</TableCell>
              <TableCell className="text-right">{ing.row_carb.toFixed(1)}</TableCell>
              <TableCell className="text-right">{ing.row_protein.toFixed(1)}</TableCell>
              <TableCell className="text-right">{ing.row_fiber.toFixed(1)}</TableCell>
            </TableRow>
          ))}
          {/* Subtotal row */}
          <TableRow className="font-semibold bg-gray-50">
            <TableCell colSpan={3}>{totalLabel}</TableCell>
            <TableCell className="text-right">{subtotal.calories.toFixed(0)}</TableCell>
            <TableCell className="text-right">{subtotal.fat.toFixed(1)}</TableCell>
            <TableCell className="text-right">{subtotal.carb.toFixed(1)}</TableCell>
            <TableCell className="text-right">{subtotal.protein.toFixed(1)}</TableCell>
            <TableCell className="text-right">{subtotal.fiber.toFixed(1)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
