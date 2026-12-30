// @vitest-environment node
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findSecrets } from './check-bundle-secrets.mjs';

describe('bundle secret check', () => {
  it('flags keys and passes clean output', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'bundle-'));
    await writeFile(path.join(dir, 'ok.js'), 'const risk="ask-or-tell"');
    expect(await findSecrets(dir, {})).toEqual([]);
    await writeFile(path.join(dir, 'bad.js'), 'k="sk-or-v1-abc";process.env.OPENROUTER_API_KEY');
    await writeFile(path.join(dir, 'env.js'), 'k="configured-value-123"');
    const found = await findSecrets(dir, { OPENROUTER_API_KEY: 'configured-value-123' });
    expect(found.sort()).toEqual([
      'bad.js: OpenRouter key',
      'bad.js: variable name',
      'env.js: the configured key',
    ]);
    await rm(dir, { recursive: true });
  });
});

describe('vercel.json', () => {
  it('rewrites app routes but never the API or real files', async () => {
    const config = JSON.parse(await readFile('vercel.json', 'utf8'));
    const pattern = new RegExp(`^${config.rewrites[0].source}$`);
    for (const route of ['/', '/oracles/tarot', '/grimoire/abc-123', '/atlas']) {
      expect(route).toMatch(pattern);
    }
    for (const file of ['/api/interpret', '/assets/index-a1.js', '/cards/rws/major-0.webp', '/favicon.svg']) {
      expect(file).not.toMatch(pattern);
    }
  });
});
