// The dangers that are not the farmer: carving knives in flight (thrown by him or launched from a
// knife block) and the ovens whose doors blast flame on a timer.
import { KNIFE } from './config.js';
import { circleHitsBox, pointInBox } from './geometry.js';
import { flameBox, ovenPhase } from './level.js';

export function spawnKnife(knives, x, y, angle, source) {
  knives.push({ x, y, angle, spin: 0, life: KNIFE.life, source });
}

/** Knife blocks fire on their own period; returns how many fired. */
export function stepKnifeBlocks(level, knives, dt) {
  let fired = 0;
  for (const block of level.knifeBlocks) {
    block.timer -= dt;
    if (block.timer <= 0) {
      block.timer += block.period;
      spawnKnife(knives, block.x, block.y, Math.atan2(block.dir[1], block.dir[0]), 'block');
      fired += 1;
    }
  }
  return fired;
}

/** Moves knives and drops spent ones; returns true when one struck the turkey. */
export function stepKnives(knives, turkey, level, dt) {
  let struck = false;
  for (let i = knives.length - 1; i >= 0; i -= 1) {
    const knife = knives[i];
    knife.x += Math.cos(knife.angle) * KNIFE.speed * dt;
    knife.y += Math.sin(knife.angle) * KNIFE.speed * dt;
    knife.spin += dt * 16;
    knife.life -= dt;
    const inWall = level.walls.some((wall) => pointInBox(knife.x, knife.y, wall));
    if (knife.life <= 0 || inWall) { knives.splice(i, 1); continue; }
    const safe = turkey.flap > 0 || turkey.hurt > 0 || turkey.hidden;
    if (!safe && Math.hypot(knife.x - turkey.x, knife.y - turkey.y) < turkey.r + 6) {
      knives.splice(i, 1);
      struck = true;
    }
  }
  return struck;
}

/** True when a burning oven's flame touches the turkey now. */
export function ovenBurns(level, turkey, time) {
  if (turkey.flap > 0 || turkey.hurt > 0) return false;
  return level.ovens.some((oven) => ovenPhase(oven, time).phase === 'burn' && circleHitsBox(turkey.x, turkey.y, turkey.r - 3, flameBox(oven)));
}
