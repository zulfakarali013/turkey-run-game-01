// Every tuning number and screen measure in one place, so balance changes never hunt through code.

/** The canvas is drawn at this fixed size and scaled to fit the window. */
export const VIEW = { width: 1280, height: 800 };

/** Screen layout: top bar, the farm/kitchen field, the bottom tool bar and the side panel. */
export const LAYOUT = {
  top: 56,
  bottom: 76,
  panel: 284,
};

/** The play field in world units (one unit is one canvas pixel). */
export const FIELD = {
  x: 0,
  y: LAYOUT.top,
  width: VIEW.width - LAYOUT.panel,
  height: VIEW.height - LAYOUT.top - LAYOUT.bottom,
};

/** Fixed simulation step, seconds. */
export const STEP = 1 / 60;

export const TURKEY = {
  radius: 13,
  walk: 150,
  dash: 270,
  staminaMax: 1,
  dashDrain: 0.55,
  staminaRegen: 0.3,
  flapTime: 0.55,
  flapCooldown: 0.9,
  hurtTime: 1.6,
  lives: 3,
  cornStart: 3,
};

export const FARMER = {
  radius: 16,
  patrol: 78,
  search: 105,
  chase: 182,
  corner: 214,
  coneHalfAngle: 0.62,
  /** Seconds a turkey in plain sight takes to fill the spotted meter at point-blank range. */
  spotTime: 0.55,
  forgetTime: 2.4,
  throwRange: 300,
  throwCooldown: 2.6,
  cornerRange: 110,
  grab: 26,
};

export const KNIFE = { speed: 360, length: 30, life: 3 };

/** Oven fire cycle, seconds: quiet, a warning glow, then a burst of flame out of the door. */
export const OVEN = { quiet: 2.2, warn: 0.75, burn: 1.25, reach: 92 };

export const SCORE = { corn: 50, metre: 2, stageClear: 300, featherKept: 250, hiddenEscape: 150 };

export const BEST_KEY = 'gobble-getaway-best';
