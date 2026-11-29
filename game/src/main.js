// Lullock — The Lantern Ring: the frame loop. It steps the puzzle at a fixed
// pace, draws it, and keeps the hum in step with the dimming. A ?shot=
// query stages a deterministic scene instead, for the screenshots.
import { LullockAudio } from './audio.js';
import { FIELD } from './config.js';
import { RingInput } from './input.js';
import { Puzzle } from './puzzle.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const puzzle = new Puzzle(seed);
const audio = new LullockAudio();
const input = new RingInput(canvas, puzzle, audio);
input.onSettle = (settledCount) => audio.chime(settledCount);

let screen = 'title';
let last = performance.now();
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.25);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    input.step(STEP);
    puzzle.step(STEP);
    if (puzzle.lastSettled >= 0) {
      audio.chime(puzzle.settledCount);
      puzzle.lastSettled = -1;
    }
    audio.setDim(puzzle.dimLevel());
  }
  screen = draw(ctx, puzzle, puzzle.time);
  requestAnimationFrame(frame);
}

if (shot) {
  const staged = stageShot(shot, puzzle);
  screen = staged.screen;
  // The shot scenes are stills: draw once and stop there. Letting the loop
  // run on would step the puzzle past the staged moment — the dim scene,
  // for instance, would drift into the breathing cue before the shutter.
  draw(ctx, puzzle, puzzle.time);
  audio.setDim(puzzle.dimLevel());
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

// What the validation driver reads: the live puzzle, and the screen it shows.
window.__game = { puzzle, get screen() { return screen; } };
window.__shotReady = window.__shotReady ?? false;
