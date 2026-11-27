import { expect, type Page } from '@playwright/test';

export const TEST_USER = process.env.TEST_USER_USERNAME || '';
export const TEST_PASS = process.env.TEST_USER_PASSWORD || '';
export const TEST_ADMIN = process.env.TEST_ADMIN_USERNAME || '';
export const TEST_ADMIN_PASS = process.env.TEST_ADMIN_PASSWORD || '';

/**
 * Logs in with the test customer credentials.
 */
export async function loginAsCustomer(page: Page) {
  if (!TEST_USER || !TEST_PASS) {
    throw new Error('TEST_USER_USERNAME and TEST_USER_PASSWORD must be configured in .env');
  }

  await page.goto('/accounts/login/');
  await page.locator('#id_username').fill(TEST_USER);
  await page.locator('#id_password').fill(TEST_PASS);
  await page.locator('button:has-text("Sign In")').click();
  await expect(page).not.toHaveURL(/\/accounts\/login\//);
}

/**
 * Ensures at least one item is present in the customer cart.
 */
export async function ensureItemInCart(page: Page) {
  await page.goto('/menu/');
  const addBtn = page.locator('.btn-add-cart').first();
  await expect(addBtn).toBeVisible({ timeout: 5000 });
  await addBtn.click();
  await page.waitForLoadState('networkidle');
}
