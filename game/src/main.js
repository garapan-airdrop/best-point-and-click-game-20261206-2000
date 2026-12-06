// main.js — bootstrap game: baca ?shot=, pasang input, jalankan loop.
// Mode shot membekukan waktu (frame deterministik untuk screenshot);
// mode main memakai jam berjalan untuk hujan, api, dan jalan Mira.

import { CANVAS_W, CANVAS_H, WALK_SPEED, HOTSPOTS, LINES } from './config.js';
import { freshWorld, useHotspot, stepWalk, visibleHotspots } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { shotWorld, shotTime } from './shots.js';
import { playClick, playPickup, playUnlock, playSquawk, playWin, ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const isShot = params.has('shot');
const shotName = params.get('shot') || 'start';

const world = isShot ? shotWorld(params) : freshWorld();
let hoverId = null;
let lastTime = performance.now();
let elapsed = isShot ? shotTime(shotName) : 0;

function soundFor(hotspotId, before) {
  if (world.won && !before.won) return playWin();
  if (hotspotId === 'gull') return playSquawk();
  if (hotspotId === 'drawer' && world.drawerOpen) return playUnlock();
  if (hotspotId === 'key' || hotspotId === 'gull') return playPickup();
  return playClick();
}

function startWalk(targetX, actionId) {
  world.miraTargetX = targetX;
  world.walking = true;
  world.pendingAction = actionId;
  world.showTitle = false;
}

attachInput(canvas, world, {
  onHover(id) { hoverId = id; },
  onHotspot(id) {
    ensureAudio();
    const h = HOTSPOTS[id];
    startWalk(h.standX, id);
  },
  onFloor(x) {
    ensureAudio();
    world.showTitle = false;
    startWalk(x, null);
  },
  onCycleHotspot() {
    const ids = visibleHotspots(world);
    const next = ids[(ids.indexOf(hoverId) + 1) % ids.length];
    hoverId = next;
    const h = HOTSPOTS[next];
    if (h) startWalk(h.standX, next);
  },
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!isShot) elapsed += dt;
  const arrived = stepWalk(world, dt, WALK_SPEED);
  if (arrived && world.pendingAction) {
    const before = { won: world.won };
    const id = world.pendingAction;
    world.pendingAction = null;
    useHotspot(world, id);
    soundFor(id, before);
  }
  render(ctx, world, elapsed, hoverId);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
