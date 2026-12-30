/** Keeping readings, the daily card, Crossroads, custom spreads, keyboard and motion. */
import type { Locator, Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { expect, overflow, READINGS, stubInterpret, test } from './fixtures.js';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('Grimoire: save, reload, reopen, export, clear and import', async ({ page }) => {
  await page.goto('/oracles/runes');
  await READINGS.runes!(page);
  await page.getByRole('button', { name: 'Save to Grimoire' }).click();
  await page.getByRole('link', { name: 'Open this entry' }).click();
  await page.getByRole('textbox', { name: 'Your notes' }).fill('Kept across a reload.');
  await expect(page.getByRole('status').filter({ hasText: /Saved/ }).first()).toBeVisible();

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue('Kept across a reload.');
  await page.goto('/grimoire');
  await expect(page.getByRole('status').filter({ hasText: '1 entry' })).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export a backup (JSON)' }).click();
  const file = await (await download).path();
  expect(await readFile(file, 'utf8')).toContain('Kept across a reload.');

  await page.getByRole('button', { name: 'Clear everything' }).click();
  await page.getByLabel('Type clear to confirm').fill('clear');
  await page.getByRole('button', { name: 'Clear everything now' }).click();
  await expect(page.getByRole('heading', { name: 'The first page is blank' })).toBeVisible();

  await page.getByLabel('Import a backup').setInputFiles(file);
  await expect(page.getByText(/Entries: 1 added/)).toBeVisible();
  await page.getByRole('search').getByLabel('Search').fill('across a reload');
  await page.locator('a[href^="/grimoire/"]').click();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue('Kept across a reload.');
});

test('the daily card is drawn once and is the same after a reload', async ({ page }) => {
  await page.goto('/daily');
  await page.getByRole('button', { name: "Turn over today's card" }).click();
  const card = page.getByRole('article');
  const name = await card.getByRole('heading', { level: 2 }).textContent();
  await expect(card.getByRole('img')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Saved to Grimoire' })).toBeDisabled();
  await page.reload();
  await expect(card.getByRole('heading', { level: 2 })).toHaveText(name!);
  await expect(page.getByRole('button', { name: /Turn over today's card/ })).toHaveCount(0);
});

test('Crossroads with two systems, then found by kind in the Grimoire', async ({ page }) => {
  const posted = await stubInterpret(page);
  await page.goto('/crossroads');
  await page.getByLabel('Your question').fill('What should I weigh before moving?');
  await page.getByRole('checkbox', { name: 'Tarot' }).check();
  await page.getByRole('checkbox', { name: 'Runes' }).check();
  await page.getByRole('button', { name: 'Begin the readings' }).click();
  await page.getByRole('button', { name: 'Draw the tarot cards' }).click();
  await page.getByRole('button', { name: 'Draw the runes' }).click();
  await page.getByRole('button', { name: 'Interpret each reading' }).click();
  await expect(page.getByText('Stubbed reading interpretation.')).toHaveCount(2);
  await page.getByRole('button', { name: 'Compare the readings' }).click();
  await expect(page.getByText('Stubbed crossroads interpretation.')).toBeVisible();
  expect(posted.map((p) => p.kind)).toEqual(['reading', 'reading', 'crossroads']);
  await page.getByRole('button', { name: 'Save to Grimoire' }).click();
  await expect(page.getByRole('link', { name: 'Open the entry and reflect' })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  await page.goto('/grimoire?kind=crossroads');
  await expect(page.getByLabel('Kind')).toHaveValue('crossroads');
  await expect(page.locator('a[href^="/grimoire/"]')).toHaveCount(1);
});

test('Read it yourself keeps your own reading in the entry notes', async ({ page }) => {
  await page.goto('/learn/interpret');
  await page.getByRole('button', { name: 'Lay the cards' }).click();
  await page.getByLabel('Your reading').fill('Two of these look at each other.');
  await page.getByRole('button', { name: 'Compare with the traditional meanings' }).click();
  await page.getByRole('button', { name: 'Save to Grimoire' }).click();
  await page.getByRole('link', { name: 'Open this entry' }).click();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue('Two of these look at each other.');
});

test('a custom spread works in tarot and as a Lenormand line', async ({ page }) => {
  await page.goto('/spreads/new');
  await page.getByLabel('Name', { exact: true }).fill('Door and window');
  await page.getByLabel('Position 1 name').fill('The door');
  await page.getByRole('button', { name: 'Add a position' }).click();
  await page.getByLabel('Position 2 name').fill('The window');
  await page.getByRole('button', { name: 'Use with tarot' }).click();
  await expect(page).toHaveURL(/\/oracles\/tarot\?spread=custom-/);
  await expect(page.getByRole('radio', { name: /Door and window/ })).toBeChecked();
  await READINGS.tarot!(page);
  await expect(page.getByRole('heading', { name: '1. The door' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '2. The window' })).toBeVisible();

  await page.goto(page.url().replace('/tarot', '/lenormand'));
  await expect(page.getByLabel('Your spread')).toContainText('Door and window');
  await READINGS.lenormand!(page);
  await expect(page.getByText('The window').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save to Grimoire' })).toBeVisible();
});

/** Presses Tab until the target has focus, as someone without a pointer would. */
async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 80; i++) {
    if (await target.evaluate((node) => node === document.activeElement).catch(() => false)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error(`could not reach ${target.toString()} with Tab`);
}

test('a tarot reading by keyboard alone', async ({ page }) => {
  await stubInterpret(page);
  await page.goto('/oracles/tarot');
  await tabTo(page, page.getByRole('button', { name: 'Shuffle the pack' }));
  await page.keyboard.press('Enter');
  const stop = page.locator('.tarot-fan-card[tabindex="0"]');
  await tabTo(page, stop);
  await page.keyboard.press('ArrowLeft');
  for (let card = 0; card < 3; card++) {
    // No Tab needed between cards: focus moves to the next one by itself.
    await expect(stop).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('region', { name: 'Your spread' }).getByRole('heading', { level: 2 })).toBeFocused();
  await tabTo(page, page.getByRole('button', { name: 'Turn all over' }));
  await page.keyboard.press('Enter');
  await tabTo(page, page.getByRole('button', { name: 'Interpret this reading' }));
  await page.keyboard.press('Enter');
  await expect(page.getByText('Stubbed reading interpretation.')).toBeVisible();
  await tabTo(page, page.getByRole('button', { name: 'Save to Grimoire' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Saved to Grimoire' })).toBeVisible();
});

test.describe('motion', () => {
  test('with reduced motion the shuffle is skipped', async ({ page }) => {
    await page.goto('/oracles/lenormand');
    await page.getByRole('button', { name: 'Shuffle the deck' }).click();
    await expect(page.getByRole('button', { name: 'Skip animation' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Lay the next card' })).toBeVisible();
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => Number(a.effect?.getTiming().duration) > 200).length,
    );
    expect(running).toBe(0);
  });
});
