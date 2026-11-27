// Turns one stage's plain data into the live level the rules use: boxes, cover, ovens with their
// fire timers, knife blocks and the corn still lying about.
import { OVEN } from './config.js';

const toBox = ([x, y, w, h]) => ({ x, y, w, h });
const CYCLE = OVEN.quiet + OVEN.warn + OVEN.burn;

/** The flame box in front of an oven door while it burns. */
export function flameBox(oven) {
  if (oven.dir === 'down') return { x: oven.x + 6, y: oven.y + oven.h, w: oven.w - 12, h: OVEN.reach };
  return { x: oven.x + 6, y: oven.y - OVEN.reach, w: oven.w - 12, h: OVEN.reach };
}

/** 'quiet', 'warn' or 'burn' for an oven at level time `time`, and how far into that phase (0..1). */
export function ovenPhase(oven, time) {
  const t = (((time + oven.offset) % CYCLE) + CYCLE) % CYCLE;
  if (t < OVEN.quiet) return { phase: 'quiet', amount: t / OVEN.quiet };
  if (t < OVEN.quiet + OVEN.warn) return { phase: 'warn', amount: (t - OVEN.quiet) / OVEN.warn };
  return { phase: 'burn', amount: (t - OVEN.quiet - OVEN.warn) / OVEN.burn };
}

export function buildLevel(stage, index) {
  const walls = stage.walls.map(toBox);
  const fences = stage.fences.map(toBox);
  const ovens = stage.ovens.map((oven) => ({ ...oven }));
  return {
    index,
    stage,
    walls,
    fences,
    ovens,
    /** Everything a walking body bumps into: walls, fences and the ovens themselves. */
    solid: walls.concat(fences, ovens),
    /** What blocks the farmer's sight: walls and ovens (fences are low and seen over). */
    sightBlockers: walls.concat(ovens),
    cover: stage.cover.map((spot) => ({ ...spot })),
    knifeBlocks: stage.knifeBlocks.map((block) => ({ ...block, timer: block.offset })),
    corn: stage.corn.map(([x, y]) => ({ x, y, taken: false })),
    exit: { ...stage.exit },
  };
}
