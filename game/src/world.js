// One run of the escape: five stages, three feathers, the farmer, the knives and ovens, corn to
// collect or throw as a decoy, the score, and the moment the run ends caught or escaped.
import { SCORE, STEP, TURKEY } from './config.js';
import { STAGES } from './stages.js';
import { buildLevel } from './level.js';
import { createTurkey, stepTurkey } from './turkey.js';
import { createFarmer, hearNoise, MODE, stepFarmer } from './farmer.js';
import { ovenBurns, spawnKnife, stepKnifeBlocks, stepKnives } from './hazards.js';
import { circleHitsBox, distance } from './geometry.js';

export const OUTCOME = { NONE: null, CAUGHT: 'caught', ESCAPED: 'escaped' };
const DECOY_FLIGHT = 0.45;
const HEARING = 340;

export function createRun(random) {
  const run = {
    random,
    stageIndex: 0,
    lives: TURKEY.lives,
    corn: TURKEY.cornStart,
    score: 0,
    time: 0,
    stageTime: 0,
    outcome: OUTCOME.NONE,
    caughtBy: null,
    knives: [],
    decoys: [],
    feed: [],
    banner: null,
    stats: { spotted: 0, hides: 0, nearMisses: 0, decoys: 0, cornTaken: 0, stageTimes: [] },
  };
  enterStage(run, 0);
  return run;
}

function enterStage(run, index) {
  run.stageIndex = index;
  run.level = buildLevel(STAGES[index], index);
  const entry = run.level.stage.entry;
  run.turkey = createTurkey(entry[0], entry[1]);
  run.farmer = createFarmer(run.level.stage);
  run.knives = [];
  run.decoys = [];
  run.stageTime = 0;
  run.bestMetres = metresToExit(run);
  run.banner = { text: 'STAGE ' + (index + 1) + ': ' + run.level.stage.name.toUpperCase(), sub: run.level.stage.objective, time: 2.4 };
}

/** Metres from the turkey to the stage way out (ten field units to a metre). */
export function metresToExit(run) {
  const exit = run.level.exit;
  return Math.max(0, Math.round(distance(run.turkey.x, run.turkey.y, exit.x + exit.w / 2, exit.y + exit.h / 2) / 10));
}

function note(run, text, tone) {
  run.feed.unshift({ text, tone, time: run.time });
  if (run.feed.length > 5) run.feed.length = 5;
}

function loseFeather(run, cause) {
  run.lives -= 1;
  run.turkey.hurt = TURKEY.hurtTime;
  run.turkey.hidden = null;
  const causeText = cause === 'farmer' ? 'GRABBED! A feather lost' : cause === 'oven' ? 'SINGED by the oven!' : 'NICKED by the carving knife!';
  note(run, causeText, 'bad');
  if (run.lives <= 0) {
    run.outcome = OUTCOME.CAUGHT;
    run.caughtBy = cause;
    run.banner = null;
    return;
  }
  if (cause === 'farmer') {
    const entry = run.level.stage.entry;
    run.turkey.x = entry[0];
    run.turkey.y = entry[1];
    run.farmer = createFarmer(run.level.stage);
  }
}

/** Throws a corn decoy at field point (x, y); the farmer goes to look if he hears it land. */
export function throwDecoy(run, x, y) {
  if (run.corn <= 0 || run.outcome) return false;
  run.corn -= 1;
  run.stats.decoys += 1;
  run.decoys.push({ fromX: run.turkey.x, fromY: run.turkey.y, x, y, t: 0, landed: false });
  return true;
}

/**
 * Advances the run by one fixed step under `intent`; returns a list of event names for sound
 * and feedback: 'flap', 'dash', 'hide', 'spotted', 'throw', 'hit', 'caught', 'corn', 'clear',
 * 'escaped', 'nearmiss' and more.
 */
export function stepRun(run, intent) {
  const dt = STEP;
  const events = [];
  if (run.outcome) return events;
  run.time += dt;
  run.stageTime += dt;
  if (run.banner) { run.banner.time -= dt; if (run.banner.time <= 0) run.banner = null; }
  const level = run.level;
  const turkey = run.turkey;
  const farmer = run.farmer;

  for (const event of stepTurkey(turkey, intent, level, dt)) {
    events.push(event);
    if (event === 'hide') {
      run.stats.hides += 1;
      note(run, 'Hidden in the ' + (turkey.hidden.label ?? turkey.hidden.kind), 'good');
    }
  }

  for (const decoy of run.decoys) {
    decoy.t += dt;
    if (!decoy.landed && decoy.t >= DECOY_FLIGHT) {
      decoy.landed = true;
      events.push('decoy');
      if (distance(farmer.x, farmer.y, decoy.x, decoy.y) < HEARING && hearNoise(farmer, decoy.x, decoy.y)) note(run, 'The farmer heard the corn land', 'good');
    }
  }
  run.decoys = run.decoys.filter((decoy) => decoy.t < 4);

  for (const event of stepFarmer(farmer, turkey, level, dt, run.random)) {
    if (event === 'spotted') { run.stats.spotted += 1; note(run, 'SPOTTED! The farmer gives chase', 'bad'); events.push('spotted'); }
    else if (event === 'lost') { note(run, 'Lost him! He is searching', 'good'); events.push('lost'); }
    else if (event === 'corner') { note(run, 'CORNERED against the wall!', 'bad'); events.push('corner'); }
    else if (event === 'throw') { spawnKnife(run.knives, farmer.thrown.x, farmer.thrown.y, farmer.thrown.angle, 'farmer'); events.push('throw'); }
    else if (event === 'caught') { loseFeather(run, 'farmer'); events.push(run.outcome ? 'caught' : 'hit'); }
  }
  if (run.outcome) return events;

  if (stepKnifeBlocks(level, run.knives, dt)) events.push('knifeblock');
  for (const knife of run.knives) {
    const d = distance(knife.x, knife.y, turkey.x, turkey.y);
    if (d < 34 && !knife.near && turkey.hurt === 0) knife.near = true;
    if (knife.near && !knife.counted && d > 44) {
      knife.counted = true;
      run.stats.nearMisses += 1;
      run.score += 25;
      note(run, 'NEAR MISS! +25', 'good');
      events.push('nearmiss');
    }
  }
  if (stepKnives(run.knives, turkey, level, dt)) { loseFeather(run, 'knife'); events.push(run.outcome ? 'caught' : 'hit'); }
  if (!run.outcome && ovenBurns(level, turkey, run.stageTime)) { loseFeather(run, 'oven'); events.push(run.outcome ? 'caught' : 'hit'); }
  if (run.outcome) return events;

  for (const corn of level.corn) {
    if (!corn.taken && distance(corn.x, corn.y, turkey.x, turkey.y) < turkey.r + 10) {
      corn.taken = true;
      run.corn += 1;
      run.stats.cornTaken += 1;
      run.score += SCORE.corn;
      events.push('corn');
    }
  }

  const metres = metresToExit(run);
  if (metres < run.bestMetres) {
    run.score += (run.bestMetres - metres) * SCORE.metre;
    run.bestMetres = metres;
  }

  if (circleHitsBox(turkey.x, turkey.y, turkey.r, level.exit)) {
    run.score += SCORE.stageClear + (farmer.mode === MODE.PATROL ? SCORE.hiddenEscape : 0);
    run.stats.stageTimes.push(run.stageTime);
    note(run, level.exit.label + ' reached! +' + SCORE.stageClear, 'good');
    if (run.stageIndex + 1 >= STAGES.length) {
      run.score += run.lives * SCORE.featherKept;
      run.outcome = OUTCOME.ESCAPED;
      run.banner = null;
      events.push('escaped');
    } else {
      enterStage(run, run.stageIndex + 1);
      events.push('clear');
    }
  }
  return events;
}
