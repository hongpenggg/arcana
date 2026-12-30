/**
 * @vercel/node transpiles each TypeScript file on its own and Node then loads the result as
 * native ESM, where an import without a real `.js` target fails at run time. This does the
 * same to api/, server/ and src/, then imports the function under plain Node.
 */
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.join(root, 'node_modules', '.cache');
await mkdir(cache, { recursive: true });
const out = await mkdtemp(path.join(cache, 'server-esm-'));

async function transpile(dir) {
  for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await transpile(relative);
    } else if (entry.name.endsWith('.ts') && !/\.(test|d)\.ts$/.test(entry.name)) {
      const { outputText } = ts.transpileModule(await readFile(path.join(root, relative), 'utf8'), {
        fileName: relative,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          verbatimModuleSyntax: false,
        },
      });
      const target = path.join(out, relative.replace(/\.ts$/, '.js'));
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, outputText);
    }
  }
}

try {
  for (const dir of ['api', 'server', 'src']) await transpile(dir);
  await writeFile(path.join(out, 'package.json'), '{"type":"module"}\n');
  await symlink(path.join(root, 'node_modules'), path.join(out, 'node_modules'), 'dir');

  const load = async (file) => import(pathToFileURL(path.join(out, file)).href);
  const api = await load('api/interpret.js');
  if (typeof api.default !== 'function') throw new Error('api/interpret has no default export');

  // Call it once so lazily evaluated paths are exercised too.
  let status = 0;
  const res = {
    setHeader() {},
    status(code) {
      status = code;
      return this;
    },
    json() {},
  };
  await api.default({ method: 'GET', headers: {}, socket: {} }, res);
  if (status !== 405) throw new Error(`expected 405 for GET, got ${status}`);
  console.log('check:server passed: api/interpret loads and answers under Node ESM.');
} catch (error) {
  console.error('check:server failed:', error.message);
  process.exitCode = 1;
} finally {
  await rm(out, { recursive: true, force: true });
}
