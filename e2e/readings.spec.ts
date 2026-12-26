/** Each of the seven systems: a reading, an interpretation, a follow-up, and a failing service. */
import { expect, failInterpret, overflow, READINGS, stubInterpret, test } from './fixtures.js';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const [system, take] of Object.entries(READINGS)) {
  test(`${system}: reading, interpretation and follow-up`, async ({ page }) => {
    const posted = await stubInterpret(page);
    await page.goto(`/oracles/${system}`);
    await take(page);
    await page.getByRole('button', { name: 'Interpret this reading' }).click();
    await expect(page.getByText('Stubbed reading interpretation.')).toBeVisible();
    await page.getByLabel('Your follow-up question').fill('What should I watch for?');
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(page.getByText('Stubbed answer to your follow-up.')).toBeVisible();
    expect(posted.map((p) => [p.kind, p.result?.systemId])).toEqual([
      ['reading', system],
      ['followup', system],
    ]);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test(`${system}: the reading stays usable when the service fails`, async ({ page }) => {
    await failInterpret(page);
    await page.goto(`/oracles/${system}`);
    await take(page);
    await page.getByRole('button', { name: 'Interpret this reading' }).click();
    const alert = page.getByRole('alert').filter({ hasText: 'not answering' });
    await expect(alert).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Try again' })).toBeVisible();
    await page.getByRole('button', { name: 'Save to Grimoire' }).click();
    await expect(page.getByRole('button', { name: 'Saved to Grimoire' })).toBeDisabled();
    await page.getByRole('link', { name: 'Open this entry' }).click();
    await expect(page).toHaveURL(/\/grimoire\/.+/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });
}
