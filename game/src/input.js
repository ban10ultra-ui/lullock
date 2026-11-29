// Hands on the ring: drag it slowly with the mouse, or nudge it with the
// arrow keys. Nothing here is fast; the drag is measured as an angle around
// the moon, and the puzzle caps how quickly the ring may follow.
import { CENTRE, KEY_TURN_SPEED } from './config.js';
import { PHASE_BREATHE, PHASE_DONE, PHASE_PLAY, PHASE_TITLE } from './puzzle.js';

export class RingInput {
  constructor(canvas, puzzle, audio) {
    this.canvas = canvas;
    this.puzzle = puzzle;
    this.audio = audio;
    this.dragging = false;
    this.lastPointerAngle = 0;
    this.lastMoveTime = 0;
    this.leftHeld = false;
    this.rightHeld = false;
    this.onSettle = null;
    canvas.addEventListener('pointerdown', (event) => this.press(event));
    canvas.addEventListener('pointermove', (event) => this.move(event));
    canvas.addEventListener('pointerup', () => this.release());
    canvas.addEventListener('pointercancel', () => this.release());
    window.addEventListener('keydown', (event) => this.key(event, true));
    window.addEventListener('keyup', (event) => this.key(event, false));
  }

  angleOf(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - CENTRE.x * (rect.width / this.canvas.width);
    const y = event.clientY - rect.top - CENTRE.y * (rect.height / this.canvas.height);
    return Math.atan2(y, x);
  }

  press(event) {
    this.audio.begin();
    if (this.puzzle.phase === PHASE_TITLE) {
      this.puzzle.phase = PHASE_PLAY;
      return;
    }
    if (this.puzzle.phase === PHASE_DONE) {
      this.puzzle.reset();
      this.puzzle.phase = PHASE_PLAY;
      return;
    }
    if (this.puzzle.phase !== PHASE_PLAY) return;
    this.dragging = true;
    this.lastPointerAngle = this.angleOf(event);
    this.lastMoveTime = performance.now();
    this.canvas.setPointerCapture(event.pointerId);
  }

  move(event) {
    if (!this.dragging || this.puzzle.phase !== PHASE_PLAY) return;
    const angle = this.angleOf(event);
    let delta = angle - this.lastPointerAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta <= -Math.PI) delta += Math.PI * 2;
    this.lastPointerAngle = angle;
    // Cap the turn by real time since the last move, so the ring follows a
    // slow drag one-to-one and never whips around on a fast one.
    const now = performance.now();
    const dt = Math.min(Math.max((now - this.lastMoveTime) / 1000, 0), 0.1);
    this.lastMoveTime = now;
    this.puzzle.turn(delta, dt);
    this.afterTurn();
  }

  release() {
    this.dragging = false;
  }

  key(event, down) {
    if (event.key === 'ArrowLeft') this.leftHeld = down;
    if (event.key === 'ArrowRight') this.rightHeld = down;
    if (down && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      this.audio.begin();
      if (this.puzzle.phase === PHASE_TITLE) this.puzzle.phase = PHASE_PLAY;
    }
    if (down && (event.key === 'r' || event.key === 'R') && this.puzzle.phase === PHASE_DONE) {
      this.puzzle.reset();
      this.puzzle.phase = PHASE_PLAY;
    }
  }

  /** Arrow keys turn the ring a little each frame, and settling chimes. */
  step(dt) {
    if (this.puzzle.phase !== PHASE_PLAY) return;
    let turn = 0;
    if (this.leftHeld) turn -= KEY_TURN_SPEED * dt;
    if (this.rightHeld) turn += KEY_TURN_SPEED * dt;
    if (turn !== 0) {
      this.puzzle.turn(turn, dt);
      this.afterTurn();
    }
  }

  afterTurn() {
    const before = this.puzzle.settledCount;
    this.puzzle.trySettle();
    if (this.puzzle.settledCount > before && this.onSettle) {
      this.onSettle(this.puzzle.settledCount);
    }
    // The chime has been played: clear the flag so the frame loop, which
    // chimes for petals the slow drift settles, does not play it twice.
    this.puzzle.lastSettled = -1;
  }
}
