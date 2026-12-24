import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

const WORKER_ROUTE_PREFIXES = ['/api/'];
const WORKER_EXACT_ROUTES = new Set([
  '/healthz',
  '/robots.txt',
  '/llms.txt',
  '/llms-full.txt',
  '/sitemap.xml',
  '/news-sitemap.xml',
]);

function installInMemoryCacheApi(): void {
  const g = globalThis as unknown as {
    caches?: {
      default?: {
        match: (req: Request | string) => Promise<Response | undefined>;
        put: (req: Request | string, res: Response) => Promise<void>;
      };
    };
  };
  if (g.caches?.default) return;

  const store = new Map<string, {res: Response; expiresAt: number}>();
  g.caches = {
    default: {
      async match(req: Request | string): Promise<Response | undefined> {
        const key = typeof req === 'string' ? req : req.url;
        const entry = store.get(key);
        if (!entry) return undefined;
        if (Date.now() > entry.expiresAt) {
          store.delete(key);
          return undefined;
        }
        return entry.res.clone();
      },
      async put(req: Request | string, res: Response): Promise<void> {
        const key = typeof req === 'string' ? req : req.url;
        const cc = res.headers.get('cache-control') || '';
        const match = cc.match(/max-age=(\d+)/i);
        const ttlMs = match ? Number(match[1]) * 1000 : 15 * 60 * 1000;
        store.set(key, {res: res.clone(), expiresAt: Date.now() + ttlMs});
      },
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'local-worker-api-middleware',
        apply: 'serve',
        configureServer(server): void {
          installInMemoryCacheApi();
          const workerEnv = {
            GNEWS_API_KEY: env.GNEWS_API_KEY || process.env.GNEWS_API_KEY || '',
            APP_URL: env.APP_URL || process.env.APP_URL || '',
            ASSETS: {
              fetch: async (req: Request): Promise<Response> => {
                const url = new URL(req.url);
                const indexPath = path.resolve(__dirname, 'index.html');
                if (url.pathname === '/' || !path.extname(url.pathname)) {
                  const html = fs.existsSync(indexPath)
                    ? fs.readFileSync(indexPath, 'utf-8')
                    : '';
                  return new Response(html, {
                    status: 200,
                    headers: {'Content-Type': 'text/html; charset=utf-8'},
                  });
                }
                return new Response('Not Found', {status: 404});
              },
            },
          };

          server.middlewares.use(async (req, res, next) => {
            const rawUrl = req.url || '/';
            const pathname = rawUrl.split('?')[0] || '/';
            const isWorkerRoute =
              WORKER_EXACT_ROUTES.has(pathname) ||
              WORKER_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
            if (!isWorkerRoute) {
              next();
              return;
            }

            try {
              const mod = (await server.ssrLoadModule('/src/worker.ts')) as {
                default: {
                  fetch: (
                    request: Request,
                    env: typeof workerEnv,
                    ctx: {waitUntil: (p: Promise<unknown>) => void; passThroughOnException: () => void}
                  ) => Promise<Response> | Response;
                };
              };
              const host = req.headers.host || 'localhost:3000';
              const proto =
                (typeof req.headers['x-forwarded-proto'] === 'string'
                  ? req.headers['x-forwarded-proto'].split(',')[0].trim()
                  : '') || 'http';
              const webReq = new Request(`${proto}://${host}${rawUrl}`, {
                method: req.method || 'GET',
                headers: req.headers as Record<string, string>,
              });
              const ctx = {
                waitUntil: (p: Promise<unknown>): void => {
                  void p.catch(() => {});
                },
                passThroughOnException: (): void => {},
              };
              const webRes = await mod.default.fetch(webReq, workerEnv, ctx);
              res.statusCode = webRes.status;
              webRes.headers.forEach((value, key) => {
                res.setHeader(key, value);
              });
              const body = Buffer.from(await webRes.arrayBuffer());
              res.end(body);
            } catch (err) {
              next(err);
            }
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'safari-compatible-css-media-ranges',
        apply: 'build',
        generateBundle(_options, bundle): void {
          for (const asset of Object.values(bundle)) {
            if (asset.type === 'asset' && asset.fileName.endsWith('.css') && typeof asset.source === 'string') {
              asset.source = asset.source
                .replace(/@media\s*\(width\s*>=\s*([^)]+)\)/g, '@media (min-width:$1)')
                .replace(/@media\s*\(width\s*<=\s*([^)]+)\)/g, '@media (max-width:$1)');
            }
          }
        },
      },
    ],
    build: {
      cssTarget: 'safari15',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
