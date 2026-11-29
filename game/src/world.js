// Lullock — the world: one slow ring of moon motes, three dream stars to settle,
// and a breathing cue that closes the session. No score, no timer, no fail state.
import { ALIGN, BREATH, DIAL, DIM, DREAM_STARS, SCREEN_BREATHE, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE, STEP, TURN } from './config.js';
import { createRandom } from './random.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_BREATHE, SCREEN_NIGHT };

/** How long a dream star must sit inside the alignment window before it settles. */
const SETTLE_HOLD = 0.6;
/** The gentle pull that helps a slow ring ease its star onto the marker. */
const MAGNET = 1.2;
/** How far the pull reaches, in radians. */
const MAGNET_REACH = 0.6;
/** The ring's idle drift on the title screen, radians per second. */
const IDLE_DRIFT = 0.03;

function wrap(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed) {
    this.seed = seed;
    const random = createRandom(seed);
    this.time = 0;
    this.angle = 0;
    this.vel = 0;
    this.screen = SCREEN_TITLE;
    this.dreamIndex = 0;
    this.settles = 0;
    this.dim = 0;
    this.settleHold = 0;
    this.events = [];
    this.breath = { phase: 'in', t: 0, done: 0 };
    // The night sky: seventy stars, a few lit at first, more waking with each settle.
    this.stars = [];
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: random() * 960,
        y: random() * 540,
        r: 0.6 + random() * 1.5,
        twinkle: random() * Math.PI * 2,
        lit: i < 24,
      });
    }
    // Eight moon motes ride the ring; three of them are dream stars.
    this.motes = [];
    for (let i = 0; i < DIAL.motes; i++) {
      this.motes.push({
        base: (i / DIAL.motes) * Math.PI * 2,
        phase: i / DIAL.motes,
        dream: DREAM_STARS.includes(i),
        settled: false,
      });
    }
  }

  /** The screen angle of mote `i`, wrapped to [-PI, PI]. */
  moteAngle(i) {
    return wrap(this.motes[i].base + this.angle);
  }

  /** The dream star the player is waking now, or null when all three are settled. */
  currentDream() {
    if (this.dreamIndex >= DREAM_STARS.length) return null;
    return DREAM_STARS[this.dreamIndex];
  }

  /** 0..1: how far the breathing circle has opened. */
  breathValue() {
    const b = this.breath;
    if (b.phase === 'in') return easeInOut(b.t / BREATH.inhale);
    if (b.phase === 'holdIn') return 1;
    if (b.phase === 'out') return 1 - easeInOut(b.t / BREATH.exhale);
    return 0;
  }

  /** The breathing cue's current line of text. */
  breathLabel() {
    const b = this.breath;
    if (b.phase === 'in') return 'breathe in';
    if (b.phase === 'holdIn') return 'hold';
    if (b.phase === 'out') return 'breathe out';
    return 'rest';
  }

  /** One fixed step. `turn` is { drag, keys }: radians dragged this frame and
   *  the held key direction (-1, 0, 1). */
  step(dt, turn) {
    this.time += dt;
    if (this.screen === SCREEN_TITLE) {
      this.angle += IDLE_DRIFT * dt;
      return;
    }
    if (this.screen === SCREEN_BREATHE) {
      this.stepBreath(dt);
      return;
    }
    if (this.screen === SCREEN_NIGHT) return;

    // The ring: dragged by hand, nudged by keys, eased and damped so it never rushes.
    let target = 0;
    if (turn) {
      if (turn.drag) {
        this.angle += turn.drag;
        this.vel = turn.drag / Math.max(dt, 1e-6);
      }
      if (turn.keys) target = turn.keys * TURN.keySpeed;
    }
    this.vel += (target - this.vel) * Math.min(1, TURN.ease * dt);
    if (!turn || (!turn.drag && !turn.keys)) this.vel -= this.vel * Math.min(1, TURN.friction * dt);
    // The ring never hurries, however hard it is flicked.
    this.vel = Math.max(-1.2, Math.min(1.2, this.vel));
    this.angle += this.vel * dt;

    // A gentle magnet helps a slow ring ease its dream star onto the marker.
    const dream = this.currentDream();
    if (dream !== null) {
      const diff = wrap(DIAL.markerAngle - this.moteAngle(dream));
      if (Math.abs(diff) < MAGNET_REACH && Math.abs(this.vel) < 0.2) {
        this.vel += diff * MAGNET * dt;
      }
      // A star settles only when it sits on the marker, nearly still, for a breath.
      if (Math.abs(diff) < ALIGN.window && Math.abs(this.vel) < ALIGN.still) {
        this.settleHold += dt;
        if (this.settleHold >= SETTLE_HOLD) this.settle(dream);
      } else {
        this.settleHold = 0;
      }
    }

    // The dim eases toward the number of settles, never jumps.
    this.dim += (this.settles - this.dim) * Math.min(1, 0.5 * dt);
  }

  settle(dream) {
    this.motes[dream].settled = true;
    this.settles += 1;
    this.dreamIndex += 1;
    this.settleHold = 0;
    // More stars wake in the sky with each settle.
    let woke = 0;
    for (const star of this.stars) {
      if (!star.lit && woke < 15) {
        star.lit = true;
        woke += 1;
      }
    }
    this.events.push({ type: 'settle', count: this.settles });
    if (this.dreamIndex >= DREAM_STARS.length) {
      this.screen = SCREEN_BREATHE;
      this.breath = { phase: 'in', t: 0, done: 0 };
      this.events.push({ type: 'breathe' });
    }
  }

  stepBreath(dt) {
    const b = this.breath;
    b.t += dt;
    const length = b.phase === 'in' ? BREATH.inhale : b.phase === 'holdIn' ? BREATH.holdIn : b.phase === 'out' ? BREATH.exhale : BREATH.holdOut;
    if (b.t < length) return;
    b.t = 0;
    if (b.phase === 'in') b.phase = 'holdIn';
    else if (b.phase === 'holdIn') b.phase = 'out';
    else if (b.phase === 'out') b.phase = 'holdOut';
    else {
      b.phase = 'in';
      b.done += 1;
      if (b.done >= BREATH.breaths) {
        this.screen = SCREEN_NIGHT;
        this.events.push({ type: 'night' });
      }
    }
  }

  /** Begin the session from the title screen. */
  begin() {
    if (this.screen === SCREEN_TITLE) this.screen = SCREEN_PLAY;
  }

  /** Start over from the good-night screen. */
  restart() {
    this.reset(this.seed);
    this.screen = SCREEN_PLAY;
  }
}

function easeInOut(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}
