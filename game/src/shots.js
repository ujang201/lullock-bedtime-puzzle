// Lullock — the screenshot scenes behind ?shot=start|play|dim|breathe.
// Each one plays the real rules forward from a fresh world for a fixed number
// of steps, steered by a scripted hand that turns the ring the slow way a
// player would, so the frame is what a short session really looks like and the
// same seed always gives the same frame.
import { DIAL, SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE, STEP } from './config.js';
import { World } from './world.js';

/** Turn the ring toward the current dream star until it settles, or give up.
 *  The hand lets go well before the marker, so the ring coasts in slowly and
 *  the magnet can ease the star onto the crescent. */
function settleNext(world, maxSeconds) {
  const steps = Math.round(maxSeconds / STEP);
  for (let i = 0; i < steps; i++) {
    const before = world.settles;
    const dream = world.currentDream();
    if (dream === null) return true;
    const diff = wrapAngle(DIAL.markerAngle - world.moteAngle(dream));
    const keys = Math.abs(diff) < 0.35 ? 0 : diff > 0 ? 1 : -1;
    world.step(STEP, { drag: 0, keys });
    if (world.settles > before) return true;
  }
  return world.currentDream() === null;
}

function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function settleFor(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) world.step(STEP, { drag: 0, keys: 0 });
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Scenes: start (title over the night sky), play (one star awake, the night
 * a little dimmer), dim (two stars awake, the night well dimmed), breathe
 * (all three stars awake, the closing breathing cue mid-breath).
 */
export function stageShot(name, world) {
  world.reset(1);
  if (name === 'play') return stagePlay(world);
  if (name === 'dim') return stageDim(world);
  if (name === 'breathe') return stageBreathe(world);
  return stageStart(world);
}

function stageStart(world) {
  settleFor(world, 3);
  return { screen: SCREEN_TITLE };
}

function stagePlay(world) {
  world.begin();
  settleNext(world, 30);
  settleFor(world, 2);
  return { screen: SCREEN_PLAY };
}

function stageDim(world) {
  world.begin();
  settleNext(world, 30);
  settleNext(world, 30);
  settleFor(world, 2);
  return { screen: SCREEN_PLAY };
}

function stageBreathe(world) {
  world.begin();
  settleNext(world, 30);
  settleNext(world, 30);
  settleNext(world, 30);
  // Halfway through the first slow breath in.
  settleFor(world, 2.2);
  return { screen: SCREEN_BREATHE };
}

export function shotNames() {
  return ['start', 'play', 'dim', 'breathe'];
}
