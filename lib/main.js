// Page entry for index.html. Moved out of the HTML so the site can run a strict
// Content-Security-Policy (script-src 'self' — no inline scripts, no importmap).
import { CONTENT } from '../content.js';
import { boot } from './engine.js?v=6cb459c';

const Q = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const WP0 = CONTENT.crises[0].waypoint;

document.title = CONTENT.title;
$('#brand-title').textContent = CONTENT.title;

const crawlCopy = $('#crawl-copy');
const h = document.createElement('h1'); h.textContent = CONTENT.title; crawlCopy.append(h);
const sub = document.createElement('p'); sub.className = 'sub'; sub.textContent = CONTENT.subtitle; crawlCopy.append(sub);
CONTENT.prologue.lines.forEach(line => { const p = document.createElement('p'); p.textContent = line; crawlCopy.append(p); });

CONTENT.memorial.forEach(line => { const li = document.createElement('li'); li.textContent = line; $('#memorial').append(li); });
const urls = new Set();
const addSrc = srcs => (srcs || []).forEach(([, u]) => u && urls.add(u));
addSrc(CONTENT.opener.sources); addSrc(CONTENT.notebook.sources); addSrc(CONTENT.finale.sources);
CONTENT.crises.forEach(c => addSrc(c.sources));
$('#source-count').textContent = `${urls.size} sources`;
$('#closing').textContent = CONTENT.finale.closing;

const pips = $('#pips');
CONTENT.crises.forEach(c => {
  const b = document.createElement('i');
  b.className = 'pip'; b.title = `${c.chapter}. ${c.title}`; b.setAttribute('aria-label', c.name);
  pips.append(b);
});

const game = boot({
  canvas: $('#stage'),
  hudRoot: $('#hud-root'),
  cut: $('#cut'),
  still: $('#still'),
});

const syncTimer = on => {
  $('#btn-timer').setAttribute('aria-pressed', String(on));
  $('#btn-timer').textContent = on ? '⏱ ON' : '⏱ OFF';
};
syncTimer(game.hud.timer.on);
game.onTimer(syncTimer);
$('#btn-timer').addEventListener('click', () => game.hud.timer.set(!game.hud.timer.on));

const updatePips = () => {
  const id = game.state.chapter;
  const idx = CONTENT.crises.findIndex(c => c.id === id);
  [...pips.children].forEach((el, i) => el.classList.toggle('on', game.state.started && idx >= 0 && i <= idx));
};

const chip = $('#checkpoint-chip');
game.onCheckpoint(({ chapter, title }) => {
  chip.textContent = `CHECKPOINT SET · Ch ${chapter} · ${title}`;
  chip.hidden = false;
  chip.classList.remove('show');
  void chip.offsetWidth;
  chip.classList.add('show');
  updatePips();
});
chip.addEventListener('animationend', () => { chip.classList.remove('show'); chip.hidden = true; });

const showContinue = () => {
  if (!game.state.started) return;
  const s = game.state;
  $('#continue-cta').textContent = `▶ CONTINUE · Ch ${s.chapterNum} · ${s.title}`;
  $('#continue-cta').hidden = false;
  $('#play-cta').hidden = true;
};
const hideContinue = () => { $('#continue-cta').hidden = true; };

const jumpPlay = Q.get('screen') || Q.get('c');
if (jumpPlay && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

let leftPlay = false;
game.onPause?.(() => { leftPlay = true; showContinue(); });
$('#play-cta').addEventListener('click', () => {
  leftPlay = false;
  $('#play-cta').hidden = true;
  hideContinue();
  game.start();
  updatePips();
  $('#controls').hidden = false;
  root.classList.add('is-started');
});
$('#continue-cta').addEventListener('click', () => { leftPlay = false; hideContinue(); game.resume(); });
$('#btn-pause').addEventListener('click', () => { if (!game.state.started) return; game.pause(); leftPlay = true; showContinue(); });
$('#btn-checkpoint').addEventListener('click', () => game.replayCheckpoint());
$('#btn-skip').addEventListener('click', () => game.skip());
$('#back-surface').addEventListener('click', () => $('#play').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));

let dirty = true, wasPlaying = false;
addEventListener('scroll', () => { dirty = true; }, { passive: true });
addEventListener('resize', () => { dirty = true; }, { passive: true });

const crawl = $('#crawl');
const root = $('#stage-root');
const still = $('#still');
function loop() {
  requestAnimationFrame(loop);
  if (!dirty) return;
  dirty = false;
  const crawlH = crawl.offsetHeight;
  const t = reduce ? 1 : Math.min(1, Math.max(0, scrollY / Math.max(1, crawlH - innerHeight)));
  if (reduce) {
    crawlCopy.style.transform = 'none';
    crawlCopy.style.opacity = '0';
  } else {
    crawlCopy.style.transform = `perspective(420px) rotateX(24deg) translateY(calc(100% - ${t * 190}%))`;
    crawlCopy.style.opacity = t > 0.85 ? String(Math.max(0, 1 - (t - 0.85) / 0.15)) : '1';
  }
  const playing = t >= 1;
  root.classList.toggle('is-play', playing);
  if (!playing) {
    $('#play-cta').hidden = true;
    $('#controls').hidden = true;
    if (game.state.started) { game.pause(); leftPlay = true; }
  } else if (game.state.started) {
    $('#controls').hidden = false;
    if (leftPlay && !wasPlaying) showContinue();
  } else {
    $('#play-cta').hidden = false;
  }
  wasPlaying = playing;

  if (!game.state.started) {
    const wp = reduce ? WP0 : {
      lat: lerp(-20, -89.67, t),
      lon: lerp(300, 129.78, t),
      alt: lerp(4.4, 1.6, t),
      sunLon: 90,
    };
    if (game.stage) game.stage.snap(wp);
    else still.style.transform = `translateY(${t * -8}%)`;
  }
}
dirty = true;
requestAnimationFrame(loop);

new IntersectionObserver(([e]) => {
  if (e.intersectionRatio < 0.6) {
    game.pause();
    if (game.state.started) leftPlay = true;
  } else if (leftPlay && game.state.started) {
    showContinue();
  }
}, { threshold: [0, 0.6] }).observe($('#stage-frame'));

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { game.pause(); if (game.state.started) leftPlay = true; }
  else if (leftPlay && game.state.started) showContinue();
});

const navFor = { play: $('a[href="#play"]'), dossier: $('a[href="#dossier"]'), hangar: $('a[href="#hangar"]'), sources: $('a[href="#sources"]') };
const navObs = new IntersectionObserver(entries => {
  const vis = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!vis) return;
  Object.values(navFor).forEach(a => a.removeAttribute('aria-current'));
  navFor[vis.target.id]?.setAttribute('aria-current', 'page');
}, { threshold: [0.35, 0.6], rootMargin: '-56px 0px 0px 0px' });
['play', 'dossier', 'hangar', 'sources'].forEach(id => navObs.observe($('#' + id)));

if (Q.get('debug') === '1') {
  document.body.classList.add('debug');
  $('#dev').hidden = false;
}

try {
  const { mountDossier, mountHangar } = await import('./hangar.js');
  mountDossier?.($('#dossier-root'), { onBack: () => $('#play').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) });
  mountHangar?.($('#hangar-root'), {});
} catch { /* hangar not merged yet */ }

if (jumpPlay) {
  location.hash = '#play';
  const bootPlay = (n = 0) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const crawlH = crawl.offsetHeight;
    const y = Math.max(0, crawlH - innerHeight);
    scrollTo(0, y);
    const t = reduce ? 1 : Math.min(1, Math.max(0, scrollY / Math.max(1, crawlH - innerHeight)));
    if (t < 1 && n < 45) { requestAnimationFrame(() => bootPlay(n + 1)); return; }
    leftPlay = false;
    $('#play-cta').hidden = true;
    hideContinue();
    game.start();
    if (game.state.paused) game.resume();
    updatePips();
    $('#controls').hidden = false;
    root.classList.add('is-started', 'is-play');
  };
  requestAnimationFrame(() => bootPlay(0));
}
