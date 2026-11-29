// Lullock — the input: dragging the ring by hand, nudging it with keys, and the
// few quiet keys (begin, mute, begin again). Pointer angles are measured around
// the dial's centre, in the canvas's logical 960x540 space.
import { DIAL, VIEW } from './config.js';

function wrap(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.dragDelta = 0;
    this.keyDir = 0;
    this.events = [];
    this.dragging = false;
    this.lastAngle = 0;
    this.leftHeld = false;
    this.rightHeld = false;

    canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastAngle = this.pointerAngle(e);
      canvas.setPointerCapture(e.pointerId);
      this.events.push({ type: 'press' });
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const angle = this.pointerAngle(e);
      this.dragDelta += wrap(angle - this.lastAngle);
      this.lastAngle = angle;
    });
    const endDrag = () => {
      this.dragging = false;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.leftHeld = true;
        this.updateKeys();
        e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.rightHeld = true;
        this.updateKeys();
        e.preventDefault();
      } else if (e.key === ' ' || e.key === 'Enter') {
        this.events.push({ type: 'begin' });
        e.preventDefault();
      } else if (e.key === 'm' || e.key === 'M') {
        this.events.push({ type: 'mute' });
      } else if (e.key === 'r' || e.key === 'R') {
        this.events.push({ type: 'restart' });
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.leftHeld = false;
        this.updateKeys();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.rightHeld = false;
        this.updateKeys();
      }
    });
  }

  updateKeys() {
    this.keyDir = (this.rightHeld ? 1 : 0) - (this.leftHeld ? 1 : 0);
  }

  /** The pointer's angle around the dial's centre, in logical coordinates. */
  pointerAngle(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (VIEW.width / rect.width);
    const y = (e.clientY - rect.top) * (VIEW.height / rect.height);
    return Math.atan2(y - DIAL.y, x - DIAL.x);
  }

  /** The radians dragged since the last frame; the accumulator is spent. */
  takeDrag() {
    const d = this.dragDelta;
    this.dragDelta = 0;
    return d;
  }

  /** The discrete events since the last frame. */
  drain() {
    const out = this.events;
    this.events = [];
    return out;
  }
}
