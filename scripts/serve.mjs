// node scripts/serve.mjs [port] — serve dist/ with the response headers from render.yaml.
//
// Why: the security and caching headers only exist on Render, so a CSP mistake would otherwise be
// discovered in production. This applies the same rules locally (path globs and all) so the site
// can be checked before it is deployed. Run `node scripts/build.mjs` first.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const ROOT = resolve('dist');
const PORT = Number(process.argv[2] || process.env.PORT || 8787);

if (!existsSync(join(ROOT, 'index.html'))) {
  console.error('dist/index.html not found — run `node scripts/build.mjs` first.');
  process.exit(1);
}

// ── headers from render.yaml (first service, `headers:` block) ───────────────
function readHeaderRules() {
  const yaml = readFileSync('render.yaml', 'utf8');
  const rules = [];
  const re = /- path:\s*(\S+)\s*\n\s*name:\s*(\S+)\s*\n\s*value:\s*(.+?)\s*\n/g;
  for (const [, path, name, value] of yaml.matchAll(re)) {
    // Header values are quoted in render.yaml (a CSP source list contains "data: blob:").
    const unquoted = value.replace(/^["']|["']$/g, '');
    rules.push({ path, name, value: unquoted });
  }
  return rules;
}

// Render's static-site header globs: /* = everything, /dir/* = that subtree,
// /*.ext = that extension at the root only, anything else = exact path.
function matches(pattern, pathname) {
  if (pattern === '/*') return true;
  if (pattern.endsWith('/*')) {
    const base = pattern.slice(0, -1);                 // keep the trailing slash
    return pathname.startsWith(base) || pathname === base.slice(0, -1);
  }
  if (pattern.startsWith('/*.')) {
    const ext = pattern.slice(2);                      // ".css"
    return pathname.endsWith(ext) && !pathname.slice(1).includes('/');
  }
  if (pattern.includes('**')) throw new Error(`unsupported header path pattern: ${pattern}`);
  return pathname === pattern;
}

const RULES = readHeaderRules();
const headersFor = pathname => {
  const out = {};
  for (const r of RULES) if (matches(r.path, pathname)) out[r.name] = r.value;
  return out;
};

// ── static file server ───────────────────────────────────────────────────────
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';

  const file = normalize(join(ROOT, pathname));
  const inside = file === ROOT || file.startsWith(ROOT + sep);
  const found = inside && existsSync(file) && statSync(file).isFile();

  const body = readFileSync(found ? file : join(ROOT, '404.html'));
  const headers = {
    'content-type': TYPES[extname(found ? file : '.html')] || 'application/octet-stream',
    'content-length': body.length,
    // Render's own defaults, so a missing rule looks the same locally as it does in production.
    'cache-control': 'public, max-age=0, s-maxage=300',
    'x-content-type-options': 'nosniff',
    ...headersFor(pathname),
  };
  res.writeHead(found ? 200 : 404, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`dist/ on http://127.0.0.1:${PORT} with ${RULES.length} header rules from render.yaml`);
  for (const r of RULES) console.log(`  ${r.path.padEnd(12)} ${r.name}`);
});
