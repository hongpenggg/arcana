/** Serves /api/interpret from the Vite dev server, with the key kept in Node's environment. */
import { loadEnv, type Plugin } from 'vite';
import { LIMITS } from '../src/core/limits.js';

const SERVER_KEYS = ['OPENROUTER_API_KEY', 'OPENROUTER_MODEL', 'SITE_URL', 'APP_NAME'];

export function devApi(): Plugin {
  return {
    name: 'arcana-dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '');
      for (const key of SERVER_KEYS) process.env[key] ??= env[key] ?? '';
      let handle: Promise<(typeof import('../server/handler.js'))> | undefined;
      let run: ReturnType<(typeof import('../server/handler.js'))['createHandler']> | undefined;

      server.middlewares.use('/api/interpret', (req, res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        req.on('data', (chunk: Buffer) => {
          size += chunk.length;
          // Keep one byte over the limit so the handler can see it was exceeded.
          if (size <= LIMITS.requestBytes + chunk.length) chunks.push(chunk);
        });
        req.on('end', async () => {
          try {
            handle ??= server.ssrLoadModule('/server/handler.ts') as Promise<
              typeof import('../server/handler.js')
            >;
            run ??= (await handle).createHandler();
            const reply = await run({
              method: req.method,
              headers: req.headers,
              body: () => Buffer.concat(chunks).toString('utf8'),
              ip: req.socket.remoteAddress ?? 'local',
            });
            res.writeHead(reply.status, {
              ...reply.headers,
              'Content-Type': 'application/json',
            });
            res.end(JSON.stringify(reply.body));
          } catch (error) {
            server.config.logger.error(`dev api: ${String(error)}`);
            handle = undefined;
            res.writeHead(500).end();
          }
        });
      });
    },
  };
}
