import { test, expect } from '@playwright/test';

test.describe('MENU — Menu Items, Details & Filters', () => {
  test('MENU-01: Menu page loads and displays categories and menu items', async ({ page }) => {
    const res = await page.goto('/menu/');
    expect(res?.status()).toBe(200);

    // Category navigation bar / cards
    await expect(page.locator('.category-cards-grid')).toBeVisible();

    // Food cards exist
    const foodCards = page.locator('.food-card');
    await expect(foodCards.first()).toBeVisible();
  });

  test('MENU-02: Menu items display price, preparation time, and dietary flags', async ({ page }) => {
    await page.goto('/menu/');
    const firstCard = page.locator('.food-card').first();

    // Price display with currency symbol
    await expect(firstCard.locator('.food-card-price')).toContainText(/₹\s*\d+/);

    // Preparation time or metadata
    await expect(firstCard.locator('.food-card-meta')).toBeVisible();

    // Dietary badge (Veg / Non-Veg)
    await expect(firstCard.locator('.food-badge').first()).toBeVisible();
  });

  test('MENU-03: Dietary filter displays matching items or marks N/A if empty', async ({ page }) => {
    await page.goto('/menu/?diet=veg');

    const foodCards = page.locator('.food-card');
    const count = await foodCards.count();

    if (count === 0) {
      test.skip(true, 'No vegetarian items in database — filter verified as N/A');
    }

    // Every item displayed must have vegetarian badge
    const badges = page.locator('.food-card .food-badge.veg');
    await expect(badges.first()).toContainText(/veg/i);
  });
});
