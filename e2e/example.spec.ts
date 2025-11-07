import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  
  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Ionic App/);
});

test('basic navigation works', async ({ page }) => {
  await page.goto('/');
  
  // Check if the page loads without errors
  await expect(page.locator('ion-app')).toBeVisible();
});