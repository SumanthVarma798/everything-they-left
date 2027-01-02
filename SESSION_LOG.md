# Session log — 2 January 2027: hardening the Render deployment

Review of the Render deployment (deployed 1 January 2027), then the agreed fixes: publish only what
the game needs, add a Content-Security-Policy, add caching headers, cut the payload, and add
`robots.txt` / a 404 page. Render billing posture, branch protection and the optional items were
deliberately left for later.

## What shipped

### 1. Publish an allowlisted `dist/` instead of the repository root

`staticPublishPath: .` published everything in the repo: `render.yaml`, `check.mjs`, every `.md`,
`graphify-out/` (including `graph.html`, which loaded a third-party script from unpkg), `shots/`,
`prototypes.html`, `storyboard.html`, `story.html`.

- `scripts/build.mjs` assembles `dist/` from an explicit allowlist:
  `index.html`, `hangar.html`, `content.js`, `favicon.svg`, `CREDITS.md`, `robots.txt`, `404.html`,
  `lib/`, `vendor/`, `assets/` (minus `*.md`), `data/missions.json`, `data/archive.js`,
  `data/artifacts.mjs`.
- `render.yaml` now runs `node check.mjs && node scripts/build.mjs` and publishes `dist`.
- `dist/` is git-ignored.
- The build **fails** (exit 1, no deploy) when a published file references something that is not in
  `dist/`, when a relative module import does not resolve, when a `render.yaml` header value is
  unquoted, or when `staticPublishPath` is not `dist`.

Published set: **~43 MB → 27.5 MB, 127 files.**

### 2. `robots.txt` and a 404 page

- `robots.txt`: `Allow: /` (the game is meant to be read; the dev artifacts are simply gone).
- `404.html`: self-contained, inline CSS, no scripts and no relative URLs, because Render serves it
  for any unknown path.

### 3. Lighter assets (same resolution, same look)

| Asset | Before | After |
|---|---|---|
| `assets/textures/moon_4k` | 3.91 MB (jpg) | 2.81 MB (webp) |
| `assets/textures/stars_milky_way` | 1.91 MB (jpg) | 0.40 MB (webp) |
| `assets/textures/moon_2k` | 1.05 MB (jpg) | 0.66 MB (webp) |
| `assets/textures/earth_day` | 0.46 MB (jpg) | 0.18 MB (webp) |
| 9 model posters | 6.20 MB (png) | 0.41 MB (webp, alpha kept) |

First page load: **~7.2 MB → ~4.5 MB.** References updated in `lib/engine.js`, `lib/game.css`,
`data/artifacts.mjs`, `prototypes.html`, `storyboard.html`, `CREDITS.md` and `RUNBOOK.md`; the JPG
and PNG originals were removed (still in git history).

### 4. Caching headers

Render's default is `public, max-age=0, s-maxage=300` on every file: no browser caching and a
5-minute CDN TTL. New rules:

| Path | Cache-Control |
|---|---|
| `/vendor/*` | `public, max-age=31536000, immutable` (pinned: three.js r170, rough.js 4.6.6) |
| `/assets/*` | `public, max-age=604800, immutable` |
| `/lib/*`, `/data/*`, `/content.js` | `public, max-age=3600, s-maxage=86400` |
| `/*.html` | `public, max-age=0, must-revalidate` |

### 5. Content-Security-Policy, with no third-party origins

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; media-src 'self'; connect-src 'self' blob:;
worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
```

- **Fonts self-hosted**: `assets/fonts/*.woff2` (10 files, ~207 KB, latin subset) declared in
  `lib/fonts.css`, generated from the same Google Fonts request the pages used before — same
  families and weights, so nothing changes visually. The site no longer contacts Google.
- **No inline scripts**: the page scripts moved to `lib/main.js` and `lib/hangar-page.js`.
- **No importmap**: bare `three` specifiers became relative imports in `lib/stage3d.js`,
  `lib/model-viewer.js` and the four vendored three.js addons (each patched line is commented).
- `style-src 'unsafe-inline'` is required by the inline `<style>` in `index.html` and the `style=""`
  attributes that `lib/hud.js`, `lib/interactions.js` and `lib/archive-map.js` inject.
- `'wasm-unsafe-eval'` is the Draco decoder (WebAssembly, not JS eval); `connect-src blob:` is
  GLTFLoader fetching the textures embedded in a `.glb`.
- `prototypes.html`, `storyboard.html` and `story.html` gained `noindex, nofollow` (they are still
  reachable on the GitHub Pages mirror).

### 6. Hangar styling bug

`index.html` never linked `lib/hangar.css` (only `hangar.html` did), so the Hangar/Archive section
inside the game rendered unstyled. One line added.

### 7. Local preview with the production headers

`scripts/serve.mjs` serves `dist/` with the header rules read from `render.yaml`, so the CSP and
cache headers can be checked before deploying. Not used by the deploy; delete it if unwanted.

## Verification

- `node check.mjs` and `node scripts/build.mjs` both pass; `render.yaml` parses as YAML with all 11
  header rules.
- The built `dist/` was loaded in Chromium through `scripts/serve.mjs`, i.e. behind the exact
  production headers: **no console errors and no CSP violations**. WebP textures render, self-hosted
  fonts load, audio plays, and a Draco-compressed model with blob-embedded textures loads in the
  Hangar. The Hangar section is styled after the CSS fix.

Two problems were caught by that verification and fixed before shipping:

1. The first CSP **broke the Hangar 3D viewer** — WebAssembly compilation and `blob:` texture
   fetches were blocked (fixed with `'wasm-unsafe-eval'` and `connect-src blob:`).
2. The CSP line made `render.yaml` **invalid YAML** (`data: blob:` is a colon-space inside an
   unquoted scalar), which Render would have rejected. All header values are now quoted and
   `scripts/build.mjs` fails the build if an unquoted value reappears.

## Not done (agreed)

- **Billing posture** (item 2): whether a payment method is on file, and the pipeline spend limit.
  Render bills outbound bandwidth past 5 GB/month on Hobby at $0.15/GB with no spend cap; without a
  card the site is suspended for the rest of the month instead.
- **Branch protection on `main` and 2FA** (item 7): `main` is unprotected and auto-deploys, so any
  push ships JavaScript to every visitor.
- **Optional**: a Cloudflare zone in front of a custom domain (rate limiting / WAF), a decision on
  the GitHub Pages mirror, and gating `?debug=1` / `?unlock=all`.

## After deploying

- `curl -I https://everything-they-left.onrender.com/` should show the CSP and the new
  `Cache-Control` values (confirm they replaced Render's defaults).
- `/RUNBOOK.md`, `/graphify-out/graph.json`, `/story.html`, `/prototypes.html`,
  `/storyboard.html` should now return 404, and an unknown path should serve the new 404 page.
- Note: `/assets/*` is cached for 7 days in the browser, so an image replaced under the same
  filename will not reach returning visitors for up to a week — rename it or add a `?v=` query.
