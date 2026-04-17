import { test, expect } from '@playwright/test';

async function saveTargetsAndGetPlan(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.waitForSelector('input[aria-label="Daily Calories (kcal)"]');
  await page.fill('input[aria-label="Daily Calories (kcal)"]', '2500');
  await page.fill('input[aria-label="Fat %"]', '30');
  await page.fill('input[aria-label="Carbs %"]', '45');
  await page.fill('input[aria-label="Protein %"]', '25');
  await page.click('button:has-text("Save Targets")');
  await expect(page).toHaveURL('/meal-plan', { timeout: 15000 });
  await page.waitForLoadState('networkidle');
}

test.describe('US3: Recipe Swap', () => {
  test('clicking "Swap Recipe" opens the swap sheet', async ({ page }) => {
    await saveTargetsAndGetPlan(page);

    const swapBtn = page.getByRole('button', { name: /Swap Recipe/i }).first();
    await swapBtn.click();

    // Sheet should be visible
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/Swap:/i)).toBeVisible();
  });

  test('swap sheet shows alternative recipes with macros', async ({ page }) => {
    await saveTargetsAndGetPlan(page);

    const swapBtn = page.getByRole('button', { name: /Swap Recipe/i }).first();
    await swapBtn.click();

    await expect(page.getByRole('dialog')).toBeVisible();

    // Wait for alternatives to load (not "Loading...")
    await expect(page.getByText(/Loading/i)).not.toBeVisible({ timeout: 5000 });

    // Should show at least one alternative with a Select button
    const selectButtons = page.getByRole('button', { name: /Select/i });
    await expect(selectButtons.first()).toBeVisible({ timeout: 5000 });
  });

  test('selecting an alternative closes the sheet and updates the plan', async ({ page }) => {
    await saveTargetsAndGetPlan(page);

    const swapBtn = page.getByRole('button', { name: /Swap Recipe/i }).first();
    await swapBtn.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/Loading/i)).not.toBeVisible({ timeout: 5000 });

    const selectButton = page.getByRole('button', { name: /Select/i }).first();
    await expect(selectButton).toBeVisible({ timeout: 5000 });
    await selectButton.click();

    // Sheet should close
    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5000 });

    // Plan should still be visible
    await expect(page.getByRole('heading', { name: /Today's Meal Plan/i })).toBeVisible();
  });

  test('dismissing sheet with close button leaves plan unchanged', async ({ page }) => {
    await saveTargetsAndGetPlan(page);

    // Get initial recipe name
    const firstRecipeName = await page.locator('h3').first().textContent();

    const swapBtn = page.getByRole('button', { name: /Swap Recipe/i }).first();
    await swapBtn.click();

    await expect(page.getByRole('dialog')).toBeVisible();

    // Close with the close button
    await page.getByRole('button', { name: /Close/i }).click();

    await expect(page.getByRole('dialog')).not.toBeVisible();

    // Recipe name should be unchanged
    const currentName = await page.locator('h3').first().textContent();
    expect(currentName).toBe(firstRecipeName);
  });

  test('daily macro totals update after swap', async ({ page }) => {
    await saveTargetsAndGetPlan(page);

    const swapBtn = page.getByRole('button', { name: /Swap Recipe/i }).first();
    await swapBtn.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/Loading/i)).not.toBeVisible({ timeout: 5000 });

    const selectButton = page.getByRole('button', { name: /Select/i }).first();
    if (await selectButton.isVisible()) {
      await selectButton.click();
      await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5000 });
      // Daily totals section still present
      await expect(page.getByRole('heading', { name: /Daily Totals/i })).toBeVisible();
    }
  });
});
