import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Orders', path: '/orders' },
  { name: 'Order details', path: '/orders/1' },
  { name: 'Customers', path: '/customers' },
  { name: 'Add customer', path: '/customers/new' },
  { name: 'Accessibility statement', path: '/accessibility' },
];

// Scan every page with axe-core for WCAG 2.0, 2.1 and 2.2 A/AA rules, in both themes.
for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
    });

    for (const { name, path } of pages) {
      test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('main h1')).toBeVisible();
        await page.waitForLoadState('networkidle');

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
      });
    }
  });
}

test('form errors are shown in a focused summary and linked to fields', async ({ page }) => {
  await page.goto('/customers/new');
  await page.getByRole('button', { name: 'Add customer' }).click();

  const summary = page.getByRole('alert').filter({ hasText: 'There is a problem' });
  await expect(summary).toBeFocused();
  await expect(page.getByLabel('Company name')).toHaveAttribute('aria-invalid', 'true');

  await summary.getByRole('link', { name: /email/i }).click();
  await expect(page.getByLabel('Email')).toBeFocused();
});
