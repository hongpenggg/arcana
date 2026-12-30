/** Serves the response headers in vercel.json from `vite preview`, so the end-to-end tests run under the real CSP. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

export function vercelHeaders(): Plugin {
  return {
    name: 'arcana-vercel-headers',
    configurePreviewServer(server) {
      const config = JSON.parse(readFileSync(join(server.config.root, 'vercel.json'), 'utf8')) as { headers: HeaderRule[] };
      // The sources used here are plain paths with "(.*)", which read the same as regular expressions.
      const rules = config.headers.map((rule) => ({ test: new RegExp(`^${rule.source}$`), headers: rule.headers }));
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '/').split('?')[0]!;
        for (const rule of rules) {
          if (rule.test.test(path)) for (const { key, value } of rule.headers) res.setHeader(key, value);
        }
        next();
      });
    },
  };
}
