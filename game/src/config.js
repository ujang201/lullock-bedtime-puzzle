// Lullock — every tuning number and colour in one place. The playfield is a
// fixed 960x540 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const VIEW = { width: 960, height: 540 };

/** The dial: centre, radius of the mote ring, and how many motes ride on it. */
export const DIAL = {
  x: 480,
  y: 262,
  radius: 148,
  motes: 8,
  /** The crescent marker waits at the top of the ring. */
  markerAngle: -Math.PI / 2,
};

/** How fast the ring may turn, and how gently it eases toward the player's hand. */
export const TURN = {
  /** Radians per second when a key is held. Slow on purpose. */
  keySpeed: 0.55,
  /** How quickly the ring's speed catches up to what the player asks for. */
  ease: 3.2,
  /** How quickly the ring settles when nobody is touching it. */
  friction: 2.4,
};

/** A mote counts as settled when it sits this close to the marker, in radians,
 *  while the ring is moving slower than this, in radians per second. */
export const ALIGN = { window: 0.14, still: 0.06 };

/** The three dream stars, by their mote index on the ring, in the order they wake. */
export const DREAM_STARS = [0, 3, 5];

/** Each settle dims the scene this much more (overlay alpha) and quiets the
 *  pad this much more (volume multiplier). */
export const DIM = { perSettle: 0.17, padPerSettle: 0.24 };

/** The closing breathing cue: seconds to breathe in, hold, breathe out, hold,
 *  and how many slow breaths close the session. */
export const BREATH = { inhale: 4, holdIn: 1, exhale: 6, holdOut: 1, breaths: 3 };

/** Screens the session moves through. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_NIGHT = 'night';

export const PALETTE = {
  skyTop: '#1a2340',
  skyBottom: '#0c1024',
  star: '#dfe6ff',
  ring: '#3a4670',
  ringSoft: '#2a3352',
  mote: '#c9d4f2',
  dream: '#f2c94c',
  dreamGlow: 'rgba(242, 201, 76, 0.35)',
  marker: '#f2c94c',
  text: '#e8ecf7',
  muted: '#9aa5c4',
  breath: '#b9c8ee',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
