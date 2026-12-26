import { expect, test } from '@playwright/test';

test.describe('shell', () => {
  let errors: string[];

  test.beforeEach(({ page }) => {
    errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
  });

  test.afterEach(() => expect(errors).toEqual([]));

  for (const path of ['/', '/oracles', '/oracles/tarot', '/encyclopedia', '/no-such-room']) {
    test(`${path} loads directly with one heading and no sideways scroll`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('navigates from the home page to the oracle library', async ({ page }) => {
    await page.goto('/');
    await page.locator('a[href="/oracles"]:visible').first().click();
    await expect(page).toHaveURL(/\/oracles$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
