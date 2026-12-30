/** Every route opens directly with one heading, no page errors and no sideways scroll. */
import { expect, overflow, test } from './fixtures.js';

const ROUTES = [
  '/', '/oracles', '/crossroads', '/encyclopedia', '/atlas', '/atlas/serpent', '/learn', '/learn/guide',
  '/learn/quizzes', '/learn/interpret', '/learn/history', '/learn/tarocchi', '/grimoire', '/grimoire/no-such-entry',
  '/daily', '/spreads', '/spreads/new', '/sources', '/no-such-room',
  ...['tarot', 'lenormand', 'iching', 'omikuji', 'kaucim', 'geomancy', 'runes'].flatMap((id) => [
    `/oracles/${id}`,
    `/encyclopedia/${id}`,
  ]),
  '/encyclopedia/tarot/major-0', '/encyclopedia/lenormand/1', '/encyclopedia/iching/1', '/encyclopedia/omikuji/1',
  '/encyclopedia/kaucim/1', '/encyclopedia/geomancy/fortuna-major', '/encyclopedia/runes/isaz',
];

for (const path of ROUTES) {
  test(`${path} loads directly`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    // Lazy chunks have arrived once no loading message is left.
    await expect(page.getByRole('status').filter({ hasText: /^(Loading|Opening|Laying)/ })).toHaveCount(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}

test('navigates from the home page to the oracle library', async ({ page }) => {
  await page.goto('/');
  await page.locator('a[href="/oracles"]:visible').first().click();
  await expect(page).toHaveURL(/\/oracles$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Oracle Library');
});

test('the preview server sends the headers from vercel.json', async ({ request }) => {
  const headers = (await request.get('/oracles/tarot')).headers();
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['x-frame-options']).toBe('DENY');
});
