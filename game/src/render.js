// Everything the player sees: a deep indigo night, a sleeping moon, a ring
// of lantern petals and the star cradles they settle into. The palette is
// soft and low-contrast, and it only ever gets darker and quieter.
import {
  CENTRE,
  CRADLE_RADIUS,
  FIELD,
  MOON,
  PETAL_RADIUS,
  PETALS,
  RING_RADIUS,
  SKY_BOTTOM,
  SKY_TOP,
  TEXT_FAINT,
  TEXT_SOFT,
} from './config.js';
import { PHASE_BREATHE, PHASE_DONE, PHASE_PLAY, PHASE_TITLE } from './puzzle.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_DONE = 'done';

function softDisc(ctx, x, y, radius, colour, alpha) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, colour);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function petalShape(ctx, x, y, radius, hue, glow) {
  // A lantern petal: a warm core, a soft halo, and a brighter heart.
  softDisc(ctx, x, y, radius * 2.4, hue, 0.16 + glow * 0.25);
  const core = ctx.createRadialGradient(x - radius * 0.25, y - radius * 0.3, 0, x, y, radius);
  core.addColorStop(0, '#fff8e6');
  core.addColorStop(0.45, hue);
  core.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawNight(ctx, puzzle, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of puzzle.stars) {
    const twinkle = 0.35 + 0.3 * Math.sin(time * 0.4 + star.twinkle);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#dfe4f5';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The sleeping moon at the centre: a pale disc, half-closed eyes, no hurry.
  softDisc(ctx, CENTRE.x, CENTRE.y, 86, MOON, 0.35);
  ctx.fillStyle = MOON;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8d86a8';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(CENTRE.x - 16, CENTRE.y - 4, 7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CENTRE.x + 16, CENTRE.y - 4, 7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

function drawCradles(ctx, puzzle) {
  for (const cradle of puzzle.cradles) {
    ctx.strokeStyle = cradle.hue;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.arc(cradle.x, cradle.y, CRADLE_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    softDisc(ctx, cradle.x, cradle.y, CRADLE_RADIUS * 1.6, cradle.hue, 0.10);
    ctx.globalAlpha = 1;
  }
}

function drawRing(ctx, puzzle) {
  ctx.strokeStyle = '#5d6488';
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (let i = 0; i < puzzle.petals.length; i += 1) {
    const petal = puzzle.petals[i];
    const position = puzzle.petalPosition(petal);
    const radius = PETAL_RADIUS * (petal.settled ? 1.1 : 1);
    petalShape(ctx, position.x, position.y, radius, petal.hue, petal.settleGlow);
  }
}

function drawDots(ctx, puzzle) {
  // Eight small dots, one per petal, filled as they settle: the only tally,
  // and it counts nothing but rest.
  const spacing = 26;
  const startX = CENTRE.x - ((PETALS - 1) * spacing) / 2;
  const y = FIELD.height - 34;
  for (let i = 0; i < PETALS; i += 1) {
    const petal = puzzle.petals[i];
    ctx.globalAlpha = petal.settled ? 0.9 : 0.3;
    ctx.fillStyle = petal.hue;
    ctx.beginPath();
    ctx.arc(startX + i * spacing, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWords(ctx, puzzle) {
  ctx.textAlign = 'center';
  ctx.fillStyle = TEXT_SOFT;
  ctx.font = '300 44px Georgia, serif';
  ctx.fillText('Lullock', CENTRE.x, 74);
  ctx.fillStyle = TEXT_FAINT;
  ctx.font = 'italic 300 19px Georgia, serif';
  if (puzzle.phase === PHASE_TITLE) {
    ctx.fillText('one slow ring, eight petals of light', CENTRE.x, 108);
    ctx.fillStyle = TEXT_SOFT;
    ctx.font = '300 20px Georgia, serif';
    ctx.fillText('click to begin the quiet', CENTRE.x, FIELD.height - 72);
  } else if (puzzle.phase === PHASE_PLAY) {
    ctx.fillText('turn the ring slowly — settle each petal into its cradle', CENTRE.x, 108);
  }
}

/** The closing breathing cue: one soft circle, in and out, three slow breaths. */
function drawBreathe(ctx, puzzle) {
  const fade = Math.min(puzzle.breatheFade / 3, 1);
  ctx.fillStyle = `rgba(8, 10, 26, ${0.55 * fade})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const amount = puzzle.breathAmount();
  const radius = 92 + amount * 96;
  ctx.globalAlpha = fade * (0.5 + amount * 0.4);
  softDisc(ctx, CENTRE.x, CENTRE.y, radius * 1.5, '#c9b8e0', 0.5);
  ctx.globalAlpha = fade;
  ctx.strokeStyle = '#ddd3ef';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = TEXT_SOFT;
  ctx.textAlign = 'center';
  ctx.font = '300 30px Georgia, serif';
  ctx.fillText(puzzle.breathWord(), CENTRE.x, CENTRE.y + 10);
  ctx.globalAlpha = 1;
}

/** Draw one frame of `puzzle` at `time`, and return the screen it shows. */
export function draw(ctx, puzzle, time) {
  drawNight(ctx, puzzle, time);
  drawCradles(ctx, puzzle);
  drawRing(ctx, puzzle);
  // The dimming: a night veil that deepens as petals settle, never a jump.
  const dim = puzzle.dimLevel();
  if (dim > 0) {
    ctx.fillStyle = `rgba(5, 7, 20, ${(dim * 0.62).toFixed(3)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  if (puzzle.phase === PHASE_PLAY || puzzle.phase === PHASE_TITLE) drawDots(ctx, puzzle);
  drawWords(ctx, puzzle);
  if (puzzle.phase === PHASE_BREATHE || puzzle.phase === PHASE_DONE) {
    drawBreathe(ctx, puzzle);
    if (puzzle.phase === PHASE_DONE) {
      ctx.fillStyle = TEXT_SOFT;
      ctx.textAlign = 'center';
      ctx.font = 'italic 300 26px Georgia, serif';
      ctx.fillText('Sleep well.', CENTRE.x, FIELD.height - 108);
      ctx.fillStyle = TEXT_FAINT;
      ctx.font = '300 18px Georgia, serif';
      ctx.fillText('click to begin again', CENTRE.x, FIELD.height - 72);
    }
  }
  if (puzzle.phase === PHASE_TITLE) return SCREEN_TITLE;
  if (puzzle.phase === PHASE_BREATHE) return SCREEN_BREATHE;
  if (puzzle.phase === PHASE_DONE) return SCREEN_DONE;
  return SCREEN_PLAY;
}
