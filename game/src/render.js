// Lullock — the renderer: a night sky, the moon dial, and the closing breath.
// Everything is drawn in soft, low-contrast colours that stay readable as the
// scene dims; nothing flashes, nothing rushes.
import { BREATH, DIAL, DIM, DREAM_STARS, FONT, PALETTE, SCREEN_BREATHE, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE, VIEW } from './config.js';

/** Draw the whole frame for `screen` over `world` at `time` seconds. */
export function drawWorld(ctx, world, screen, time) {
  drawSky(ctx, world, time);
  drawDial(ctx, world, time);
  // The dim settles over the scene, never over the words.
  const dimAlpha = Math.min(0.55, world.dim * DIM.perSettle);
  if (dimAlpha > 0) {
    ctx.fillStyle = `rgba(4, 6, 16, ${dimAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (screen === SCREEN_TITLE) drawTitle(ctx, world, time);
  else if (screen === SCREEN_BREATHE) drawBreathe(ctx, world, time);
  else if (screen === SCREEN_NIGHT) drawNight(ctx, world, time);
  else drawHud(ctx, world, time);
}

function drawSky(ctx, world, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const star of world.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 0.6 + star.twinkle);
    const alpha = star.lit ? 0.35 + 0.55 * twinkle : 0.10 + 0.08 * twinkle;
    ctx.fillStyle = `rgba(223, 230, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // A low, quiet horizon of hills.
  ctx.fillStyle = '#0a0e20';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, 492);
  ctx.quadraticCurveTo(240, 462, 480, 490);
  ctx.quadraticCurveTo(720, 516, 960, 478);
  ctx.lineTo(960, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

function drawDial(ctx, world, time) {
  const { x, y, radius } = DIAL;
  // The ring itself, two soft circles and a faint track.
  ctx.strokeStyle = PALETTE.ringSoft;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ring;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius + 8, 0, Math.PI * 2);
  ctx.stroke();

  // The crescent marker waits at the top of the ring.
  const mx = x + Math.cos(DIAL.markerAngle) * (radius + 30);
  const my = y + Math.sin(DIAL.markerAngle) * (radius + 30);
  drawCrescent(ctx, mx, my, 15, PALETTE.marker, time);

  // The motes ride the ring.
  for (let i = 0; i < world.motes.length; i++) {
    const mote = world.motes[i];
    const a = world.moteAngle(i);
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (mote.dream) drawDreamStar(ctx, px, py, mote, world, i, time);
    else drawMoon(ctx, px, py, mote.phase, mote.settled);
  }

  // The hub: a small sleeping moon at the centre. Its hint shows only while
  // the player is still turning the ring, never over the breathing cue.
  drawCrescent(ctx, x, y, 26, '#dfe6ff', time);
  if (world.screen === SCREEN_TITLE || world.screen === SCREEN_PLAY) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('turn the ring, wake the stars', x, y + 58);
  }
}

function drawMoon(ctx, x, y, phase, settled) {
  ctx.save();
  ctx.globalAlpha = settled ? 0.45 : 0.95;
  ctx.fillStyle = PALETTE.mote;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  // The shadow carves the moon's phase.
  const offset = (phase - 0.5) * 26;
  ctx.fillStyle = '#10152a';
  ctx.beginPath();
  ctx.arc(x + offset, y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDreamStar(ctx, x, y, mote, world, index, time) {
  const current = world.currentDream() === index;
  const pulse = current ? 0.6 + 0.4 * Math.sin(time * 1.4) : 0.5;
  ctx.save();
  if (current) {
    ctx.strokeStyle = `rgba(242, 201, 76, ${(0.35 + 0.35 * pulse).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 24 + 4 * pulse, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.shadowColor = PALETTE.dreamGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = mote.settled ? '#8a7a45' : PALETTE.dream;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // A four-point sparkle.
  ctx.strokeStyle = 'rgba(255, 244, 200, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 17, y);
  ctx.lineTo(x + 17, y);
  ctx.moveTo(x, y - 17);
  ctx.lineTo(x, y + 17);
  ctx.stroke();
  ctx.restore();
}

function drawCrescent(ctx, x, y, r, colour, time) {
  const wobble = Math.sin(time * 0.5) * 0.02;
  ctx.save();
  ctx.rotate(wobble);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10152a';
  ctx.beginPath();
  ctx.arc(x + r * 0.45, y - r * 0.18, r * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(6, 8, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `300 64px ${FONT}`;
  ctx.fillText('Lullock', VIEW.width / 2, 108);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('a slow puzzle for switching off', VIEW.width / 2, 142);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${FONT}`;
  ctx.fillText('Drag the ring, or use ← →, to wake each dream star', VIEW.width / 2, 478);
  ctx.fillText('at the crescent. Three stars, then breathe. Click to begin.', VIEW.width / 2, 502);
  const blink = 0.55 + 0.35 * Math.sin(time * 1.2);
  ctx.fillStyle = `rgba(232, 236, 247, ${blink.toFixed(3)})`;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('sound on, lights low — no score, no timer, nothing to lose', VIEW.width / 2, 528);
}

function drawHud(ctx, world, time) {
  // Three small stars show how many dream stars have woken.
  for (let i = 0; i < DREAM_STARS.length; i++) {
    const x = VIEW.width / 2 - 24 + i * 24;
    const y = 30;
    ctx.fillStyle = i < world.settles ? PALETTE.dream : 'rgba(154, 165, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT}`;
  ctx.textAlign = 'center';
  const hint = world.settles === 0
    ? 'drag the ring · ← → to turn · M mute'
    : world.settles === 1
      ? 'one star awake — the night is dimming'
      : 'two stars awake — almost time to breathe';
  ctx.fillText(hint, VIEW.width / 2, VIEW.height - 16);
}

function drawBreathe(ctx, world, time) {
  ctx.fillStyle = 'rgba(6, 8, 20, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const value = world.breathValue();
  const radius = 42 + value * 78;
  const cx = VIEW.width / 2;
  const cy = 252;
  ctx.strokeStyle = `rgba(185, 200, 238, ${0.35 + 0.45 * value})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(185, 200, 238, ${0.10 + 0.12 * value})`;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.breath;
  ctx.textAlign = 'center';
  ctx.font = `300 34px ${FONT}`;
  ctx.fillText(world.breathLabel(), cx, cy + 12);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${FONT}`;
  ctx.fillText(`breath ${Math.min(world.breath.done + 1, BREATH.breaths)} of ${BREATH.breaths}`, cx, 470);
  ctx.fillText('follow the circle — in through the nose, out slow', cx, 496);
}

function drawNight(ctx, world, time) {
  ctx.fillStyle = 'rgba(4, 6, 16, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `300 52px ${FONT}`;
  ctx.fillText('Good night.', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `18px ${FONT}`;
  ctx.fillText('the dial is asleep. sweet dreams.', VIEW.width / 2, 292);
  const blink = 0.55 + 0.35 * Math.sin(time * 1.0);
  ctx.fillStyle = `rgba(232, 236, 247, ${blink.toFixed(3)})`;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('press R or click to begin again', VIEW.width / 2, 330);
}
