// The two actors, drawn from canvas shapes: the brown turkey with its fan of tail feathers and
// red wattle, and the farmer in blue overalls and a straw hat with a lantern.
import { PALETTE } from './palette.js';
import { MODE } from '../farmer.js';

/** The turkey at (x, y), facing `angle`, mid-stride `stride`, flapping while `flap > 0`. */
export function drawTurkey(ctx, turkey) {
  const x = turkey.x;
  const y = turkey.y - (turkey.flap > 0 ? 9 : 0);
  const bob = Math.sin(turkey.stride) * 1.5;
  const flip = Math.cos(turkey.facing) < 0;
  const blink = turkey.hurt > 0 && Math.floor(turkey.hurt * 8) % 2 === 0;

  ctx.save();
  ctx.translate(x, y);
  if (blink) ctx.globalAlpha = 0.45;
  // Tail fan, pointing behind the turkey (left when facing right, right when facing left).
  const behind = flip ? 0 : Math.PI;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(behind + i * 0.4);
    ctx.fillStyle = ['#8a4b2a', '#a05c33', '#b06a38', '#a05c33', '#8a4b2a'][i + 2];
    ctx.beginPath();
    ctx.ellipse(16, 0, 5.5, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c86a';
    ctx.beginPath();
    ctx.ellipse(16, -9, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Wings and body.
  const wingUp = turkey.flap > 0 ? -0.9 : Math.sin(turkey.stride) * 0.15;
  ctx.fillStyle = '#7a3f22';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob, 11, 9, wingUp, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a05c33';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob, 9.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak and wattle.
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath();
  ctx.arc(8 * (flip ? -1 : 1), -9 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07b2a';
  ctx.beginPath();
  ctx.moveTo(8 * (flip ? -1 : 1) + (flip ? -6 : 6), -10 + bob);
  ctx.lineTo(8 * (flip ? -1 : 1) + (flip ? -12 : 12), -7 + bob);
  ctx.lineTo(8 * (flip ? -1 : 1) + (flip ? -6 : 6), -6 + bob);
  ctx.fill();
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath();
  ctx.arc(8 * (flip ? -1 : 1) + (flip ? -2 : 2), -3 + bob, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#231326';
  ctx.beginPath();
  ctx.arc(8 * (flip ? -1 : 1) + (flip ? -2 : 2), -11 + bob, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The farmer at (x, y), facing `facing`, with his lantern and his state colour. */
export function drawFarmer(ctx, farmer) {
  const x = farmer.x;
  const y = farmer.y;
  const bob = Math.sin(farmer.stride) * 1.5;
  const stateColor = farmer.mode === MODE.CHASE || farmer.mode === MODE.CORNER ? PALETTE.redBright
    : farmer.mode === MODE.SEARCH || farmer.mode === MODE.ALERT ? PALETTE.amber : PALETTE.green;

  // Lantern cone.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(farmer.facing);
  const gradient = ctx.createRadialGradient(0, 0, 8, 0, 0, farmer.cone);
  gradient.addColorStop(0, 'rgba(244, 185, 66, 0.30)');
  gradient.addColorStop(1, 'rgba(244, 185, 66, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, farmer.cone, -0.62, 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, farmer.cone, -0.62, 0.62);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  // Body: overalls and shirt.
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.roundRect(-9, -2 + bob, 18, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.roundRect(-9, -2 + bob, 18, 7, 4);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -9 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.straw;
  ctx.beginPath();
  ctx.ellipse(0, -13 + bob, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a04a';
  ctx.beginPath();
  ctx.ellipse(0, -15 + bob, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lantern in hand.
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(9, -1 + bob, 5, 7);
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(11.5, 2 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // State ring.
  ctx.strokeStyle = stateColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The farmer speech bubble, or nothing when he has nothing to say. */
export function drawSpeech(ctx, farmer) {
  if (!farmer.say) return;
  const text = farmer.say.text;
  ctx.font = 'bold 12px Verdana, sans-serif';
  const width = ctx.measureText(text).width + 18;
  const x = Math.max(4, Math.min(farmer.x - width / 2, 1280 - width - 4));
  const y = farmer.y - 56;
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 22, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(farmer.x - 5, y + 21);
  ctx.lineTo(farmer.x + 5, y + 21);
  ctx.lineTo(farmer.x, y + 29);
  ctx.fill();
  ctx.fillStyle = PALETTE.plum;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 9, y + 15);
}
