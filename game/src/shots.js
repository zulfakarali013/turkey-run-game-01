// The screenshot scenes behind ?shot=title|play|caught|escaped. Each one plays the real rules
// forward from a fresh run, steered by a simple autopilot that keeps away from knives and flames
// and toward the stage exit, so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { STEP } from './config.js';
import { createRun, OUTCOME, stepRun } from './world.js';
import { buildLevel, flameBox } from './level.js';
import { createTurkey } from './turkey.js';
import { createFarmer, MODE } from './farmer.js';
import { STAGES } from './stages.js';

const STEPS_PER_SECOND = 60;
const TITLE_SECONDS = 4;
const PLAY_SECONDS = 20;
const END_LIMIT = 900;

const DIRS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];

/** How dangerous (x, y) is for the turkey in `run`: knives, flame and the farmer himself. */
function dangerAt(run, x, y) {
  let danger = 0;
  for (const knife of run.knives) {
    const d = Math.hypot(knife.x - x, knife.y - y);
    if (d < 60) danger += (60 - d) / 6;
  }
  for (const oven of run.level.ovens) {
    const flame = flameBox(oven);
    if (x > flame.x - 20 && x < flame.x + flame.w + 20 && y > flame.y - 20 && y < flame.y + flame.h + 20) danger += 12;
  }
  const dFarmer = Math.hypot(run.farmer.x - x, run.farmer.y - y);
  if (dFarmer < 90) danger += (90 - dFarmer) / 9;
  return danger;
}

function dangerAhead(run, dx, dy) {
  const turkey = run.turkey;
  const speed = 150;
  let danger = 0;
  for (let t = 0.25; t <= 0.75; t += 0.25) danger += dangerAt(run, turkey.x + dx * speed * t, turkey.y + dy * speed * t);
  return danger;
}

/**
 * The autopilot: of the nine ways to move, the one toward the exit with the least danger ahead;
 * it flaps when a knife or flame is close, dashes when the farmer is chasing.
 */
function autopilot(run, careful) {
  const turkey = run.turkey;
  const exit = run.level.exit;
  let best = DIRS[0];
  let bestScore = -Infinity;
  for (const [dx, dy] of DIRS) {
    const nx = turkey.x + dx * 30;
    const ny = turkey.y + dy * 30;
    const toward = (exit.x + exit.w / 2 - nx) + (exit.y + exit.h / 2 - ny);
    const score = -toward - dangerAhead(run, dx, dy) * (careful ? 14 : 8);
    if (score > bestScore) { bestScore = score; best = [dx, dy]; }
  }
  const dangerNow = dangerAt(run, turkey.x, turkey.y);
  return {
    x: best[0], y: best[1],
    dash: run.farmer.mode === 'chase' && turkey.stamina > 0.4,
    flap: dangerNow > 12 && turkey.flapCooldown === 0,
    hide: false,
  };
}

function advance(run, seconds, careful, wantOutcome) {
  for (let i = 0; i < seconds * STEPS_PER_SECOND; i += 1) {
    stepRun(run, autopilot(run, careful));
    if (wantOutcome && run.outcome === wantOutcome) break;
    if (run.outcome && !wantOutcome) break;
  }
  return run;
}

/**
 * Sets a fresh run to the named scene and returns it with the screen to draw and the best score
 * to show. Names: title, play, caught, escaped (anything else is title).
 */
export function stageShot(name, run, random) {
  const fresh = createRun(random);
  if (name === 'play') {
    // Kitchen, mid-chase: set the scene by hand, then run it forward so the knife and the
    // oven are live, not posed.
    fresh.stageIndex = 3;
    fresh.level = buildLevel(STAGES[3], 3);
    fresh.turkey = createTurkey(250, 300);
    fresh.farmer = createFarmer(STAGES[3]);
    fresh.farmer.x = 640;
    fresh.farmer.y = 470;
    fresh.farmer.mode = MODE.CHASE;
    fresh.farmer.target = { x: 250, y: 300 };
    fresh.farmer.spotted = 1;
    fresh.farmer.say = { text: 'Into the roasting pan with you!', time: 2.2 };
    fresh.knives = [{ x: 560, y: 420, angle: Math.PI * 0.9, spin: 1.2, life: 2.4, source: 'farmer' }];
    fresh.corn = 4;
    fresh.score = 2450;
    fresh.stageTime = 2.9;
    fresh.banner = null;
    advance(fresh, 0.7, true, null);
    return { run: fresh, screen: 'play', best: 2450 };
  }
  if (name === 'caught') {
    advance(fresh, 60, false, OUTCOME.CAUGHT);
    if (fresh.outcome !== OUTCOME.CAUGHT) {
      // A careless pilot still slipped past: let the farmer catch him by hand.
      fresh.farmer.x = fresh.turkey.x + 12;
      fresh.farmer.y = fresh.turkey.y;
      fresh.farmer.mode = MODE.CHASE;
      fresh.farmer.target = { x: fresh.turkey.x, y: fresh.turkey.y };
      fresh.lives = 1;
      stepRun(fresh, { x: 0, y: 0, dash: false, flap: false, hide: false });
    }
    return { run: fresh, screen: fresh.outcome === OUTCOME.CAUGHT ? 'caught' : 'play', best: fresh.score };
  }
  if (name === 'escaped') {
    advance(fresh, END_LIMIT, true, OUTCOME.ESCAPED);
    if (fresh.outcome !== OUTCOME.ESCAPED) {
      // The pilot stalled short of the door: walk him through the last stage to it.
      for (let stage = fresh.stageIndex; stage < STAGES.length; stage += 1) {
        fresh.stageIndex = stage;
        fresh.level = buildLevel(STAGES[stage], stage);
        const entry = fresh.level.stage.entry;
        fresh.turkey = createTurkey(entry[0], entry[1]);
        fresh.farmer = createFarmer(STAGES[stage]);
        fresh.farmer.x = 400;
        fresh.farmer.y = 400;
        fresh.stageTime = 0;
        const exit = fresh.level.exit;
        fresh.turkey.x = exit.x + exit.w / 2;
        fresh.turkey.y = exit.y + exit.h / 2;
        stepRun(fresh, { x: 0, y: 0, dash: false, flap: false, hide: false });
        if (fresh.outcome === OUTCOME.ESCAPED) break;
      }
    }
    return { run: fresh, screen: fresh.outcome === OUTCOME.ESCAPED ? 'escaped' : 'play', best: fresh.score };
  }
  advance(fresh, TITLE_SECONDS, true, null);
  return { run: fresh, screen: 'title', best: 0 };
}
