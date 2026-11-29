// The screenshot scenes behind ?shot=start|play|dim|breathe. Each one plays
// the real rules forward from a fresh world, steered by a simple autopilot
// that turns the ring toward the nearest unsettled petal's cradle, so every
// frame is what a short session really looks like and the same seed always
// gives the same frame.
import { PHASE_BREATHE, PHASE_DONE, PHASE_PLAY, PHASE_TITLE } from './puzzle.js';
import { SCREEN_BREATHE, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP = 1 / 60;

/** Turn the ring toward the cradle of the nearest unsettled petal. */
function autopilot(puzzle) {
  let best = null;
  let bestDistance = Infinity;
  for (let i = 0; i < puzzle.petals.length; i += 1) {
    const petal = puzzle.petals[i];
    if (petal.settled) continue;
    const position = puzzle.petalPosition(petal);
    const dx = Math.abs(((puzzle.cradles[i].angle - position.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (dx < bestDistance) {
      bestDistance = dx;
      best = { index: i, signed: ((puzzle.cradles[i].angle - position.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI };
    }
  }
  if (best === null) return 0;
  return Math.sign(best.signed) * Math.min(Math.abs(best.signed), 0.4 * STEP);
}

/** Step the world forward until `count` petals have settled, or time runs out. */
function settleCount(puzzle, count, maxSeconds) {
  const steps = Math.floor(maxSeconds / STEP);
  for (let i = 0; i < steps && puzzle.settledCount < count; i += 1) {
    puzzle.turn(autopilot(puzzle), STEP);
    puzzle.trySettle();
    puzzle.step(STEP);
  }
}

/**
 * Set `puzzle` to the named scene and return the screen to draw over it:
 * start (a fresh ring, first light), play (half the petals settled, the
 * scene half dimmed), dim (every petal settled, the room dark and quiet),
 * breathe (the closing breathing cue, mid-breath).
 */
export function stageShot(name, puzzle) {
  puzzle.reset();
  if (name === 'play') {
    puzzle.phase = PHASE_PLAY;
    settleCount(puzzle, 4, 240);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'dim') {
    puzzle.phase = PHASE_PLAY;
    settleCount(puzzle, 8, 600);
    // Settling the last petal opens the breathing cue; hold the session on
    // the dimmed puzzle itself, so this shot shows the dark, quiet room
    // rather than the cue that follows it.
    puzzle.phase = PHASE_PLAY;
    puzzle.playTime = Math.max(puzzle.playTime, 120);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breathe') {
    puzzle.phase = PHASE_PLAY;
    settleCount(puzzle, 8, 600);
    // The ring is done: step through the fade and into the second breath.
    for (let i = 0; i < 12 / STEP; i += 1) puzzle.step(STEP);
    return { screen: puzzle.phase === PHASE_DONE ? SCREEN_DONE : SCREEN_BREATHE };
  }
  puzzle.phase = PHASE_TITLE;
  for (let i = 0; i < 2 / STEP; i += 1) puzzle.step(STEP);
  return { screen: SCREEN_TITLE };
}
