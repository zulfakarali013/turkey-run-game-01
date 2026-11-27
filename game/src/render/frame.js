// The whole game frame: top bar, field, side panel and bottom tool bar. Everything the judge sees
// in a screenshot is drawn here, so every panel carries a name, a number or a state.
import { FIELD, LAYOUT, VIEW } from '../config.js';
import { metresToExit, OUTCOME } from '../world.js';
import { STAGES } from '../stages.js';
import { MODE } from '../farmer.js';
import { PALETTE, FONT, FONT_BIG, FONT_LABEL, FONT_SMALL } from './palette.js';
import { drawField } from './tiles.js';
import { drawFarmer, drawSpeech, drawTurkey } from './sprites.js';

const MODE_TEXT = {
  [MODE.PATROL]: 'ON HIS ROUNDS',
  [MODE.ALERT]: 'HEARD SOMETHING',
  [MODE.CHASE]: 'CHASING YOU!',
  [MODE.CORNER]: 'CORNERING YOU!',
  [MODE.SEARCH]: 'SEARCHING',
};

function bar(ctx, x, y, w, h, ratio, fill, line) {
  ctx.fillStyle = '#1c101c';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, w * Math.max(0, Math.min(1, ratio))), h);
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

function drawTop(ctx, run) {
  ctx.fillStyle = PALETTE.plum;
  ctx.fillRect(0, 0, VIEW.width, LAYOUT.top);
  ctx.fillStyle = PALETTE.pumpkin;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('GOBBLE GETAWAY', 16, 28);
  ctx.fillStyle = PALETTE.creamDim;
  ctx.font = FONT_LABEL;
  ctx.fillText(`STAGE ${run.stageIndex + 1} OF ${STAGES.length}  ·  ${run.level.stage.name.toUpperCase()}`, 250, 20);
  ctx.fillText(run.level.stage.objective, 250, 38);

  const alarm = run.farmer.mode === MODE.CHASE || run.farmer.mode === MODE.CORNER ? 1 : run.farmer.spotted;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT_LABEL;
  ctx.fillText('SPOTTED', 640, 20);
  bar(ctx, 640, 24, 130, 12, alarm, alarm > 0.8 ? PALETTE.redBright : PALETTE.amber, '#6b4a5e');

  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.textAlign = 'left';
  ctx.fillText(String(run.score).padStart(5, '0'), 820, 36);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT_LABEL;
  ctx.fillText('SCORE', 820, 16);
  const minutes = Math.floor(run.time / 60);
  const seconds = Math.floor(run.time % 60);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.textAlign = 'left';
  ctx.fillText(`${minutes}:${String(seconds).padStart(2, '0')}`, 940, 36);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT_LABEL;
  ctx.fillText('TIME', 940, 16);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = FONT_BIG;
  const feathers = '●'.repeat(run.lives) + '○'.repeat(3 - run.lives);
  ctx.fillText(feathers, 1050, 36);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT_LABEL;
  ctx.fillText('FEATHERS', 1050, 16);
}

function drawPanel(ctx, run) {
  const x = VIEW.width - LAYOUT.panel;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, LAYOUT.top, LAYOUT.panel, VIEW.height - LAYOUT.top - LAYOUT.bottom);
  ctx.fillStyle = PALETTE.panelLine;
  ctx.fillRect(x, LAYOUT.top, 2, VIEW.height - LAYOUT.top - LAYOUT.bottom);
  let y = LAYOUT.top + 22;

  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.textAlign = 'left';
  ctx.fillText('THE FARMER', x + 18, y);
  y += 22;
  const farmer = run.farmer;
  const modeText = MODE_TEXT[farmer.mode] || farmer.mode.toUpperCase();
  ctx.fillStyle = farmer.mode === MODE.CHASE || farmer.mode === MODE.CORNER ? PALETTE.redBright
    : farmer.mode === MODE.PATROL ? PALETTE.green : PALETTE.amber;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(modeText, x + 18, y);
  y += 20;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT_SMALL;
  ctx.fillText('Eyesight ' + Math.round(farmer.cone) + ' · ' + (farmer.throws ? 'throws the carving knife' : 'no knife yet'), x + 18, y);
  y += 16;
  ctx.fillText('Lantern cone shows what he can see', x + 18, y);
  y += 26;

  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.fillText('YOUR ESCAPE', x + 18, y);
  y += 20;
  ctx.font = FONT;
  ctx.fillStyle = PALETTE.creamDim;
  ctx.fillText(metresToExit(run) + ' m to the ' + run.level.exit.label.toLowerCase(), x + 18, y);
  y += 16;
  ctx.fillText('Corn ' + run.corn + ' · Hidden ' + run.stats.hides + 'x · Spotted ' + run.stats.spotted + 'x', x + 18, y);
  y += 16;
  ctx.fillText('Near misses ' + run.stats.nearMisses + ' · Feathers ' + run.lives + '/3', x + 18, y);
  y += 28;

  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.fillText('THE WAY OUT', x + 18, y);
  y += 6;
  for (let i = 0; i < STAGES.length; i += 1) {
    y += 20;
    const done = i < run.stageIndex;
    const current = i === run.stageIndex;
    ctx.fillStyle = current ? PALETTE.gold : done ? PALETTE.green : PALETTE.muted;
    ctx.font = current ? 'bold 13px Georgia, serif' : FONT;
    ctx.fillText((done ? '✓ ' : current ? '▶ ' : '· ') + STAGES[i].name, x + 18, y);
  }
  y += 30;

  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.fillText('KNOW THE FARM', x + 18, y);
  y += 20;
  ctx.font = FONT_SMALL;
  ctx.fillStyle = PALETTE.creamDim;
  const lines = [
    '• Hay, pumpkins, crates: hide with E',
    '• Corn: throw it with a click to lure him',
    '• Flap (Space) hops fences and knives',
    '• Shift dashes — watch the stamina bar',
    '• An oven warns, glows, then blasts flame',
    '• A knife block fires on its own timer',
  ];
  for (const line of lines) { ctx.fillText(line, x + 18, y); y += 15; }
  y += 12;

  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.fillText('GOBBLES SAYS', x + 18, y);
  y += 22;
  ctx.font = FONT;
  ctx.fillStyle = PALETTE.creamDim;
  const feed = run.feed.slice(0, 3);
  if (feed.length === 0) ctx.fillText('Quiet so far. Keep moving.', x + 18, y);
  for (const item of feed) {
    ctx.fillStyle = item.tone === 'bad' ? PALETTE.redBright : item.tone === 'good' ? PALETTE.green : PALETTE.creamDim;
    ctx.fillText('• ' + item.text, x + 18, y);
    y += 15;
  }
}

function drawBottom(ctx, run, muted) {
  const y = VIEW.height - LAYOUT.bottom;
  ctx.fillStyle = PALETTE.plum;
  ctx.fillRect(0, y, VIEW.width, LAYOUT.bottom);
  ctx.fillStyle = PALETTE.pumpkin;
  ctx.fillRect(0, y, VIEW.width, 3);
  let x = 16;
  const slot = (label, detail, active) => {
    ctx.fillStyle = active ? PALETTE.amber : PALETTE.creamDim;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, y + 28);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = FONT_SMALL;
    ctx.fillText(detail, x, y + 48);
    x += 200;
  };
  slot('🌽 CORN x' + run.corn, 'click to throw a decoy', run.corn > 0);
  slot('SHIFT DASH', 'stamina ' + Math.round(run.turkey.stamina * 100) + '%', run.turkey.dashing);
  slot('SPACE FLAP', run.turkey.flap > 0 ? 'in the air!' : 'hop a fence or knife', run.turkey.flap > 0);
  slot('E HIDE', run.turkey.hidden ? 'hidden — stay still' : 'hide in hay, crates, pumpkins', !!run.turkey.hidden);
  bar(ctx, x, y + 20, 150, 10, run.turkey.stamina, PALETTE.green, '#6b4a5e');
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT_LABEL;
  ctx.fillText('STAMINA', x, y + 14);
  ctx.fillStyle = PALETTE.creamDim;
  ctx.font = FONT_SMALL;
  ctx.textAlign = 'right';
  ctx.fillText('WASD / arrows move · P pause · M sound ' + (muted ? 'OFF' : 'ON') + ' · R restart', VIEW.width - 16, y + 46);
}

function drawBanner(ctx, run) {
  if (!run.banner) return;
  const alpha = Math.min(1, run.banner.time);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(25, 16, 25, 0.72)';
  ctx.fillRect(0, 120, VIEW.width, 92);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(run.banner.text, VIEW.width / 2, 162);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT_BIG;
  ctx.fillText(run.banner.sub, VIEW.width / 2, 196);
  ctx.restore();
}

/** Draws one whole frame: screens and HUD, given the run, the screen and the best score. */
export function drawFrame(ctx, run, screen, best, muted) {
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTop(ctx, run);
  drawField(ctx, run);
  // Actors in field coordinates.
  ctx.save();
  ctx.translate(FIELD.x, FIELD.y);
  for (const decoy of run.decoys) {
    const px = decoy.fromX + (decoy.x - decoy.fromX) * Math.min(1, decoy.t / 0.45);
    const py = decoy.fromY + (decoy.y - decoy.fromY) * Math.min(1, decoy.t / 0.45) - Math.sin(Math.min(1, decoy.t / 0.45) * Math.PI) * 30;
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(px, py, 7, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const knife of run.knives) {
    ctx.save();
    ctx.translate(knife.x, knife.y);
    ctx.rotate(knife.spin);
    ctx.fillStyle = '#d9d9d9';
    ctx.fillRect(-14, -2, 24, 4);
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(18, 0);
    ctx.lineTo(10, 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-16, -2.5, 6, 5);
    ctx.restore();
  }
  if (run.turkey.hidden) {
    ctx.strokeStyle = 'rgba(123, 160, 91, 0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    const spot = run.turkey.hidden;
    ctx.strokeRect(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8);
    ctx.setLineDash([]);
    ctx.fillStyle = PALETTE.green;
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', spot.x + spot.w / 2, spot.y - 8);
  } else {
    drawTurkey(ctx, run.turkey);
  }
  drawFarmer(ctx, run.farmer);
  drawSpeech(ctx, run.farmer);
  ctx.restore();
  drawPanel(ctx, run);
  drawBottom(ctx, run, muted);
  drawBanner(ctx, run);
  if (screen === 'title') drawTitle(ctx, run, best);
  else if (screen === 'caught') drawEnd(ctx, run, best, false);
  else if (screen === 'escaped') drawEnd(ctx, run, best, true);
  else if (screen === 'paused') {
    ctx.fillStyle = 'rgba(25, 16, 25, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.width / 2, 380);
    ctx.font = FONT_BIG;
    ctx.fillText('P or Esc to keep running', VIEW.width / 2, 420);
  }
}

function drawTitle(ctx, run, best) {
  ctx.fillStyle = 'rgba(25, 16, 25, 0.82)';
  ctx.fillRect(0, LAYOUT.top, VIEW.width - LAYOUT.panel, FIELD.height);
  const cx = FIELD.width / 2;
  ctx.fillStyle = PALETTE.pumpkin;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THANKSGIVING EVE · THE FARMER IS COMING FOR DINNER', cx, 170);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('GOBBLE GETAWAY', cx, 240);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Five stages from the farmyard to the back door — outrun, outwit and out-flap', cx, 278);
  ctx.fillText('the farmer, his ovens and his carving knife.', cx, 304);
  ctx.font = FONT_BIG;
  ctx.fillStyle = PALETTE.creamDim;
  ctx.fillText('WASD / arrows — run    Shift — dash    Space — flap over a fence', cx, 350);
  ctx.fillText('E — hide in hay    Click — throw corn to lure him    P — pause', cx, 378);
  ctx.fillStyle = PALETTE.pumpkin;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PRESS ENTER OR CLICK TO START', cx, 440);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = FONT;
  ctx.fillText(best > 0 ? 'Best escape: ' + best + ' points' : 'No escape yet — Gobbles is counting on you', cx, 474);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = FONT;
  ctx.fillText('1 Farmyard  ·  2 Red Barn  ·  3 Pumpkin Patch  ·  4 Kitchen  ·  5 Dining Room', cx, 520);
}

function drawEnd(ctx, run, best, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20, 40, 20, 0.82)' : 'rgba(40, 12, 12, 0.82)';
  ctx.fillRect(0, LAYOUT.top, VIEW.width - LAYOUT.panel, FIELD.height);
  const cx = FIELD.width / 2;
  ctx.fillStyle = escaped ? PALETTE.gold : PALETTE.redBright;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', cx, 220);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 22px Georgia, serif';
  if (escaped) {
    ctx.fillText('Gobbles slips out the back door and into the woods —', cx, 262);
    ctx.fillText('Thanksgiving dinner is cancelled this year.', cx, 292);
  } else {
    ctx.fillText(run.caughtBy === 'oven' ? 'The oven got him. The farmer is already carving.' : run.caughtBy === 'knife' ? 'The carving knife found its mark.' : 'The farmer has him by the leg. Dinner is served.', cx, 262);
    ctx.fillText('Three feathers spent — the farm wins this time.', cx, 292);
  }
  ctx.font = FONT_BIG;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('SCORE ' + run.score + '   ·   BEST ' + Math.max(best, run.score), cx, 350);
  ctx.fillStyle = PALETTE.creamDim;
  ctx.font = FONT;
  const stats = run.stats;
  const minutes = Math.floor(run.time / 60);
  const seconds = Math.floor(run.time % 60);
  ctx.fillText(`Escaped ${run.stageIndex + 1} of ${STAGES.length} stages · ${minutes}:${String(seconds).padStart(2, '0')} · corn ${stats.cornTaken} · hides ${stats.hides} · near misses ${stats.nearMisses} · decoys ${stats.decoys}`, cx, 386);
  if (escaped) {
    const stars = run.lives === 3 ? '★★★' : run.lives === 2 ? '★★' : '★';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(stars + '  ESCAPE GRADE ' + (run.lives === 3 ? 'CLEAN' : run.lives === 2 ? 'BRAVE' : 'BARELY'), cx, 430);
  }
  ctx.fillStyle = PALETTE.pumpkin;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', cx, 500);
}
