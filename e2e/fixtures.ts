/** Shared set-up: no test may leave a page error or a CSP violation behind, and /api is always a stub. */
import { expect, test as base, type Page } from '@playwright/test';

export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      // The preview server sends the CSP from vercel.json; Chromium reports anything it blocks on the console.
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) errors.push(message.text());
      });
      await use(errors);
      expect(errors, 'uncaught errors and CSP violations in the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export interface Posted {
  kind: string;
  question?: string;
  message?: string;
  result?: { systemId: string };
}

/** Answers /api/interpret as the real function would and records what was sent. */
export async function stubInterpret(page: Page): Promise<Posted[]> {
  const posted: Posted[] = [];
  await page.route('**/api/interpret', async (route) => {
    const body = route.request().postDataJSON() as Posted;
    posted.push(body);
    const text = body.kind === 'followup' ? 'Stubbed answer to your follow-up.' : `Stubbed ${body.kind} interpretation.`;
    await route.fulfill({ json: { text } });
  });
  return posted;
}

export async function failInterpret(page: Page): Promise<void> {
  await page.route('**/api/interpret', (route) =>
    route.fulfill({ status: 503, json: { error: { code: 'upstream_unavailable', message: 'down' } } }),
  );
}

export async function overflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click();

/** Takes each system from its opening screen to a fully revealed reading. */
export const READINGS: Record<string, (page: Page) => Promise<void>> = {
  tarot: async (page) => {
    await click(page, 'Shuffle the pack');
    await click(page, 'Draw for me');
    await click(page, 'Turn all over');
  },
  lenormand: async (page) => {
    await click(page, 'Shuffle the deck');
    await click(page, /^(Lay all|Deal the rest|Lay the rest)/);
    await click(page, 'Turn the cards over');
  },
  iching: async (page) => {
    await click(page, 'Take up the coins');
    for (let line = 0; line < 6; line++) await click(page, 'Toss the coins');
  },
  omikuji: async (page) => {
    await click(page, 'Draw without shaking');
    await click(page, /^Open drawer \d+$/);
  },
  kaucim: async (page) => {
    await click(page, 'Let a stick fall now');
    await click(page, 'Take the paper lot');
  },
  geomancy: async (page) => {
    await click(page, 'Smooth the sand');
    await click(page, 'Strike the rest for me');
    await click(page, 'Raise the shield');
    await click(page, 'Show the full chart');
  },
  runes: async (page) => {
    await click(page, 'Open the cloth');
    for (const stave of [1, 2, 3]) await click(page, `Stave ${stave}`);
  },
};
