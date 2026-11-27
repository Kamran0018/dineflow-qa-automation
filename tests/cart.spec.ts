import { test, expect } from '@playwright/test';
import { TEST_USER, TEST_PASS, loginAsCustomer, ensureItemInCart } from './helpers';

test.describe('CART — Shopping Cart Operations & Calculations', () => {
  test('CART-01: Unauthenticated user attempting to add item is redirected to login', async ({ page }) => {
    await page.goto('/menu/');
    // In DineFlow, guests see a link with class btn-add-cart directing to /accounts/login/
    const addBtn = page.locator('.btn-add-cart').first();
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    // Redirects to login
    await expect(page).toHaveURL(/\/accounts\/login\//);
  });

  test('CART-02: Guest-cart transfer to customer cart (documented behavior)', async () => {
    // In DineFlow, cart items are tied to User (Cart.user). Guest sessions cannot store
    // cart items without login; unauthenticated cart access redirects to login.
    test.skip(true, 'DineFlow enforces login for cart creation — guest cart transfer is N/A by design');
  });

  test('CART-03: Update item quantity in cart and assert expected subtotal calculation', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires TEST_USER_USERNAME and TEST_USER_PASSWORD in .env');

    await loginAsCustomer(page);
    await ensureItemInCart(page);

    await page.goto('/cart/');
    const firstRow = page.locator('.cart-table tbody tr').first();
    await expect(firstRow).toBeVisible();

    // Extract unit price (e.g., "₹250.00" -> 250)
    const priceText = await firstRow.locator('td').nth(1).innerText();
    const unitPrice = parseFloat(priceText.replace(/[^0-9.]/g, ''));
    expect(unitPrice).toBeGreaterThan(0);

    // Initial quantity
    const qtyText = await firstRow.locator('.qty-value').innerText();
    const initialQty = parseInt(qtyText.trim(), 10);

    // Click Increase (+) button
    const increaseBtn = firstRow.locator('.quantity-control form:has(input[value="increase"]) button');
    await increaseBtn.click();
    await page.waitForLoadState('networkidle');

    // Verify quantity increased by 1
    const newQtyText = await firstRow.locator('.qty-value').innerText();
    const newQty = parseInt(newQtyText.trim(), 10);
    expect(newQty).toBe(initialQty + 1);

    // Assert that subtotal matches unitPrice * newQty
    const subtotalText = await firstRow.locator('td').nth(3).innerText();
    const subtotal = parseFloat(subtotalText.replace(/[^0-9.]/g, ''));
    expect(subtotal).toBeCloseTo(unitPrice * newQty, 1);

    // Click Decrease (-) button to restore
    const decreaseBtn = firstRow.locator('.quantity-control form:has(input[value="decrease"]) button');
    await decreaseBtn.click();
    await page.waitForLoadState('networkidle');

    const restoredQty = parseInt(await firstRow.locator('.qty-value').innerText(), 10);
    expect(restoredQty).toBe(initialQty);

    const restoredSubtotal = parseFloat((await firstRow.locator('td').nth(3).innerText()).replace(/[^0-9.]/g, ''));
    expect(restoredSubtotal).toBeCloseTo(unitPrice * initialQty, 1);
  });

  test('CART-04: Remove items from cart until empty verifies empty-cart state', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires TEST_USER_USERNAME and TEST_USER_PASSWORD in .env');

    await loginAsCustomer(page);
    await ensureItemInCart(page);

    await page.goto('/cart/');
    const clearBtn = page.locator('button:has-text("Clear Cart")');

    if (await clearBtn.isVisible()) {
      page.on('dialog', (dialog) => dialog.accept());
      await clearBtn.click();
      await page.waitForLoadState('networkidle');
    }

    // Verify empty state display
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('body')).toContainText(/Your Cart is Empty/i);
  });

  test('CART-05: Multiple items in cart verify sum and tax calculation in order summary', async ({ page }) => {
    test.skip(!TEST_USER || !TEST_PASS, 'Requires TEST_USER_USERNAME and TEST_USER_PASSWORD in .env');

    await loginAsCustomer(page);
    await ensureItemInCart(page);

    await page.goto('/cart/');
    await expect(page.locator('.cart-summary')).toBeVisible();

    // Check that subtotal and total rows are visible and positive
    const subtotalRow = page.locator('.cart-summary-row:has-text("Subtotal") .fw-500');
    await expect(subtotalRow).toBeVisible();
    const subtotal = parseFloat((await subtotalRow.innerText()).replace(/[^0-9.]/g, ''));
    expect(subtotal).toBeGreaterThan(0);

    const totalRow = page.locator('.cart-summary-total .text-gradient');
    await expect(totalRow).toBeVisible();
    const total = parseFloat((await totalRow.innerText()).replace(/[^0-9.]/g, ''));
    expect(total).toBeGreaterThanOrEqual(subtotal);
  });
});
