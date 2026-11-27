// The play field: ground, walls, fences, cover, ovens, knife blocks, corn, the exit and the
// floor labels, drawn in field coordinates.
import { FIELD, LAYOUT } from '../config.js';
import { PALETTE } from './palette.js';
import { flameBox, ovenPhase } from '../level.js';

const GROUND = {
  yard: ['#7a5a34', '#6b4e2e', '#c9a04a'],
  barn: ['#6e3a2a', '#5d3123', '#e8c86a'],
  patch: ['#5c5a24', '#4d4a1e', '#e07b2a'],
  kitchen: ['#b09a78', '#9a8668', '#b83a2e'],
  dining: ['#7d4a3a', '#6b3e30', '#f4b942'],
};

function ground(ctx, level) {
  const colors = GROUND[level.stage.ground] || GROUND.yard;
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = colors[1];
  const rows = Math.floor(FIELD.height / 44);
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= Math.floor(FIELD.width / 44); c += 1) {
      if ((r + c) % 2 === 0) ctx.fillRect(c * 44, r * 44, 44, 44);
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 40; i += 1) {
    const x = ((i * 173) % FIELD.width);
    const y = ((i * 251) % FIELD.height);
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + (i % 3), 2 + (i % 2), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function boxFill(ctx, box, fill, line) {
  ctx.fillStyle = fill;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  if (line) {
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.strokeRect(box.x, box.y, box.w, box.h);
  }
}

function drawOven(ctx, oven, time) {
  const { phase, amount } = ovenPhase(oven, time);
  boxFill(ctx, oven, '#3a3a3a', '#1c1c1c');
  ctx.fillStyle = '#191919';
  ctx.fillRect(oven.x + 6, oven.y + 4, oven.w - 12, oven.h - 8);
  if (phase === 'burn') {
    const flame = flameBox(oven);
    const flicker = 0.55 + Math.sin(time * 22) * 0.25 + Math.sin(time * 41) * 0.15;
    ctx.fillStyle = `rgba(224, 122, 42, ${0.55 * flicker})`;
    ctx.fillRect(flame.x, flame.y, flame.w, flame.h);
    ctx.fillStyle = `rgba(255, 215, 122, ${0.8 * flicker})`;
    ctx.fillRect(flame.x + 6, flame.y, flame.w - 12, flame.h * 0.55);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(oven.x + 6, oven.y + 4, oven.w - 12, oven.h - 8);
  } else if (phase === 'warn') {
    ctx.fillStyle = `rgba(224, 83, 61, ${0.35 + amount * 0.45})`;
    ctx.fillRect(oven.x + 6, oven.y + 4, oven.w - 12, oven.h - 8);
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 10px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(oven.label || 'OVEN', oven.x + oven.w / 2, oven.y - 5);
}

function drawCover(ctx, spot) {
  const kind = spot.kind;
  ctx.save();
  if (kind === 'hay') {
    ctx.fillStyle = '#c9a04a';
    ctx.beginPath();
    ctx.ellipse(spot.x + spot.w / 2, spot.y + spot.h / 2, spot.w / 2, spot.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6d2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(spot.x + spot.w / 2, spot.y + spot.h / 2, spot.w / 2 - 4, spot.h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'pumpkins') {
    ctx.fillStyle = PALETTE.pumpkin;
    for (let i = 0; i < 3; i += 1) {
      const px = spot.x + 14 + i * 20;
      const py = spot.y + 14 + (i % 2) * 22;
      ctx.beginPath();
      ctx.ellipse(px, py, 13, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.green;
      ctx.fillRect(px - 1, py - 14, 3, 6);
      ctx.fillStyle = PALETTE.pumpkin;
    }
  } else if (kind === 'scarecrow') {
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(spot.x + 30, spot.y + 6);
    ctx.lineTo(spot.x + 30, spot.y + 56);
    ctx.moveTo(spot.x + 10, spot.y + 18);
    ctx.lineTo(spot.x + 50, spot.y + 18);
    ctx.stroke();
    ctx.fillStyle = PALETTE.straw;
    ctx.beginPath();
    ctx.ellipse(spot.x + 30, spot.y + 12, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'table') {
    ctx.fillStyle = '#7a4a2f';
    ctx.fillRect(spot.x, spot.y, spot.w, 12);
    ctx.fillStyle = '#e8e0c8';
    ctx.fillRect(spot.x, spot.y + 12, spot.w, spot.h - 12);
    ctx.fillStyle = '#c9a04a';
    ctx.fillRect(spot.x + 10, spot.y + 18, 20, 12);
    ctx.fillRect(spot.x + 56, spot.y + 18, 20, 12);
  } else if (kind === 'crate') {
    ctx.fillStyle = '#8a6d2a';
    ctx.fillRect(spot.x, spot.y, spot.w, spot.h);
    ctx.strokeStyle = '#5d4a1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4);
    ctx.beginPath();
    ctx.moveTo(spot.x, spot.y);
    ctx.lineTo(spot.x + spot.w, spot.y + spot.h);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#c9a04a';
    ctx.fillRect(spot.x, spot.y, spot.w, spot.h);
    ctx.strokeStyle = '#8a6d2a';
    ctx.lineWidth = 2;
    ctx.strokeRect(spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4);
  }
  ctx.restore();
  if (spot.label) {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 10px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, spot.x + spot.w / 2, spot.y + spot.h + 12);
  }
}

/** Draws the whole field (the area left of the side panel) for `run`. */
export function drawField(ctx, run) {
  const level = run.level;
  ctx.save();
  ctx.translate(FIELD.x, FIELD.y);
  ground(ctx, level);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const wall of level.walls) ctx.fillRect(wall.x + 2, wall.y + 3, wall.w, wall.h);
  for (const wall of level.walls) boxFill(ctx, wall, '#4d3a2a', '#2e2118');
  for (const fence of level.fences) {
    ctx.fillStyle = '#8a6d2a';
    ctx.fillRect(fence.x, fence.y, fence.w, fence.h);
    ctx.fillStyle = '#c9a04a';
    if (fence.w > fence.h) for (let x = fence.x; x < fence.x + fence.w; x += 18) ctx.fillRect(x, fence.y - 3, 3, fence.h + 6);
    else for (let y = fence.y; y < fence.y + fence.h; y += 18) ctx.fillRect(fence.x - 3, y, fence.w + 6, 3);
  }
  for (const spot of level.cover) drawCover(ctx, spot);
  for (const [x, y, label] of level.stage.labels) {
    ctx.fillStyle = 'rgba(247, 232, 200, 0.75)';
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y);
  }
  for (const oven of level.ovens) drawOven(ctx, oven, run.stageTime);
  for (const block of level.knifeBlocks) {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(block.x - 8, block.y - 8, 16, 16);
    ctx.fillStyle = '#c9a04a';
    ctx.fillRect(block.x - 6, block.y - 6, 12, 12);
    ctx.fillStyle = '#e8e0c8';
    ctx.font = 'bold 9px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(block.label || 'KNIVES', block.x, block.y - 12);
  }
  for (const corn of level.corn) {
    if (corn.taken) continue;
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(corn.x, corn.y, 7, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0a92e';
    ctx.fillRect(corn.x - 1, corn.y - 12, 2, 5);
  }
  const exit = level.exit;
  const glow = 0.5 + Math.sin(run.time * 3) * 0.2;
  ctx.fillStyle = `rgba(123, 160, 91, ${glow})`;
  ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
  ctx.strokeStyle = PALETTE.green;
  ctx.lineWidth = 3;
  ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);
  ctx.save();
  ctx.translate(exit.x + exit.w / 2, exit.y + exit.h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = PALETTE.white;
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(exit.label, 0, 4);
  ctx.restore();
  ctx.restore();
}
