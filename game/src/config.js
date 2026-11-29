// Lullock — The Lantern Ring: one slow rotating puzzle that dims to sleep.
// All tuning lives here so the session's pace can be read at a glance.
export const FIELD = { width: 1280, height: 720 };
export const CENTRE = { x: 640, y: 352 };

// The ring the player turns, and the star cradles each petal must settle into.
export const PETALS = 8;
export const RING_RADIUS = 238;
export const PETAL_RADIUS = 30;
export const CRADLE_RADIUS = 40;
// A petal settles when it drifts this close to its cradle, in radians.
export const SETTLE_WINDOW = 0.10;
// How fast the player may turn the ring, at most: slow on purpose.
export const MAX_TURN_SPEED = 0.55; // radians per second
export const KEY_TURN_SPEED = 0.28; // radians per second while an arrow key is held
// The ring breathes on its own, barely: a full turn would take seven minutes.
export const DRIFT_SPEED = 0.015; // radians per second

// The scene dims and quiets as petals settle, and a little more with time.
export const DIM_PER_PETAL = 0.062; // each settled petal darkens the scene this much
export const DIM_OVER_TIME = 0.10; // extra dim after two unhurried minutes
export const DIM_TIME_SECONDS = 120;

// The closing breathing cue: slow breaths in and out, three of them.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATHS = 3;
export const BREATHE_FADE_SECONDS = 3;

// Soft, low-contrast palette that stays readable as the scene darkens.
export const SKY_TOP = '#232a4d';
export const SKY_BOTTOM = '#141830';
export const MOON = '#f2e7c9';
export const PETAL_HUES = [
  '#e8b4b8', // rose
  '#eec9a3', // peach
  '#b5c9a8', // sage
  '#a8c3d8', // sky
  '#c3b3d6', // lavender
  '#a9d3c0', // mint
  '#e3cd96', // gold
  '#d3a8c9', // lilac
];
export const TEXT_SOFT = '#cfd3e8';
export const TEXT_FAINT = '#9aa0bd';

// The hum under the session: two low sines, barely there, fading as it dims.
export const HUM_VOLUME = 0.05;
export const CHIME_VOLUME = 0.10;
// One soft note per petal, climbing a pentatonic ladder as the ring settles.
export const CHIME_FREQUENCIES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
