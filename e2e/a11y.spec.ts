/** axe, WCAG 2 A and AA, on the main routes and on a revealed reading. No rules are excluded. */
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, READINGS, stubInterpret, test } from './fixtures.js';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const ROUTES = [
  '/', '/oracles', '/crossroads', '/encyclopedia', '/encyclopedia/tarot', '/encyclopedia/tarot/major-0',
  '/encyclopedia/lenormand', '/encyclopedia/iching/1', '/encyclopedia/omikuji', '/encyclopedia/kaucim/1',
  '/encyclopedia/geomancy', '/encyclopedia/runes', '/atlas', '/atlas/serpent', '/learn', '/learn/guide',
  '/learn/quizzes', '/learn/interpret', '/learn/history', '/learn/tarocchi', '/grimoire', '/daily', '/spreads',
  '/spreads/new', '/sources', '/no-such-room',
  ...Object.keys(READINGS).map((id) => `/oracles/${id}`),
];

async function seriousViolations(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // By default axe re-fetches stylesheets by script, which our CSP rightly refuses for Google Fonts. Only the
  // orientation-lock rule (WCAG 2.1, outside these tags) reads that copy, so preload media alone.
  const { violations } = await new AxeBuilder({ page })
    .options({ preload: { assets: ['media'] } })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({ rule: v.id, nodes: v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')}: ${n.failureSummary}`) }));
}

for (const path of ROUTES) {
  test(`${path} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(await seriousViolations(page)).toEqual([]);
  });
}

for (const [system, take] of Object.entries(READINGS)) {
  test(`a revealed ${system} reading has no serious accessibility violations`, async ({ page }) => {
    await stubInterpret(page);
    await page.goto(`/oracles/${system}`);
    await take(page);
    await page.getByRole('button', { name: 'Interpret this reading' }).click();
    await expect(page.getByText('Stubbed reading interpretation.')).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
  });
}

test('the daily card, a Grimoire with an entry and three chosen Crossroads systems are accessible', async ({ page }) => {
  await page.goto('/daily');
  await page.getByRole('button', { name: "Turn over today's card" }).click();
  await expect(page.getByRole('article')).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await page.goto('/grimoire');
  await page.locator('a[href^="/grimoire/"]').first().click();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await page.goto('/crossroads');
  for (const name of ['Tarot', 'Lenormand', 'I Ching']) await page.getByRole('checkbox', { name }).check();
  expect(await seriousViolations(page)).toEqual([]);
});
