import { test, expect } from '@playwright/test';
import { TEST_USER, TEST_PASS, loginAsCustomer } from './helpers';

test.describe('AUTH — Accounts & Authentication', () => {
  const timestamp = Date.now();
  const newUsername = `cust_${timestamp}`;

  test('AUTH-01: Valid customer registration creates account and logs in', async ({ page }) => {
    await page.goto('/accounts/register/');
    await expect(page).toHaveURL(/\/accounts\/register\//);

    await page.locator('#id_first_name').fill('QA');
    await page.locator('#id_last_name').fill('Customer');
    await page.locator('#id_username').fill(newUsername);
    await page.locator('#id_email').fill(`${newUsername}@example.local`);
    await page.locator('#id_phone').fill('9876543210');
    await page.locator('#id_password1').fill('TestPass@123');
    await page.locator('#id_password2').fill('TestPass@123');
    await page.locator('#terms').check();

    await page.locator('button:has-text("Create Account")').click();

    // Successful registration logs user in and redirects to home page
    await expect(page).toHaveURL('/');
    await expect(page.locator('body')).toContainText(/DineFlow/i);
  });

  test('AUTH-02: Duplicate registration with existing username is rejected', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires existing TEST_USER_USERNAME in .env');

    await page.goto('/accounts/register/');
    await page.locator('#id_first_name').fill('Duplicate');
    await page.locator('#id_last_name').fill('User');
    await page.locator('#id_username').fill(TEST_USER); // already taken
    await page.locator('#id_email').fill('unique_email_test@example.local');
    await page.locator('#id_phone').fill('9876543211');
    await page.locator('#id_password1').fill('TestPass@123');
    await page.locator('#id_password2').fill('TestPass@123');
    await page.locator('#terms').check();

    await page.locator('button:has-text("Create Account")').click();

    // Submission should be blocked, staying on register with error alert
    await expect(page).toHaveURL(/\/accounts\/register\//);
    await expect(page.locator('.alert-danger')).toBeVisible();
  });

  test('AUTH-03: Login with valid credentials succeeds and opens user session', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires TEST_USER_USERNAME and TEST_USER_PASSWORD in .env');

    await loginAsCustomer(page);

    // Verify session by visiting protected profile
    await page.goto('/accounts/profile/');
    await expect(page).toHaveURL(/\/accounts\/profile\//);
  });

  test('AUTH-04: Login with incorrect password displays error message', async ({ page }) => {
    await page.goto('/accounts/login/');
    await page.locator('#id_username').fill(TEST_USER || 'sample_user');
    await page.locator('#id_password').fill('IncorrectPassword999!');
    await page.locator('button:has-text("Sign In")').click();

    await expect(page).toHaveURL(/\/accounts\/login\//);
    await expect(page.locator('.alert-danger')).toBeVisible();
  });

  test('AUTH-05: Logout terminates session and protected pages require login', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires TEST_USER_USERNAME and TEST_USER_PASSWORD in .env');

    await loginAsCustomer(page);
    await page.goto('/accounts/logout/');

    // After logout, visiting protected page redirects to login
    await page.goto('/accounts/profile/');
    await expect(page).toHaveURL(/\/accounts\/login\//);
  });

  test('AUTH-06: Unauthenticated user visiting /cart/ redirects to login', async ({ page }) => {
    await page.goto('/cart/');
    await expect(page).toHaveURL(/\/accounts\/login\//);
  });
});
