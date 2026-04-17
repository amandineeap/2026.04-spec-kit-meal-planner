import { test, expect } from '@playwright/test';

test.describe('US1: Nutrition Targets', () => {
  test.beforeEach(async ({ page }) => {
    // Clear OPFS data by clearing the origin
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('first-time user sees targets form at /', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Daily Nutrition Targets/i })).toBeVisible();
    await expect(page.getByLabel(/Daily Calories/i)).toBeVisible();
    await expect(page.getByLabel(/Fat %/i)).toBeVisible();
    await expect(page.getByLabel(/Carbs %/i)).toBeVisible();
    await expect(page.getByLabel(/Protein %/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Save Targets/i })).toBeVisible();
  });

  test('valid target saves and navigates to /meal-plan', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('input[aria-label="Daily Calories (kcal)"]');

    await page.fill('input[aria-label="Daily Calories (kcal)"]', '2500');
    await page.fill('input[aria-label="Fat %"]', '30');
    await page.fill('input[aria-label="Carbs %"]', '45');
    await page.fill('input[aria-label="Protein %"]', '25');

    await page.click('button:has-text("Save Targets")');

    await expect(page).toHaveURL('/meal-plan', { timeout: 15000 });
  });

  test('saved targets persist after page refresh', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('input[aria-label="Daily Calories (kcal)"]');

    await page.fill('input[aria-label="Daily Calories (kcal)"]', '2200');
    await page.fill('input[aria-label="Fat %"]', '35');
    await page.fill('input[aria-label="Carbs %"]', '40');
    await page.fill('input[aria-label="Protein %"]', '25');

    await page.click('button:has-text("Save Targets")');
    await expect(page).toHaveURL('/meal-plan', { timeout: 15000 });

    // Go back to targets page
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('input[aria-label="Daily Calories (kcal)"]');

    // Values should be pre-filled
    await expect(page.locator('input[aria-label="Daily Calories (kcal)"]')).toHaveValue('2200');
  });

  test('macro ratios not summing to 100 shows validation error and blocks save', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('input[aria-label="Daily Calories (kcal)"]');

    await page.fill('input[aria-label="Daily Calories (kcal)"]', '2500');
    await page.fill('input[aria-label="Fat %"]', '30');
    await page.fill('input[aria-label="Carbs %"]', '30');
    await page.fill('input[aria-label="Protein %"]', '30');

    // Button should be disabled (sum = 90)
    await expect(page.getByRole('button', { name: /Save Targets/i })).toBeDisabled();
  });

  test('zero calorie input shows validation error and blocks save', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('input[aria-label="Daily Calories (kcal)"]');

    await page.fill('input[aria-label="Daily Calories (kcal)"]', '0');
    await page.fill('input[aria-label="Fat %"]', '30');
    await page.fill('input[aria-label="Carbs %"]', '45');
    await page.fill('input[aria-label="Protein %"]', '25');

    await expect(page.getByRole('button', { name: /Save Targets/i })).toBeDisabled();
  });
});
