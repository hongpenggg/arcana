/** Fails if the client build mentions a server secret. */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PATTERNS = [
  ['variable name', /OPENROUTER_API_KEY/],
  ['OpenRouter key', /\bsk-or-[A-Za-z0-9_-]{4,}/],
  ['Google API key', /AIza[0-9A-Za-z_-]{30,}/],
  ['VITE_ secret', /VITE_[A-Z_]*(KEY|SECRET|TOKEN)/],
  ['upstream endpoint', /openrouter\.ai\/api/],
];

export async function findSecrets(dir, env = process.env) {
  const found = [];
  const key = env.OPENROUTER_API_KEY;
  for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.(js|mjs|css|html|json|map|txt|svg)$/.test(entry.name)) continue;
    const file = path.join(entry.parentPath, entry.name);
    const text = await readFile(file, 'utf8');
    for (const [label, pattern] of PATTERNS) {
      if (pattern.test(text)) found.push(`${path.relative(dir, file)}: ${label}`);
    }
    if (key && key.length > 8 && text.includes(key)) {
      found.push(`${path.relative(dir, file)}: the configured key`);
    }
  }
  return found;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const found = await findSecrets(path.join(root, 'dist'));
    if (found.length) {
      console.error(`check:bundle failed:\n${found.join('\n')}`);
      process.exitCode = 1;
    } else {
      console.log('check:bundle passed: no secrets in dist.');
    }
  } catch (error) {
    console.error('check:bundle failed: build first.', error.message);
    process.exitCode = 1;
  }
}
