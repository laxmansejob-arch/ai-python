import { expect, test } from '@playwright/test';

test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await page.goto('/dashboard');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('navigating moves focus to the new page heading and updates the title', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Orders' }).click();
  await expect(page).toHaveTitle('Orders | SalesOps Portal');
  await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Orders' }).first()).toHaveAttribute('aria-current', 'page');
});

test('sortable column reports its sort order', async ({ page }) => {
  await page.goto('/orders');
  const totalHeader = page.getByRole('columnheader', { name: /Total/ });
  await totalHeader.getByRole('button').click();
  await expect(totalHeader).toHaveAttribute('aria-sort', 'ascending');
  await totalHeader.getByRole('button').click();
  await expect(totalHeader).toHaveAttribute('aria-sort', 'descending');
});

test('order status can be updated with the keyboard', async ({ page }) => {
  await page.goto('/orders?status=Pending');
  await page.getByRole('link', { name: /Order #/ }).first().click();
  await page.getByLabel('New status').selectOption('Processing');
  await page.getByRole('button', { name: 'Update status' }).press('Enter');
  await expect(page.getByText(/is now Processing/)).toBeVisible();
});
