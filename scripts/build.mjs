// node scripts/build.mjs — assembles the publishable site into dist/ from an explicit allowlist.
//
// Render publishes dist/ (see render.yaml), so only what is listed here reaches the public site.
// Everything else in the repo stays private: docs (RUNBOOK/HANDOFF/PLAN/…), dev pages
// (prototypes.html, storyboard.html, story.html), graphify-out/, shots/, render.yaml, check.mjs, .git.
//
// The script fails (exit 1) when the published files reference something that is not in dist/,
// so a trimmed publish set can never ship a broken page or a broken module import.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, resolve, sep } from 'node:path';

const OUT = 'dist';

// Root files the game needs at runtime.
const ROOT_FILES = [
  'index.html',
  'hangar.html',
  'content.js',        // the story: single source of truth, imported by lib/main.js
  'favicon.svg',
  'CREDITS.md',        // fetched by lib/engine.js and linked from the footer
  'robots.txt',
  '404.html',
];

// Whole directories that ship as-is.
const DIRS = ['lib', 'vendor', 'assets'];

// Individual data files (data/artifacts.mjs is imported by lib/progress.js at runtime).
const DATA_FILES = ['data/missions.json', 'data/archive.js', 'data/artifacts.mjs'];

// Never copy these, even from an allowlisted directory.
const SKIP = new Set(['.DS_Store', 'Thumbs.db']);
const SKIP_EXT = new Set(['.md']);   // repo notes that live inside assets/ (e.g. assets/models/README.md)

const problems = [];
const fail = msg => problems.push(msg);
const bail = () => {
  if (!problems.length) return;
  console.error(`✗ ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
};

// ── 0. render.yaml sanity ───────────────────────────────────────────────────
// Header values must be quoted. A CSP source list contains "data: blob:", and a colon-space inside
// an unquoted YAML scalar makes the whole blueprint invalid — Render then rejects it or drops the
// headers, and nothing else in the build would notice.
const yaml = readFileSync('render.yaml', 'utf8');
const unquoted = [...yaml.matchAll(/^\s+value:\s*(.+)$/gm)]
  .map(m => m[1].trim())
  .filter(v => !/^(".*"|'.*')$/.test(v));
if (unquoted.length) {
  fail(`render.yaml: ${unquoted.length} header value(s) must be quoted (value: "…"), first offender: ${unquoted[0].slice(0, 60)}`);
}
if (!/^\s*staticPublishPath:\s*dist\s*$/m.test(yaml)) fail('render.yaml: staticPublishPath must be dist');
bail();

// ── 1. clean + copy ──────────────────────────────────────────────────────────
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const copyFile = (from, to = from) => {
  if (!existsSync(from)) return fail(`missing source file: ${from}`);
  mkdirSync(dirname(join(OUT, to)), { recursive: true });
  cpSync(from, join(OUT, to));
};

const copyDir = dir => {
  if (!existsSync(dir)) return fail(`missing source directory: ${dir}`);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const from = join(dir, entry.name);
    const to = join(OUT, dir, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(to, { recursive: true });
      copyDir(from);
    } else if (!SKIP_EXT.has(posix.extname(entry.name))) {
      mkdirSync(dirname(to), { recursive: true });
      cpSync(from, to);
    }
  }
};

for (const f of ROOT_FILES) copyFile(f);
for (const f of DATA_FILES) copyFile(f);
for (const d of DIRS) copyDir(d);

// ── 2. verify: everything the published files reference exists in dist/ ──────
const TEXT = new Set(['.html', '.js', '.mjs', '.css']);
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

const published = walk(OUT).filter(f => TEXT.has(posix.extname(f)));
const inDist = p => existsSync(join(OUT, p));

// Comments carry example paths ("see lib/era.js", GLTFLoader's doc examples), so scan without them.
const stripComments = (text, ext) => {
  let out = text.replace(/\/\*[\s\S]*?\*\//g, ' ');                    // /* … */ in JS and CSS
  out = out.replace(/(^|[\s({[,;])\/\/[^\n]*/g, '$1');               // // … (not the // in https://)
  if (ext === '.html') out = out.replace(/<!--[\s\S]*?-->/g, ' ');     // <!-- … -->
  return out;
};

// 2a. asset-ish paths written as strings (HTML src/href, JS fetch/Audio/TextureLoader, CSS url()).
//     A candidate only counts when it is delimited like a real reference — quote, paren or backtick
//     before it, and quote, paren, backtick, `?query` or a `${…}` template after it.
//     Paths are repo-relative in the source and dist/ mirrors the repo layout, so they resolve
//     the same way from the site root and from lib/*.css.
const ASSET_RE = /['"`(]((?:assets|data|lib|vendor)\/[A-Za-z0-9._/-]*|CREDITS\.md)(?=['")`?$])/g;
for (const file of published) {
  const ext = posix.extname(file);
  const text = stripComments(readFileSync(file, 'utf8'), ext);
  for (const [, raw] of text.matchAll(ASSET_RE)) {
    const p = raw.replace(/\/+$/, '');
    if (!p) continue;
    // Dynamic template paths (e.g. assets/models/${folder}/model.glb) collapse to a directory.
    const mustBeDir = !posix.extname(p);
    if (mustBeDir ? !existsSync(join(OUT, p)) : !inDist(p)) {
      fail(`${relative(OUT, file)} references ${raw}, which is not in ${OUT}/`);
    }
  }
}

// 2b. relative module specifiers must resolve inside dist/.
const SPEC_RE = /(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;
for (const file of published.filter(f => /\.(?:js|mjs)$/.test(f))) {
  const text = stripComments(readFileSync(file, 'utf8'), posix.extname(file));
  for (const [, spec] of text.matchAll(SPEC_RE)) {
    const clean = spec.split('?')[0].split('#')[0];
    const target = relative(OUT, resolve(dirname(file), clean));
    if (target.startsWith('..') || !existsSync(join(OUT, target))) {
      fail(`${relative(OUT, file)} imports ${spec}, which does not resolve inside ${OUT}/`);
    }
  }
}

// ── 3. report ────────────────────────────────────────────────────────────────
const size = f => statSync(f).size;
const files = walk(OUT);
const total = files.reduce((n, f) => n + size(f), 0);
const mb = n => (n / 1_000_000).toFixed(2);

if (problems.length) {
  console.error(`✗ ${problems.length} problem(s) in the publish set:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

console.log(`✓ ${OUT}/ ready · ${files.length} files · ${mb(total)} MB`);
console.log('  root:    ' + ROOT_FILES.join(', '));
console.log('  dirs:    ' + DIRS.join(', '));
console.log('  data:    ' + DATA_FILES.join(', '));
