import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import { derivedGrams } from '../services/macroCalculator';
import type { NutritionTarget } from '../types';

interface Props {
  initialValues?: Partial<NutritionTarget>;
  onSave: (values: { calorie_target: number; fat_pct: number; carb_pct: number; protein_pct: number; fiber_pct: number }) => Promise<void>;
}

export function NutritionTargetsForm({ initialValues, onSave }: Props) {
  const [calories, setCalories]   = useState(String(initialValues?.calorie_target ?? ''));
  const [fatPct, setFatPct]       = useState(String(initialValues?.fat_pct     ?? ''));
  const [carbPct, setCarbPct]     = useState(String(initialValues?.carb_pct    ?? ''));
  const [proteinPct, setProteinPct] = useState(String(initialValues?.protein_pct ?? ''));
  const [fiberPct, setFiberPct]   = useState(String(initialValues?.fiber_pct   ?? '5'));
  const [errors, setErrors]       = useState<string[]>([]);
  const [saving, setSaving]       = useState(false);

  useEffect(() => {
    if (initialValues) {
      if (initialValues.calorie_target != null) setCalories(String(initialValues.calorie_target));
      if (initialValues.fat_pct        != null) setFatPct(String(initialValues.fat_pct));
      if (initialValues.carb_pct       != null) setCarbPct(String(initialValues.carb_pct));
      if (initialValues.protein_pct    != null) setProteinPct(String(initialValues.protein_pct));
      if (initialValues.fiber_pct      != null) setFiberPct(String(initialValues.fiber_pct));
    }
  }, [initialValues?.id]);

  const calNum     = parseFloat(calories)   || 0;
  const fatNum     = parseFloat(fatPct)     || 0;
  const carbNum    = parseFloat(carbPct)    || 0;
  const proteinNum = parseFloat(proteinPct) || 0;
  const fiberNum   = parseFloat(fiberPct)   || 0;

  const sum = fatNum + carbNum + proteinNum + fiberNum;
  const grams = calNum > 0 && Math.abs(sum - 100) <= 0.01
    ? derivedGrams({ calorie_target: calNum, fat_pct: fatNum, carb_pct: carbNum, protein_pct: proteinNum, fiber_pct: fiberNum })
    : null;

  function validate(): string[] {
    const errs: string[] = [];
    if (!calories || calNum <= 0) errs.push('Daily calories must be greater than 0');
    if (!fatPct     || fatNum     <= 0) errs.push('Fat % must be greater than 0');
    if (!carbPct    || carbNum    <= 0) errs.push('Carbs % must be greater than 0');
    if (!proteinPct || proteinNum <= 0) errs.push('Protein % must be greater than 0');
    if (!fiberPct   || fiberNum   <= 0) errs.push('Fiber % must be greater than 0');
    if (Math.abs(sum - 100) > 0.01) {
      errs.push(`Macro ratios must sum to 100% (currently ${sum.toFixed(1)}%)`);
    }
    return errs;
  }

  const isValid = validate().length === 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (errs.length > 0) { setErrors(errs); return; }
    setErrors([]);
    setSaving(true);
    try {
      await onSave({ calorie_target: Math.round(calNum), fat_pct: fatNum, carb_pct: carbNum, protein_pct: proteinNum, fiber_pct: fiberNum });
    } finally {
      setSaving(false);
    }
  }

  // Ratio bar — 4 segments
  const totalPct   = sum || 1;
  const fatWidth     = `${(fatNum     / totalPct) * 100}%`;
  const carbWidth    = `${(carbNum    / totalPct) * 100}%`;
  const proteinWidth = `${(proteinNum / totalPct) * 100}%`;
  const fiberWidth   = `${(fiberNum   / totalPct) * 100}%`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <label htmlFor="calories" className="block text-sm font-medium text-gray-700 mb-1">
          Daily Calories (kcal)
        </label>
        <Input
          id="calories"
          type="number"
          min="1"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          placeholder="e.g. 2500"
          aria-label="Daily Calories (kcal)"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <label htmlFor="fat" className="block text-sm font-medium text-gray-700 mb-1">Fat %</label>
          <Input id="fat" type="number" min="0.1" max="100" step="0.1" value={fatPct}
            onChange={(e) => setFatPct(e.target.value)} placeholder="e.g. 28" aria-label="Fat %" />
        </div>
        <div>
          <label htmlFor="carbs" className="block text-sm font-medium text-gray-700 mb-1">Carbs %</label>
          <Input id="carbs" type="number" min="0.1" max="100" step="0.1" value={carbPct}
            onChange={(e) => setCarbPct(e.target.value)} placeholder="e.g. 42" aria-label="Carbs %" />
        </div>
        <div>
          <label htmlFor="protein" className="block text-sm font-medium text-gray-700 mb-1">Protein %</label>
          <Input id="protein" type="number" min="0.1" max="100" step="0.1" value={proteinPct}
            onChange={(e) => setProteinPct(e.target.value)} placeholder="e.g. 25" aria-label="Protein %" />
        </div>
        <div>
          <label htmlFor="fiber" className="block text-sm font-medium text-gray-700 mb-1">Fiber %</label>
          <Input id="fiber" type="number" min="0.1" max="100" step="0.1" value={fiberPct}
            onChange={(e) => setFiberPct(e.target.value)} placeholder="e.g. 5" aria-label="Fiber %" />
        </div>
      </div>

      {/* Running sum hint */}
      <p className={`text-xs ${Math.abs(sum - 100) <= 0.01 ? 'text-green-600' : 'text-gray-400'}`}>
        Total: {sum.toFixed(1)}% {Math.abs(sum - 100) <= 0.01 ? '✓' : `(${(100 - sum).toFixed(1)}% remaining)`}
      </p>

      {/* Ratio bar — 4 segments */}
      <div>
        <p className="text-xs text-gray-500 mb-1">Macro ratio preview</p>
        <div className="flex h-4 rounded-full overflow-hidden">
          <div className="bg-yellow-400 transition-all" style={{ width: fatWidth }}     title={`Fat: ${fatPct}%`} />
          <div className="bg-blue-400 transition-all"   style={{ width: carbWidth }}    title={`Carbs: ${carbPct}%`} />
          <div className="bg-green-400 transition-all"  style={{ width: proteinWidth }} title={`Protein: ${proteinPct}%`} />
          <div className="bg-orange-400 transition-all" style={{ width: fiberWidth }}   title={`Fiber: ${fiberPct}%`} />
        </div>
        <div className="flex gap-4 mt-1 text-xs text-gray-500 flex-wrap">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />Fat</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />Carbs</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 inline-block" />Protein</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />Fiber</span>
        </div>
      </div>

      {/* Derived grams */}
      {grams && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 bg-gray-50 rounded-lg p-4">
          <div className="text-center">
            <p className="text-xs text-gray-500">Fat</p>
            <p className="text-lg font-semibold text-yellow-600">{grams.fat_g.toFixed(1)}g</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">Carbs</p>
            <p className="text-lg font-semibold text-blue-600">{grams.carb_g.toFixed(1)}g</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">Protein</p>
            <p className="text-lg font-semibold text-green-600">{grams.protein_g.toFixed(1)}g</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">Fiber</p>
            <p className="text-lg font-semibold text-orange-500">{grams.fiber_g.toFixed(1)}g</p>
            <p className="text-xs text-gray-400">at 2 kcal/g</p>
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <Alert variant="destructive" aria-live="polite">
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {errors.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={!isValid || saving} className="w-full">
        {saving ? 'Saving…' : 'Save Targets'}
      </Button>
    </form>
  );
}
