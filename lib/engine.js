import { CONTENT as story } from '../content.js';
import { mountInteraction, SPEED } from './interactions.js';
import { mountHud } from './hud.js';
import { createStage } from './stage3d.js';
import { ensurePencil, drawPlan } from './notebook.js';
import { eraFrame, eraOf } from './era.js';
import { mountSalvageMap } from './archive-map.js';
import { ids, PROGRESS } from './progress.js';

const $ = selector => document.querySelector(selector);
const game = $('#game'), gameContent = $('#game-content'), cut = $('#cut');
const nextButton = $('#next'), skipButton = $('#skip'), pauseButton = $('#pause-button');
const pauseLayer = $('#pause-layer'), debug = $('#dev');
const query = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const chapters = story.crises;
const { opener, finale, prologue, salvageMap } = story;
const beats = [];
const add = (type, data = {}) => beats.push({ type, ...data });
const lines = (list, data = {}) => list.forEach((text, i) => add('line', { text, ...data, screen: i ? undefined : data.screen }));
const relives = (part, group, data = {}) => part.relive.forEach((scene, i) => add('relive', {
  scene, group, unlock: ids.moment(group, i), ...data,
}));

add('title', { screen: 'title' });
lines(prologue.lines, { screen: 'prologue', image: prologue.img });
add('hold', { screen: 'opener' });
add('line', { text: opener.result, result: true });
lines(opener.lines);
relives(opener, 'opener');
add('wonder', { text: opener.wonder });
lines(story.motivation);
add('notebook');

chapters.forEach(chapter => {
  add('alarm', { chapter });
  add('finds', { chapter });
  add('act', { chapter });
  add('payoff', { chapter });
  relives(chapter, chapter.id, { chapter });
  add('wonder', { chapter, text: chapter.wonder });
  if (chapter.hook) add('line', { chapter, text: chapter.hook });
  if (chapter.payoff.unlocks === 'salvageMap') {
    add('map', { screen: 'map' });
  }
});

lines(finale.reply, { screen: 'epilogue', image: finale.img });
relives(finale, 'finale', { seconds: 4 });
add('impossible');
lines([finale.plaque.lead], { image: finale.img });
add('plaque');
lines(finale.plaque.after, { image: finale.img });
lines(finale.choice, { image: finale.img });
add('wonder', { text: finale.closing, image: finale.img, audio: finale.audio });
add('wonder', { text: finale.last, image: finale.img });
add('credits', { screen: 'credits' });

const titleWaypoint = { lat: 10, lon: -35, alt: 3.4, sunLon: 60 };
const canvas = $('#stage');
canvas.hidden = false;
const stage = createStage(canvas, {
  moon: matchMedia('(max-width: 700px)').matches ? 'assets/textures/moon_2k.jpg' : 'assets/textures/moon_4k.jpg',
  earth: 'assets/textures/earth_day.jpg',
  stars: 'assets/textures/stars_milky_way.jpg',
});
canvas.hidden = !stage;
$('.still').hidden = !!stage;
stage?.snap(titleWaypoint);

let cursor = -1, active = null, map = null, frame, delay = null;
let paused = false, pauseRequest = 0, pauseMenu, previousFocus;
let holdSeconds = 0, misses = 0, hintShown = false;
let audio, clip, audioRequest = 0;
const missions = fetch('data/missions.json').then(response => {
  if (!response.ok) throw new Error('Mission archive unavailable.');
  return response.json();
}).catch(() => null);

const hud = mountHud($('#world'), {
  waypoints: salvageMap.beats.filter(beat => beat.salvage).map(beat => beat.match.toUpperCase()),
  onTimer: value => active?.setTimer(value),
});

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function scene(className, image) {
  const root = node('section', 'scene ' + className);
  if (image) {
    const background = node('img', 'scene-image');
    background.src = image;
    background.alt = '';
    root.append(background);
  }
  cut.append(root);
  return root;
}

function paper(title) {
  const card = node('article', 'paper');
  card.append(node('h2', '', title));
  scene('scene-scroll paper-scene').append(card);
  return card;
}

function sketch(src) {
  const image = node('img', 'sketch');
  image.src = src;
  image.alt = '';
  const figure = node('figure', 'taped');
  figure.append(image);
  return figure;
}

function playClip(src, start = 0, duration = 5) {
  if (!src || !audio) return;
  const request = ++audioRequest;
  fetch(src)
    .then(response => response.arrayBuffer())
    .then(buffer => audio.decodeAudioData(buffer))
    .then(buffer => {
      if (request !== audioRequest || start >= buffer.duration) return;
      clip = audio.createBufferSource();
      clip.buffer = buffer;
      clip.connect(audio.destination);
      clip.start(0, start, Math.min(duration, buffer.duration - start));
    })
    .catch(() => {}); // Captions carry the story when optional audio is unavailable.
}

function stopClip() {
  audioRequest++;
  if (clip) { clip.stop(); clip.disconnect(); clip = null; }
}

function unlockAudio() {
  if (typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  audio.resume().catch(() => {});
}

function alarmSound() {
  if (audio?.state !== 'running') return;
  const start = audio.currentTime;
  for (let i = 0; i < 6; i++) {
    const tone = audio.createOscillator(), volume = audio.createGain();
    const time = start + i * .12;
    tone.frequency.value = i % 2 ? 660 : 880;
    volume.gain.setValueAtTime(.04, time);
    volume.gain.exponentialRampToValueAtTime(.001, time + .1);
    tone.connect(volume).connect(audio.destination);
    tone.start(time);
    tone.stop(time + .1);
  }
}

function clock(duration, onTick, onEnd) {
  let elapsed = 0, previous = performance.now();
  function tick(now) {
    if (!paused) elapsed += (now - previous) * SPEED;
    previous = now;
    onTick?.(elapsed);
    if (elapsed >= duration) onEnd?.();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

function showHold(isTitle) {
  const root = scene('title-scene');
  if (isTitle) root.append(node('p', 'game-kicker', story.subtitle), node('h1', '', story.title));
  root.append(node('p', '', isTitle ? opener.prompt.split(' Press')[0] : opener.prompt));
  const button = node('button', 'game-button game-hold', isTitle ? 'Hold to begin' : 'Hold for Bhoomi');
  button.type = 'button';
  const status = node('p', 'hold-status', isTitle ? 'Hold Space or press and hold the button' : '');
  status.id = 'hold-status';
  button.setAttribute('aria-describedby', status.id);
  root.append(button, status);

  const minimum = isTitle ? 400 : 1000;
  const initialHint = status.textContent;
  let started = null;
  function hold() {
    if (started !== null || paused) return;
    unlockAudio();
    started = performance.now();
    button.setAttribute('data-holding', '');
    function tick(now) {
      status.textContent = ((now - started) / 1000).toFixed(1) + ' s';
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function release(commit) {
    if (started === null) return;
    const elapsed = performance.now() - started;
    started = null;
    cancelAnimationFrame(frame);
    button.removeAttribute('data-holding');
    if (!commit) { status.textContent = initialHint; return; }
    if (elapsed < minimum) { status.textContent = 'Hold a little longer.'; return; }
    if (!isTitle) holdSeconds = elapsed / 1000;
    advance();
  }
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    hold();
  });
  button.addEventListener('pointerup', () => release(true));
  button.addEventListener('pointercancel', () => release(false));
  button.addEventListener('lostpointercapture', () => release(false));
  button.addEventListener('blur', () => release(false));
  const holdKey = event => event.key === ' ' || event.key === 'Enter';
  button.addEventListener('keydown', event => {
    if (!holdKey(event)) return;
    event.preventDefault();
    if (!event.repeat) hold();
  });
  button.addEventListener('keyup', event => { if (holdKey(event)) release(true); });
  button.focus({ preventScroll: true });
}

function showLine(beat) {
  const text = beat.result ? beat.text.replace('{s}', holdSeconds.toFixed(1)) : beat.text;
  const card = node('div', 'letterbox'), line = node('p');
  line.setAttribute('aria-label', text);
  card.append(line);
  scene('line-scene', beat.image).append(card);
  const typeTime = reducedMotion.matches ? 0 : Array.from(text).length * 1000 / 45;
  line.textContent = typeTime ? '' : text;
  delay = () => { line.textContent = text; delay = null; };
  clock(typeTime + 1500, elapsed => {
    if (delay && typeTime) line.textContent = text.slice(0, Math.floor(elapsed / typeTime * text.length));
    if (delay && elapsed >= typeTime) delay();
  }, advance);
}

function showAlarm(chapter) {
  PROGRESS.unlock(ids.chapter(chapter.id));
  hud.setObjective(chapter.objective);
  hud.unlock(['objective'], false);
  const card = node('article', 'console-card');
  card.append(node('div', 'game-kicker', chapter.alarm.status), node('h2', '', chapter.title), node('p', '', chapter.alarm.log));
  scene('alarm-scene').append(card);
  if (chapter.alarm.plan) {
    const plan = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    plan.setAttribute('class', 'plan-svg');
    plan.setAttribute('role', 'img');
    plan.setAttribute('aria-label', 'Bhoomi’s sketch of ' + chapter.alarm.plan.replaceAll('-', ' '));
    card.append(plan);
    drawPlan(plan, chapter.alarm.plan);
  }
  alarmSound();
}

function showFinds(chapter) {
  ensurePencil();
  const card = paper('Bhoomi’s notebook');
  chapter.finds.forEach((find, i) => {
    PROGRESS.unlock(ids.find(chapter.id, i));
    const entry = node('article');
    if (find.img) entry.append(sketch(find.img));
    entry.append(node('p', '', find.text));
    if (find.projected) entry.append(node('small', 'paper-note', 'PROJECTED · ' + find.basis));
    card.append(entry);
  });
}

function focusInteraction() {
  hud.panel.querySelector('.int-body button:not(:disabled), .int-body input')?.focus({ preventScroll: true });
}

function showInteraction(chapter) {
  hud.setObjective(chapter.objective);
  hud.unlock(['objective'], false);
  active = mountInteraction(hud.panel, chapter.interaction, {
    timerOn: hud.timer.on,
    onStart: focusInteraction,
    onWin() {
      PROGRESS.unlock(ids.fix(chapter.id));
      advance();
    },
    onMiss() {
      hud.fail();
      misses++;
      if (misses >= 3 && !hintShown) {
        hintShown = true;
        hud.toast('Want to read at your own pace? Turn off the timer ↗');
      }
    },
  });
}

function showPayoff(chapter) {
  hud.unlock(chapter.hudUnlock);
  const card = node('article', 'console-card');
  card.append(node('div', 'game-kicker', 'SOLVED BEFORE · ' + chapter.payoff.solvedBefore));
  for (const line of chapter.payoff.lines) card.append(node('p', '', line));
  scene('payoff-scene').append(card);
}

function showRelive(beat) {
  PROGRESS.unlock(beat.unlock);
  const { scene: memory } = beat;
  const root = scene(memory.projected ? 'scene-scroll paper-scene' : 'relive-scene');
  if (memory.projected) {
    const page = node('article', 'paper');
    page.append(node('h2', '', 'PROJECTED · ' + memory.year), node('p', '', memory.text), node('small', 'paper-note', memory.basis));
    root.append(page);
  } else {
    if (memory.img) root.append(eraFrame(memory.img, memory.year, { date: memory.date, live: memory.live }));
    const caption = node('div', 'letterbox');
    if (!memory.img) caption.append(node('div', 'game-kicker', eraOf(memory.year).label + ' · ' + memory.year));
    caption.append(node('p', '', memory.text));
    root.append(caption);
  }
  playClip(memory.audio, memory.audioStart, memory.audioDur);
  clock((beat.seconds ?? 8) * 1000, null, advance);
}

function showMap(beat) {
  PROGRESS.unlock(ids.screen('map'));
  nextButton.hidden = true;
  const root = scene('scene-scroll map-scene');
  const archive = node('div');
  root.append(archive);
  missions.then(data => {
    if (beats[cursor] !== beat) return;
    if (!data) {
      archive.append(node('p', '', 'The mission archive could not load.'));
      nextButton.hidden = false;
      return;
    }
    map = mountSalvageMap(archive, {
      ...salvageMap,
      missions: data,
      moonTexture: 'assets/textures/moon_2k.jpg',
      earthTexture: 'assets/textures/earth_day.jpg',
      onYear(year) {
        PROGRESS.unlockMany(salvageMap.beats.filter(item => item.match && item.year <= year).map(item =>
          item.salvage ? ids.artifact(item.salvage) : ids.mission(item.match)));
      },
      onDone() {
        nextButton.hidden = false;
        if (!paused) nextButton.focus({ preventScroll: true });
      },
    });
    if (!paused) archive.querySelector('input')?.focus({ preventScroll: true });
  });
}

function showImpossible() {
  ensurePencil();
  const card = paper(finale.heading);
  card.append(node('small', 'paper-note', finale.note));
  for (const row of finale.rows) {
    const entry = node('article');
    if (row.img) entry.append(sketch(row.img));
    entry.append(node('p', '', row.imagined), node('p', '', row.real));
    entry.append(node('small', 'paper-note', row.projected ? 'PROJECTED · ' + row.basis : row.gap));
    card.append(entry);
  }
}

function showCredits() {
  const credits = node('article', 'credits');
  credits.append(node('h2', '', 'In memory'));
  const memorial = node('ul');
  story.memorial.forEach(name => memorial.append(node('li', '', name)));
  credits.append(memorial, node('h2', '', 'Credits and sources'));
  const sources = node('ul');
  const links = new Map([
    ['Solar System Scope · textures · CC BY 4.0', 'https://www.solarsystemscope.com/textures/'],
    ['Nathan Hughes Hamilton · Sarabhai photograph · CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
    ['ISRO · imagery · Government Open Data License India', 'https://data.gov.in/government-open-data-license-india'],
    ['Wikipedia contributors · mission data · CC BY-SA 4.0', 'https://en.wikipedia.org/wiki/List_of_missions_to_the_Moon'],
    ['Full media, model and code credits', 'CREDITS.md'],
    ...[opener, story.notebook, ...chapters, finale].flatMap(part => part.sources),
  ]);
  for (const [label, url] of links) {
    const item = node('li'), link = node('a', '', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    item.append(link);
    sources.append(item);
  }
  credits.append(sources);
  scene('scene-scroll').append(credits);
}

const render = {
  title() {
    showHold(true);
    if (!reducedMotion.matches) stage?.flyTo({ ...titleWaypoint, lon: -18 }, 30);
  },
  hold: () => showHold(false),
  line: showLine,
  alarm: ({ chapter }) => showAlarm(chapter),
  finds: ({ chapter }) => showFinds(chapter),
  act: ({ chapter }) => showInteraction(chapter),
  payoff: ({ chapter }) => showPayoff(chapter),
  relive: showRelive,
  notebook() {
    const card = paper('Bhoomi’s notebook');
    for (const line of story.notebook.lines) card.append(node('p', '', line));
  },
  wonder(beat) {
    scene('wonder-scene', beat.image).append(node('p', '', beat.text));
    playClip(beat.audio);
  },
  map: showMap,
  impossible: showImpossible,
  plaque() {
    const card = node('article', 'plaque');
    card.append(node('h2', '', finale.plaque.text));
    scene('scene-scroll').append(card);
  },
  credits: showCredits,
};

function restoreHud(beat, index) {
  $('#world').querySelectorAll('[data-hud]').forEach(part => part.classList.add('off'));
  if (index <= beats.findIndex(item => item.type === 'hold')) return;
  hud.unlock(opener.hudUnlock, false);
  const previousChapters = beats.slice(0, index).filter(item => item.type === 'payoff').map(item => item.chapter);
  for (const chapter of previousChapters) hud.unlock(chapter.hudUnlock, false);
  hud.setObjective((beat.chapter ?? previousChapters.at(-1))?.objective ?? '');
  if (beat.chapter || previousChapters.length) hud.unlock(['objective'], false);
}

function show(index, direct = false) {
  if (index < 0 || index >= beats.length || paused) return;
  const prior = beats[cursor], beat = beats[index];
  cancelAnimationFrame(frame);
  delay = null;
  stopClip();
  active?.destroy();
  map?.destroy();
  active = map = null;
  cut.replaceChildren();
  cursor = index;
  game.dataset.beat = beat.type;
  game.dataset.chapter = beat.chapter?.id ?? '';
  debug.value = [beat.screen, beat.chapter?.id, beat.type].filter(Boolean).join(' / ');
  nextButton.hidden = ['title', 'hold', 'act', 'map'].includes(beat.type);
  nextButton.textContent = beat.type === 'credits' ? 'Play again' : 'Continue';
  skipButton.hidden = beat.type !== 'relive';

  if (direct) {
    const previousChapter = beats.slice(0, index).findLast(item => item.chapter)?.chapter;
    restoreHud(beat, index);
    stage?.snap(beat.chapter?.waypoint ?? previousChapter?.waypoint ?? titleWaypoint);
  } else if (beat.type === 'alarm' && prior?.chapter !== beat.chapter) {
    if (reducedMotion.matches) stage?.snap(beat.chapter.waypoint);
    else stage?.flyTo(beat.chapter.waypoint);
  }
  if (prior?.type === 'hold') hud.unlock(opener.hudUnlock, false);
  if (beat.screen === 'epilogue') PROGRESS.unlock(ids.screen('epilogue'));
  if (beat.result && holdSeconds) playClip(opener.audio);
  render[beat.type](beat);
  if (!nextButton.hidden) nextButton.focus({ preventScroll: true });
}

function advance() { show(cursor + 1); }

function continueStory() {
  if (paused || nextButton.hidden) return;
  if (beats[cursor].type === 'credits') { holdSeconds = 0; misses = 0; hintShown = false; show(0, true); }
  else if (delay) delay();
  else advance();
}

function skipRelives() {
  const beat = beats[cursor];
  if (beat.type !== 'relive') return;
  const next = beats.findIndex((item, i) => i > cursor && item.group !== beat.group);
  show(next);
}

function setPaused(value) {
  paused = value;
  game.toggleAttribute('data-paused', value);
  gameContent.inert = value;
  pauseLayer.hidden = !value;
  active?.setPaused(value);
  hud.setPaused(value);
  map?.setPaused(value);
  if (value) audio?.suspend().catch(() => {});
  else audio?.resume().catch(() => {});
}

function resume() {
  pauseRequest++;
  pauseMenu = null;
  pauseLayer.replaceChildren();
  setPaused(false);
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  else if (active) focusInteraction();
  else if (!nextButton.hidden) nextButton.focus({ preventScroll: true });
}

async function pause() {
  if (paused || beats[cursor].type === 'title') return;
  previousFocus = document.activeElement;
  previousFocus?.blur();
  setPaused(true);
  const request = ++pauseRequest;
  const loading = node('button', 'game-button pause-loading', 'Resume');
  loading.addEventListener('click', resume);
  pauseLayer.append(loading);
  loading.focus();
  try {
    const [{ mountPause }, data] = await Promise.all([import('./hangar.js'), missions]);
    if (request !== pauseRequest) return;
    loading.remove();
    pauseMenu = mountPause(pauseLayer, { onResume: resume, content: story, missions: data ?? [] });
    pauseLayer.querySelector('.pause-actions button:last-child')?.focus();
  } catch {
    if (request !== pauseRequest) return;
    loading.textContent = 'Resume game';
  }
}

function route(screen, beat) {
  if (chapters.some(chapter => chapter.id === screen)) {
    const type = beat || 'alarm';
    return beats.findIndex(item => item.chapter?.id === screen && item.type === type);
  }
  return beats.findIndex(item => item.screen === screen);
}

nextButton.addEventListener('click', continueStory);
skipButton.addEventListener('click', skipRelives);
pauseButton.addEventListener('click', pause);
cut.addEventListener('click', event => {
  if (event.target.closest('.line-scene, .relive-scene, .wonder-scene, .alarm-scene, .payoff-scene') && !getSelection()?.toString()) {
    continueStory();
  }
});
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat) return;
  if (event.key === 'Escape') {
    if (paused) {
      if (!pauseMenu) resume();
      return; // The Hangar handles Escape while its menu is mounted.
    }
    event.preventDefault();
    if (beats[cursor].type === 'relive') skipRelives();
    else pause();
  } else if ((event.key === ' ' || event.key === 'Enter') && !nextButton.hidden &&
    !event.target.closest('button, input, a, [role="button"]')) {
    event.preventDefault();
    continueStory();
  }
});

function initialMisses() {
  return Math.max(0, Number.parseInt(query.get('misses'), 10) || 0);
}

debug.hidden = query.get('debug') !== '1';
window.__game = {
  go(screen, type) {
    const index = route(screen, type);
    if (index < 0) return false;
    if (paused) {
      if (pauseMenu) pauseMenu.destroy();
      else resume();
    }
    show(index, true);
    return true;
  },
  get state() {
    const beat = beats[cursor];
    return { beat: beat.type, chapter: beat.chapter?.id ?? null, index: cursor, paused, misses, timerOn: hud.timer.on };
  },
};

misses = initialMisses();
show(Math.max(0, route(query.get('c') || query.get('screen') || 'title', query.get('beat'))), true);
