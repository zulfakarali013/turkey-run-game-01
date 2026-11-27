// Boot and the one loop: input is read every frame, the run advances in fixed 1/60 s steps, and
// the frame paints what is there. Screens: title, play, paused, caught, escaped.
// ?seed=N fixes the random pattern. ?shot=title|play|caught|escaped stages that scene for a
// screenshot, paints it twice and sets window.__shotReady.
import { VIEW, STEP, FIELD, LAYOUT } from './config.js';
import { createRandom } from './random.js';
import { createRun, metresToExit, OUTCOME, stepRun, throwDecoy } from './world.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { drawFrame } from './render/frame.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = createInput(canvas);
const sound = createSound();
let run = createRun(createRandom(seed));
let screen = 'title';
let best = readBest();
let muted = false;
let lastFrame = performance.now();
let accumulator = 0;
let heldIntent = { x: 0, y: 0, dash: false, flap: false, hide: false };
let smoke = null;

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem('gobble-getaway-best') ?? '0', 10) || 0; } catch { return 0; }
}

function saveBest(value) {
  try { window.localStorage.setItem('gobble-getaway-best', String(value)); } catch { /* storage can be off */ }
}

function playEvents(events) {
  for (const event of events) {
    if (event === 'corn') sound.play('corn');
    else if (event === 'flap') sound.play('flap');
    else if (event === 'dash') sound.play('dash');
    else if (event === 'decoy') sound.play('decoy');
    else if (event === 'spotted') sound.play('spotted');
    else if (event === 'throw' || event === 'knifeblock') sound.play('throwKnife');
    else if (event === 'hit') sound.play('hit');
    else if (event === 'caught') sound.play('caught');
    else if (event === 'clear') sound.play('clear');
    else if (event === 'escaped') sound.play('escaped');
    else if (event === 'nearmiss') sound.play('nearMiss');
    else if (event === 'lost') sound.play('gobble');
  }
}

function startRun() {
  run = createRun(createRandom(Math.floor(Math.random() * 4294967296)));
  screen = 'play';
  sound.unlock();
  sound.play('gobble');
}

function endRun(escaped) {
  screen = escaped ? 'escaped' : 'caught';
  if (run.score > best) { best = run.score; saveBest(best); }
  status.textContent = escaped ? `Escaped! Score ${run.score}.` : `Caught! Score ${run.score}.`;
}

function handleClicks(clicks) {
  for (const click of clicks) {
    sound.unlock();
    if (screen === 'title') { startRun(); return; }
    if (screen === 'caught' || screen === 'escaped') { startRun(); return; }
    if (screen !== 'play') continue;
    const fieldX = click.x - FIELD.x;
    const fieldY = click.y - FIELD.y;
    if (fieldX >= 0 && fieldX < FIELD.width && fieldY >= 0 && fieldY < FIELD.height) throwDecoy(run, fieldX, fieldY);
  }
}

function handleKeys() {
  if (input.take('mute')) muted = sound.toggleMute();
  if (screen === 'title') {
    if (input.take('confirm')) startRun();
    return;
  }
  if (screen === 'caught' || screen === 'escaped') {
    if (input.take('restart') || input.take('confirm')) startRun();
    return;
  }
  if (input.take('pause')) {
    screen = screen === 'paused' ? 'play' : 'paused';
    return;
  }
  if (screen === 'paused') return;
  if (input.take('restart')) { startRun(); return; }
  const direction = input.direction();
  heldIntent = {
    x: direction.x,
    y: direction.y,
    dash: input.held('dash'),
    flap: input.take('flap'),
    hide: input.take('hide'),
  };
}

function frame(now) {
  const elapsed = Math.min(MAX_FRAME, (now - lastFrame) / 1000);
  lastFrame = now;
  handleKeys();
  handleClicks(input.takeClicks());
  if (screen === 'play') {
    accumulator += elapsed;
    let steps = 0;
    while (accumulator >= STEP && steps < 20) {
      const intent = { ...heldIntent, flap: heldIntent.flap, hide: heldIntent.hide };
      heldIntent.flap = false;
      heldIntent.hide = false;
      const events = stepRun(run, intent);
      playEvents(events);
      if (run.outcome === OUTCOME.CAUGHT) { endRun(false); break; }
      if (run.outcome === OUTCOME.ESCAPED) { endRun(true); break; }
      accumulator -= STEP;
      steps += 1;
    }
    if (steps >= 20) accumulator = 0;
  }
  if (smoke) smoke.steps += 1;
  drawFrame(ctx, run, screen, best, muted);
  status.textContent = `Stage ${run.stageIndex + 1} of 5, ${metresToExit(run)} metres to go, score ${run.score}, ${run.lives} feathers.`;
  input.endFrame();
  requestAnimationFrame(frame);
}

function runShot(name) {
  const staged = stageShot(name, run, createRandom(seed));
  run = staged.run;
  screen = staged.screen;
  best = staged.best;
  let painted = 0;
  function paint() {
    drawFrame(ctx, run, screen, best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// A headless self-check (?smoke=1): steps the real game with a wandering pilot for 90 s and
// reports window.__smoke = { steps, errors, outcome } for the test harness.
if (params.get('smoke') === '1') {
  smoke = { steps: 0, errors: [] };
  window.addEventListener('error', (event) => smoke.errors.push(String(event.message)));
  setInterval(() => {
    const angle = smoke.steps * 0.11;
    heldIntent = { x: Math.cos(angle) > 0 ? 1 : -1, y: Math.sin(angle) > 0 ? 1 : -1, dash: smoke.steps % 240 < 60, flap: smoke.steps % 300 === 0, hide: false };
    if (run.outcome) {
      window.__smoke = { steps: smoke.steps, errors: smoke.errors, outcome: run.outcome, score: run.score };
      return;
    }
  }, 500);
}

if (shot) runShot(shot);
else requestAnimationFrame(frame);
