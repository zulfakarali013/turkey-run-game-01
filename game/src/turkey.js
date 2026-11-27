// The turkey: walking, the Shift dash that burns stamina, the Space flap that hops fences and
// knives, and hiding in cover with E. Pure rules, no drawing.
import { TURKEY } from './config.js';
import { circleHitsBox, slide } from './geometry.js';

export function createTurkey(x, y) {
  return {
    x, y, r: TURKEY.radius,
    facing: 0,
    stamina: TURKEY.staminaMax,
    dashing: false,
    flap: 0,
    flapCooldown: 0,
    hidden: null,
    hurt: 0,
    moving: false,
    stride: 0,
  };
}

/** The cover spot the turkey stands in, or null. */
export function coverAt(turkey, level) {
  for (const spot of level.cover) if (circleHitsBox(turkey.x, turkey.y, 4, spot)) return spot;
  return null;
}

/**
 * Advances the turkey by `dt` under `intent` ({ x, y, dash, flap, hide }). Returns the events it
 * caused this step: 'flap', 'hide', 'unhide' or 'dash'.
 */
export function stepTurkey(turkey, intent, level, dt) {
  const events = [];
  turkey.hurt = Math.max(0, turkey.hurt - dt);
  turkey.flapCooldown = Math.max(0, turkey.flapCooldown - dt);
  if (turkey.flap > 0) {
    turkey.flap = Math.max(0, turkey.flap - dt);
    // Never land on top of a fence: stay up until clear of it.
    if (turkey.flap === 0 && level.fences.some((fence) => circleHitsBox(turkey.x, turkey.y, turkey.r, fence))) turkey.flap = dt;
  }

  if (intent.flap && turkey.flap === 0 && turkey.flapCooldown === 0) {
    turkey.flap = TURKEY.flapTime;
    turkey.flapCooldown = TURKEY.flapCooldown;
    turkey.hidden = null;
    events.push('flap');
  }
  if (intent.hide) {
    if (turkey.hidden) { turkey.hidden = null; events.push('unhide'); }
    else {
      const spot = coverAt(turkey, level);
      if (spot) { turkey.hidden = spot; events.push('hide'); }
    }
  }

  const length = Math.hypot(intent.x, intent.y);
  turkey.moving = length > 0;
  if (turkey.moving && turkey.hidden) { turkey.hidden = null; events.push('unhide'); }

  const wantsDash = intent.dash && turkey.moving && turkey.stamina > 0.05;
  if (wantsDash && !turkey.dashing) events.push('dash');
  turkey.dashing = wantsDash;
  turkey.stamina = wantsDash
    ? Math.max(0, turkey.stamina - TURKEY.dashDrain * dt)
    : Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * dt);

  if (turkey.moving) {
    const speed = turkey.dashing ? TURKEY.dash : TURKEY.walk;
    turkey.facing = Math.atan2(intent.y, intent.x);
    turkey.stride += dt * (turkey.dashing ? 18 : 11);
    const blockers = turkey.flap > 0 ? level.walls.concat(level.ovens) : level.solid;
    slide(turkey, (intent.x / length) * speed * dt, (intent.y / length) * speed * dt, blockers);
  }
  return events;
}

/** True while the turkey is in the air and clear of ground dangers. */
export const airborne = (turkey) => turkey.flap > 0;
