// The puzzle itself: a ring of lantern petals turning around a sleeping moon,
// and the star cradles each petal must settle into. No score, no timer, no
// fail state: a petal either rests in its cradle or it keeps turning.
import {
  BREATHS,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  BREATHE_FADE_SECONDS,
  CENTRE,
  DIM_OVER_TIME,
  DIM_PER_PETAL,
  DIM_TIME_SECONDS,
  DRIFT_SPEED,
  MAX_TURN_SPEED,
  PETALS,
  PETAL_HUES,
  RING_RADIUS,
  SETTLE_WINDOW,
} from './config.js';
import { angleDifference, makeRandom } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATHE = 'breathe';
export const PHASE_DONE = 'done';

/** The night's fixed furniture: faint stars and one cradle per petal. */
function buildNight(seed) {
  const random = makeRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: random() * 1280,
      y: random() * 720,
      radius: 0.6 + random() * 1.4,
      twinkle: random() * Math.PI * 2,
    });
  }
  // Cradles sit at irregular angles with room between neighbours, so only one
  // petal lines up at a time and the ring must be turned to find each one.
  const cradles = [];
  let angle = random() * Math.PI * 2;
  for (let i = 0; i < PETALS; i += 1) {
    angle += (Math.PI * 2) / PETALS + (random() - 0.5) * 0.55;
    cradles.push({
      angle: angle % (Math.PI * 2),
      hue: PETAL_HUES[i],
      x: CENTRE.x + Math.cos(angle) * RING_RADIUS,
      y: CENTRE.y + Math.sin(angle) * RING_RADIUS,
    });
  }
  return { stars, cradles };
}

export class Puzzle {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    const night = buildNight(this.seed);
    this.stars = night.stars;
    this.cradles = night.cradles;
    // Petals start evenly spaced on the ring, each one a different distance
    // from its cradle, so the ring has to turn a long way to settle them all.
    this.petals = this.cradles.map((cradle, i) => ({
      hue: cradle.hue,
      home: (i * Math.PI * 2) / PETALS,
      settled: false,
      settleGlow: 0,
    }));
    this.ringAngle = 0;
    this.phase = PHASE_TITLE;
    this.time = 0;
    this.playTime = 0;
    this.breatheTime = 0;
    this.breatheFade = 0;
    this.settledCount = 0;
    this.lastSettled = -1;
    this.done = false;
  }

  /** Where a petal sits right now: on the ring, or resting in its cradle. */
  petalPosition(petal) {
    if (petal.settled) {
      const cradle = this.cradles[this.petals.indexOf(petal)];
      return { x: cradle.x, y: cradle.y, angle: cradle.angle };
    }
    const angle = this.ringAngle + petal.home;
    return {
      x: CENTRE.x + Math.cos(angle) * RING_RADIUS,
      y: CENTRE.y + Math.sin(angle) * RING_RADIUS,
      angle,
    };
  }

  /** How dark and quiet the scene has grown, from 0 (first light) to 1. */
  dimLevel() {
    const byPetals = (this.settledCount / PETALS) * (1 - DIM_OVER_TIME);
    const byTime = Math.min(this.playTime / DIM_TIME_SECONDS, 1) * DIM_OVER_TIME;
    return Math.min(byPetals + byTime, 1);
  }

  /** Turn the ring by `radians` this step, never faster than a slow drift. */
  turn(radians, dt) {
    const limit = MAX_TURN_SPEED * dt;
    const clamped = Math.max(-limit, Math.min(limit, radians));
    this.ringAngle = (this.ringAngle + clamped) % (Math.PI * 2);
  }

  step(dt) {
    this.time += dt;
    if (this.phase === PHASE_PLAY) {
      this.playTime += dt;
      // The ring breathes on its own, barely, so the scene is never still.
      this.ringAngle = (this.ringAngle + DRIFT_SPEED * dt) % (Math.PI * 2);
      this.trySettle();
      if (this.settledCount === PETALS) {
        this.phase = PHASE_BREATHE;
        this.breatheTime = 0;
        this.breatheFade = 0;
      }
    } else if (this.phase === PHASE_BREATHE) {
      this.breatheTime += dt;
      if (this.breatheFade < BREATHE_FADE_SECONDS) this.breatheFade += dt;
      const breathLength = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
      if (this.breatheTime >= breathLength * BREATHS) {
        this.phase = PHASE_DONE;
      }
    }
    for (const petal of this.petals) {
      if (petal.settled && petal.settleGlow < 1) {
        petal.settleGlow = Math.min(1, petal.settleGlow + dt * 0.5);
      }
    }
  }

  /** Any petal that has drifted into its cradle rests there, softly. */
  trySettle() {
    for (let i = 0; i < this.petals.length; i += 1) {
      const petal = this.petals[i];
      if (petal.settled) continue;
      const position = this.petalPosition(petal);
      if (Math.abs(angleDifference(position.angle, this.cradles[i].angle)) < SETTLE_WINDOW) {
        petal.settled = true;
        this.settledCount += 1;
        this.lastSettled = i;
      }
    }
  }

  /** 0 at the start of a breath in, 1 at its fullest, back to 0 as it lets go. */
  breathAmount() {
    if (this.phase !== PHASE_BREATHE && this.phase !== PHASE_DONE) return 0;
    const breathLength = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
    const within = this.breatheTime % breathLength;
    if (within < BREATH_IN_SECONDS) {
      return 0.5 - 0.5 * Math.cos((Math.PI * within) / BREATH_IN_SECONDS);
    }
    const out = within - BREATH_IN_SECONDS;
    return 0.5 + 0.5 * Math.cos((Math.PI * out) / BREATH_OUT_SECONDS);
  }

  /** "breathe in" while the circle grows, "breathe out" while it shrinks. */
  breathWord() {
    const breathLength = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
    return this.breatheTime % breathLength < BREATH_IN_SECONDS ? 'breathe in' : 'breathe out';
  }
}
