[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ujang201/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ujang201/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock

Lullock is a slow bedtime puzzle for switching off. One session, one ring: drag the moon dial — or nudge it with ← → — to wake three dream stars at the crescent. Each star that settles dims the night a little more and quiets the soft pad a little more. When the third star wakes, the dial fades and a short breathing cue closes the session: breathe in, hold, breathe out, three slow breaths, then good night.

There is no score, no timer, no fail state and no fast action. The whole point is a calm wind down.

## How to play

- **Drag the ring** with the mouse, or hold **← →** (or A / D) to turn it gently.
- Wake each dream star by settling it on the crescent marker at the top of the ring. A star only settles when it sits on the marker, nearly still — so let go and let the ring ease in.
- **M** mutes, **R** begins again from the good-night screen.
- The closing cue is three slow breaths: four seconds in, one held, six seconds out.
- Sound on, lights low.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome — no install, no network:

```sh
node serve.ts
# then open http://localhost:8080
```

## How it is built

- `game/` — plain static files: `index.html` and ES modules under `game/src/`, no library, no network request. All art is drawn on canvas and all sound is synthesized in the browser with WebAudio.
- `game/src/config.js` — every tuning number and colour.
- `game/src/world.js` — the dial, the three dream stars, the dimming, the breathing cue.
- `game/src/render.js` — the night sky, the moon dial, the breathing circle.
- `game/src/input.js` — dragging the ring, keys, begin / mute / begin again.
- `game/src/audio.js` — the soft pad and the settle chime, synthesized live.
- `game/src/shots.js` — the four screenshot scenes, staged by playing the real rules.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `screenshots/` — four real renders of the app: the title, one star awake, two stars awake in a dimmed night, and the closing breathing cue.

## Referral

Built with [make.fun](https://make.fun/r/wfjv7kgb).
