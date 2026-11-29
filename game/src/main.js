// Lullock — the game loop: fixed steps, screens, and the quiet sounds.
// Started from index.html; ?shot=start|play|dim|breathe&seed=N stages one
// deterministic scene and renders a single frame for the screenshots.
import { SCREEN_BREATHE, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE, STEP, VIEW } from './config.js';
import { Input } from './input.js';
import { drawWorld } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';
import { chime, setDim, startPad, toggleMute, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

canvas.width = VIEW.width;
canvas.height = VIEW.height;

const world = new World(seed);
const input = new Input(canvas);
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

if (shotName) {
  // Screenshot staging: run the scene synchronously, draw once, stop.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  drawWorld(ctx, world, screen, world.time);
  document.title = `Lullock shot ${shotName} ready`;
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  for (const event of input.drain()) handleEvent(event);
  acc += dt;
  while (acc >= STEP) {
    world.step(STEP, { drag: input.takeDrag(), keys: input.keyDir });
    acc -= STEP;
  }
  for (const event of world.events.splice(0)) {
    if (event.type === 'settle') {
      chime();
      setDim(world.settles);
    }
  }
  if (world.screen !== screen) {
    screen = world.screen;
    announce();
  }
  drawWorld(ctx, world, screen, world.time);
  requestAnimationFrame(frame);
}

function handleEvent(event) {
  if (event.type === 'press' || event.type === 'begin') {
    unlockAudio();
    if (screen === SCREEN_TITLE) {
      world.begin();
      startPad();
    } else if (screen === SCREEN_NIGHT) {
      world.restart();
      startPad();
    }
  } else if (event.type === 'mute') {
    toggleMute();
  } else if (event.type === 'restart') {
    if (screen === SCREEN_NIGHT || screen === SCREEN_PLAY || screen === SCREEN_BREATHE) {
      world.restart();
    }
  }
}

/** The status line screen readers announce; the game itself shows no score. */
function announce() {
  if (!statusEl) return;
  if (screen === SCREEN_TITLE) statusEl.textContent = 'Lullock: a slow puzzle for switching off. Click to begin.';
  else if (screen === SCREEN_PLAY) statusEl.textContent = `Lullock: ${world.settles} of 3 dream stars awake.`;
  else if (screen === SCREEN_BREATHE) statusEl.textContent = 'Lullock: breathing cue. Follow the circle.';
  else if (screen === SCREEN_NIGHT) statusEl.textContent = 'Lullock: good night.';
}
