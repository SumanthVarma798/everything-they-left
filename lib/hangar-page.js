// Page entry for hangar.html. Moved out of the HTML (with the ?debug switch) so the site can run a
// strict Content-Security-Policy (script-src 'self' — no inline scripts, no importmap).
import { CONTENT } from '../content.js';
import { mountHangar, mountPause } from './hangar.js';

if (new URLSearchParams(location.search).has('debug')) document.body.classList.add('debug');

const q = new URLSearchParams(location.search);
const root = document.getElementById('app');
const missions = await fetch('data/missions.json').then(r => r.json());
const opts = { content: CONTENT, missions };

if (q.get('pause') === '1') {
  mountPause(root, {
    ...opts,
    onResume() {
      document.getElementById('game-stub').classList.add('is-live');
    },
  });
} else {
  mountHangar(root, { ...opts, filter: q.get('kind') || 'all' });
}
