/** Things that only happen on a narrow screen. */
import { expect, overflow, READINGS, test } from './fixtures.js';

test('Grimoire filters fold behind a button so entries come first', async ({ page }) => {
  await page.goto('/oracles/runes');
  await READINGS.runes!(page);
  await page.getByRole('button', { name: 'Save to Grimoire' }).click();
  await expect(page.getByRole('button', { name: 'Saved to Grimoire' })).toBeVisible();
  await page.goto('/grimoire');
  await expect(page.getByRole('search').getByLabel('Search')).toBeVisible();
  await expect(page.getByLabel('Kind')).toBeHidden();
  await expect(page.locator('a[href^="/grimoire/"]')).toBeInViewport();
  const filter = page.getByRole('button', { name: 'Filter' });
  await expect(filter).toHaveAttribute('aria-expanded', 'false');
  await filter.click();
  await page.getByLabel('Kind').selectOption('crossroads');
  await expect(page.getByRole('button', { name: 'Filter (1 on)' })).toBeVisible();
  await expect(page.getByText('Nothing matches.', { exact: false })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test('a full tarot reading fits a 360 pixel screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/oracles/tarot?spread=celtic-cross');
  await READINGS.tarot!(page);
  await expect(page.getByRole('heading', { name: 'Meanings' })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});
