import { test, expect } from '@playwright/test';
import { TEST_USER, TEST_PASS, loginAsCustomer } from './helpers';

test.describe('ROLE — Access Control & Restrictions', () => {
  test('ROLE-01: Customer account is denied access to Django admin portal', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires TEST_USER_USERNAME and TEST_USER_PASSWORD in .env');

    // Login as normal customer
    await loginAsCustomer(page);

    // Attempt to access staff/admin portal
    await page.goto('/admin/');

    // Django admin redirects non-staff users to /admin/login/?next=/admin/
    await expect(page).toHaveURL(/\/admin\/login\//);
  });
});
