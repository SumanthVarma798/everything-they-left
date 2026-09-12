// Hangar + pause: the catalogue of what Bhoomi has found.
// Data: PROGRESS.entries(CONTENT, missions). The game unlocks; this only reads and listens.
import { CONTENT } from '../content.js';
import { PROGRESS } from './progress.js';
import { eraFrame } from './era.js';
import { ensurePencil } from './notebook.js';

const KINDS = ['chapter', 'find', 'fix', 'moment', 'artifact', 'mission', 'screen'];
const KIND_LABEL = {
  chapter: 'Chapters',
  find: 'Finds',
  fix: 'Fixes',
  moment: 'Moments',
  artifact: 'Artifacts',
  mission: 'Missions',
  screen: 'Screens',
};
const ARTIFACT_LABEL = {
  salvage: 'Salvage',
  rocket: 'Rockets',
  engine: 'Engines',
  satellite: 'Satellites',
  'lunar-lander': 'Lunar Landers',
};
const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug');

let clip = null;
function stopClip() {
  if (!clip) return;
  clip.pause();
  clip.currentTime = 0;
  clip = null;
}
function playClip(src, btn) {
  if (clip && clip.dataset.src === src && !clip.paused) {
    clip.pause();
    if (btn) btn.setAttribute('aria-pressed', 'false');
    return;
  }
  stopClip();
  document.querySelectorAll('[data-audio-btn]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  clip = new Audio(src);
  clip.dataset.src = src;
  clip.addEventListener('ended', () => btn?.setAttribute('aria-pressed', 'false'));
  clip.play().catch(() => {});
  if (btn) btn.setAttribute('aria-pressed', 'true');
}

function name(el, n) {
  if (debug) el.dataset.name = n;
  return el;
}

function el(tag, attrs = {}, kids = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids) if (kid) node.append(kid);
  return node;
}

function sourceLinks(sources) {
  if (!sources?.length) return null;
  const wrap = el('p', { class: 'hangar-src' });
  name(wrap, 'sources');
  for (const s of sources) {
    const [label, url] = Array.isArray(s) ? s : [String(s), null];
    if (url) wrap.append(el('a', { href: url, target: '_blank', rel: 'noreferrer', text: label }));
    else wrap.append(document.createTextNode(label + ' '));
  }
  return wrap;
}

function loadEntries(content, missions) {
  return PROGRESS.entries(content || CONTENT, missions || []);
}

function lockedTitle(entry) {
  return `Locked · ${entry.where || 'unknown'}`;
}

function specsFor(entry) {
  const rows = [];
  const add = (k, v) => { if (v) rows.push([k, v]); };
  add('Kind', entry.artifactType ? (ARTIFACT_LABEL[entry.artifactType] || entry.artifactType) : entry.kind);
  add('Year', entry.year);
  add('Found', entry.where);
  add('Country', entry.country);
  add('Agency', entry.agency);
  add('Historical outcome', entry.historicalOutcome);
  add('Service status', entry.historicalServiceStatus);
  add('Mood', entry.mood);
  add('Solved before', entry.solvedBefore);
  if (entry.projected) add('Status', 'PROJECTED');
  add('Basis', entry.basis);
  const m = entry.mission;
  if (m) {
    add('Mission', m.name);
    add('Country', m.country);
    add('Outcome', m.outcome || m.result);
    add('Note', m.note);
  }
  if (entry.model) {
    add('3D model', `${(entry.model.bytes / 1_000_000).toFixed(2)} MB · ${entry.model.format.toUpperCase()}`);
    add('Model credit', entry.model.credit);
    add('Usage basis', entry.model.rights);
  } else if (entry.kind === 'artifact') add('Salvage', entry.id.replace('artifact:', ''));
  return rows;
}

function renderVisual(entry) {
  const box = name(el('div', { class: 'hangar-viz' + (entry.unlocked ? '' : ' locked') }), 'visual');
  const visualSrc = entry.img || entry.model?.poster;
  if (!entry.unlocked) {
    if (visualSrc) {
      const img = el('img', { src: visualSrc, alt: '', class: entry.kind === 'find' ? 'sketch' : '' });
      box.append(img);
    } else {
      box.append(el('div', { class: 'empty', text: '—' }));
    }
    return box;
  }
  if (entry.projected) {
    box.append(el('span', { class: 'proj', text: 'PROJECTED' }));
    box.append(el('div', { class: 'note-card', text: entry.title }));
    return box;
  }
  if (entry.kind === 'moment' && entry.img) {
    const fig = eraFrame(entry.img, entry.year, { date: entry.date, live: entry.live, alt: entry.title });
    box.append(fig);
    return box;
  }
  if (entry.kind === 'find' && entry.img) {
    ensurePencil();
    box.append(el('img', { class: 'sketch', src: entry.img, alt: entry.title }));
    return box;
  }
  if (visualSrc) {
    if (entry.kind === 'find') ensurePencil();
    box.append(el('img', { src: visualSrc, alt: entry.model?.alt || entry.title, class: entry.kind === 'find' ? 'sketch' : '' }));
    return box;
  }
  box.append(el('div', { class: 'empty', text: entry.title }));
  return box;
}

function renderStage(stage, entry, { playPrefix = 'Listen', onView3d } = {}) {
  stage.replaceChildren();
  if (!entry) return;
  const visual = renderVisual(entry);
  stage.append(visual);
  const kicker = name(el('p', { class: 'hangar-kicker', text: `${entry.kind} · ${entry.where || ''}` }), 'kicker');
  const title = name(el('h2', { class: 'hangar-name', text: entry.unlocked ? entry.title : lockedTitle(entry) }), 'title');
  stage.append(kicker, title);
  if (entry.unlocked && entry.year) {
    stage.append(name(el('p', { class: 'hangar-year', text: String(entry.year) }), 'year'));
  }
  if (!entry.unlocked) {
    stage.append(name(el('p', { class: 'hangar-locked-hint', text: `Found in ${entry.where}.` }), 'locked-hint'));
    return;
  }
  stage.append(name(el('p', { class: 'hangar-body', text: entry.text || '' }), 'text'));
  const spec = name(el('dl', { class: 'hangar-specs' }), 'specs');
  for (const [k, v] of specsFor(entry)) {
    spec.append(el('div', {}, [el('dt', { text: k }), el('dd', { text: String(v) })]));
  }
  stage.append(spec);
  if (entry.model?.status === 'ready' && entry.model.src) {
    const actions = el('div', { class: 'hangar-model-actions' });
    const status = el('span', { class: 'hangar-model-status', 'aria-live': 'polite', text: 'Model loads only when requested.' });
    actions.append(el('button', {
      class: 'hangar-play', type: 'button', text: 'View in 3D',
      onClick: ev => onView3d?.(visual, entry, ev.currentTarget, status),
    }), status);
    stage.append(actions);
  }
  if (entry.audio) {
    const btn = name(el('button', {
      class: 'hangar-play', type: 'button', 'data-audio-btn': '1', 'aria-pressed': 'false',
      text: playPrefix, onClick: ev => playClip(entry.audio, ev.currentTarget),
    }), 'audio');
    stage.append(btn);
  }
  const modelSources = entry.model ? [
    ['3D model source', entry.model.source],
    [entry.model.rights, entry.model.rightsUrl],
  ] : [];
  const src = sourceLinks([...(entry.sources || []), ...modelSources]);
  if (src) stage.append(src);
}

function newestUnlocked(entries) {
  const order = PROGRESS.all();
  const open = entries.filter(e => e.unlocked);
  if (!order.length) return [...open].reverse();
  const rank = new Map(order.map((id, i) => [id, i]));
  return [...open].sort((a, b) => (rank.get(b.id) ?? -1) - (rank.get(a.id) ?? -1));
}

export function mountHangar(root, { filter = 'all', onClose, content, missions } = {}) {
  ensurePencil();
  stopClip();
  const host = root || document.body;
  host.querySelector('.hangar')?.remove();

  const artifactKinds = Object.keys(ARTIFACT_LABEL);
  let kind = artifactKinds.includes(filter) ? 'artifact' : (filter || 'all');
  let artifactType = artifactKinds.includes(filter) ? filter : 'all';
  let selectedId = null;
  let entries = loadEntries(content, missions);
  let modelViewer = null;
  let modelRequest = 0;

  const head = name(el('header', { class: 'hangar-head' }), 'hangar-head');
  head.append(
    el('div', { class: 'hangar-kick', text: 'Catalogue' }),
    el('h1', { class: 'hangar-title', text: 'Hangar' }),
  );
  const countEl = name(el('div', { class: 'hangar-count' }), 'count');
  head.append(countEl);
  if (onClose) {
    head.append(el('button', { class: 'hangar-close', type: 'button', text: 'Close', onClick: () => {
      stopClip();
      onClose();
    } }));
  }

  const chips = name(el('div', { class: 'hangar-chips' }), 'filters');
  const list = name(el('div', { class: 'hangar-list', role: 'listbox', 'aria-label': 'Discoveries' }), 'list');
  const rail = name(el('aside', { class: 'hangar-rail' }, [chips, list]), 'rail');
  const stage = name(el('section', { class: 'hangar-stage' }), 'stage');
  const shell = name(el('div', { class: 'hangar' }, [head, rail, stage]), 'hangar');
  host.append(shell);

  function visible() {
    let src = kind === 'all' ? entries : entries.filter(e => e.kind === kind);
    if (kind === 'artifact' && artifactType !== 'all') {
      src = src.filter(e => (e.artifactType || 'salvage') === artifactType);
    }
    if (kind !== 'all') return src;
    return [...src].sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  }

  function paintChips() {
    chips.replaceChildren();
    const add = (id, label, n) => {
      const b = el('button', {
        class: 'hangar-chip', type: 'button', 'aria-pressed': kind === id ? 'true' : 'false',
        onClick: () => { kind = id; artifactType = 'all'; paint(); },
      });
      b.append(document.createTextNode(label));
      b.append(el('span', { class: 'n', text: String(n) }));
      chips.append(b);
    };
    add('all', 'All', entries.length);
    for (const k of KINDS) add(k, KIND_LABEL[k], entries.filter(e => e.kind === k).length);
    if (kind === 'artifact') {
      chips.append(el('span', { class: 'hangar-chip-break', 'aria-hidden': 'true' }));
      const artifacts = entries.filter(e => e.kind === 'artifact');
      const addType = (id, label, n) => {
        if (!n && id !== 'all') return;
        const b = el('button', {
          class: 'hangar-chip is-sub', type: 'button', 'aria-pressed': artifactType === id ? 'true' : 'false',
          onClick: () => { artifactType = id; paint(); },
        });
        b.append(document.createTextNode(label), el('span', { class: 'n', text: String(n) }));
        chips.append(b);
      };
      addType('all', 'All Artifacts', artifacts.length);
      for (const id of artifactKinds) addType(id, ARTIFACT_LABEL[id], artifacts.filter(e => (e.artifactType || 'salvage') === id).length);
    }
  }

  function paintList(flashId) {
    list.replaceChildren();
    let last = null;
    for (const e of visible()) {
      const group = e.kind === 'artifact' ? `artifact:${e.artifactType || 'salvage'}` : e.kind;
      if (group !== last) {
        list.append(el('div', { class: 'hangar-group', text: e.kind === 'artifact' ? ARTIFACT_LABEL[e.artifactType || 'salvage'] : KIND_LABEL[e.kind] }));
        last = group;
      }
      const row = el('button', {
        class: 'hangar-row' + (e.unlocked ? ' is-open' : ' is-locked') + (e.id === flashId ? ' just-unlocked' : ''),
        type: 'button', role: 'option', 'data-id': e.id,
        'aria-selected': e.id === selectedId ? 'true' : 'false',
        onClick: () => select(e.id),
      });
      row.append(
        el('span', { class: 'dot' }),
        el('span', { class: 'ttl', text: e.unlocked ? e.title : lockedTitle(e) }),
        el('span', { class: 'meta', text: e.unlocked && e.year ? String(e.year) : (e.where || '') }),
      );
      list.append(row);
    }
  }

  function select(id) {
    modelRequest += 1;
    modelViewer?.destroy();
    modelViewer = null;
    selectedId = id;
    const entry = entries.find(e => e.id === id);
    list.querySelectorAll('.hangar-row').forEach(r => r.setAttribute('aria-selected', r.dataset.id === id ? 'true' : 'false'));
    stopClip();
    renderStage(stage, entry, { onView3d: openModel });
    stage.scrollTop = 0;
  }

  async function openModel(visual, entry, button, status) {
    if (button.dataset.mode === 'back') return select(entry.id);
    const request = ++modelRequest;
    modelViewer?.destroy();
    modelViewer = null;
    button.disabled = true;
    button.textContent = 'Loading…';
    visual.classList.add('is-model-loading');
    try {
      const { mountModelViewer } = await import('./model-viewer.js');
      if (request !== modelRequest) return;
      const api = await mountModelViewer(visual, entry.model, { onStatus: text => { if (request === modelRequest) status.textContent = text; } });
      if (request !== modelRequest) return api.destroy();
      modelViewer = api;
      visual.classList.remove('is-model-loading');
      visual.classList.add('is-model-open');
      visual.querySelector(':scope > img')?.setAttribute('aria-hidden', 'true');
      button.disabled = false;
      button.textContent = 'Back to poster';
      button.dataset.mode = 'back';
      visual.scrollIntoView({ block: 'start', behavior: 'auto' });
    } catch (error) {
      if (request !== modelRequest) return;
      visual.classList.remove('is-model-loading');
      button.disabled = false;
      button.textContent = 'Try 3D again';
      status.textContent = `3D unavailable · ${error?.message || 'Model failed to load.'}`;
    }
  }

  function paint(flashId) {
    entries = loadEntries(content, missions);
    const open = entries.filter(e => e.unlocked).length;
    countEl.textContent = `${open} of ${entries.length}`;
    paintChips();
    paintList(flashId);
    const vis = visible();
    const still = vis.find(e => e.id === selectedId) || vis[0];
    if (still) select(still.id);
    else stage.replaceChildren();
  }

  function onUnlock(ev) {
    const id = ev.detail?.id;
    paint(id);
    if (id) {
      const row = list.querySelector(`[data-id="${CSS.escape(id)}"]`);
      row?.scrollIntoView({ block: 'nearest' });
    }
  }
  document.addEventListener('etl:unlock', onUnlock);

  paint();

  return {
    destroy() {
      modelRequest += 1;
      modelViewer?.destroy();
      modelViewer = null;
      document.removeEventListener('etl:unlock', onUnlock);
      stopClip();
      shell.remove();
    },
    select,
  };
}

export function mountPause(root, { onResume, content, missions } = {}) {
  ensurePencil();
  stopClip();
  const host = root || document.body;
  host.querySelector('.pause')?.remove();

  const overlay = name(el('div', { class: 'pause', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pause-title' }), 'pause');
  const card = name(el('div', { class: 'pause-card' }), 'pause-card');
  const head = name(el('header', { class: 'pause-head' }), 'pause-head');
  const kicker = name(el('p', { class: 'pause-kicker', id: 'pause-title' }), 'pause-count');
  head.append(kicker, el('h2', { text: 'What I’ve found' }));
  const list = name(el('div', { class: 'pause-list' }), 'pause-list');
  const actions = name(el('div', { class: 'pause-actions' }), 'pause-actions');
  const hangarBtn = el('button', { class: 'go', type: 'button', text: 'Hangar ▸' });
  const resumeBtn = el('button', { type: 'button', text: 'Resume' });
  actions.append(hangarBtn, resumeBtn);
  card.append(head, list, actions);
  overlay.append(card);
  host.append(overlay);

  let hangarApi = null;

  function resume() {
    hangarApi?.destroy();
    hangarApi = null;
    document.removeEventListener('etl:unlock', onUnlock);
    document.removeEventListener('keydown', onKey);
    stopClip();
    overlay.remove();
    onResume?.();
  }

  function paint() {
    const entries = loadEntries(content, missions);
    const found = newestUnlocked(entries);
    kicker.textContent = `What I’ve found · ${found.length} of ${entries.length}`;
    list.replaceChildren();
    if (!found.length) {
      list.append(el('p', { class: 'hangar-locked-hint', text: 'Nothing in the catalogue yet.' }));
      return;
    }
    for (const e of found) {
      const item = el('article', { class: 'pause-item', 'data-id': e.id });
      item.append(
        el('div', {}, [
          el('div', { class: 'ttl', text: e.title }),
          el('div', { class: 'kind', text: `${e.kind}${e.year ? ' · ' + e.year : ''}` }),
        ]),
      );
      if (e.audio) {
        item.append(el('button', {
          class: 'mini-play', type: 'button', 'data-audio-btn': '1', 'aria-pressed': 'false',
          text: 'Listen', onClick: ev => playClip(e.audio, ev.currentTarget),
        }));
      }
      item.append(el('p', { class: 'txt', text: e.text || '' }));
      list.append(item);
    }
  }

  function onUnlock() { paint(); }
  function onKey(ev) {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      if (hangarApi) {
        hangarApi.destroy();
        hangarApi = null;
        overlay.hidden = false;
      } else {
        resume();
      }
    }
  }

  hangarBtn.addEventListener('click', () => {
    hangarApi?.destroy();
    overlay.hidden = true;
    hangarApi = mountHangar(host, {
      content, missions,
      onClose() {
        hangarApi?.destroy();
        hangarApi = null;
        overlay.hidden = false;
        paint();
      },
    });
  });
  resumeBtn.addEventListener('click', resume);
  document.addEventListener('etl:unlock', onUnlock);
  document.addEventListener('keydown', onKey);
  paint();

  return { destroy: resume };
}

if (typeof window !== 'undefined') window.__hangar = { mountHangar, mountPause };
