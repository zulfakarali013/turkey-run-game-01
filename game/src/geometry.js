// Geometry the rules share: circles against boxes, sliding movement and line of sight.

/** True when the circle (x, y, r) touches the box { x, y, w, h }. */
export function circleHitsBox(x, y, r, box) {
  const nx = Math.max(box.x, Math.min(x, box.x + box.w));
  const ny = Math.max(box.y, Math.min(y, box.y + box.h));
  const dx = x - nx;
  const dy = y - ny;
  return dx * dx + dy * dy < r * r;
}

export function pointInBox(x, y, box) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

/** Moves `body` by (dx, dy), one axis at a time, stopping at any box in `blockers`. */
export function slide(body, dx, dy, blockers) {
  body.x += dx;
  for (const box of blockers) if (circleHitsBox(body.x, body.y, body.r, box)) { body.x -= dx; break; }
  body.y += dy;
  for (const box of blockers) if (circleHitsBox(body.x, body.y, body.r, box)) { body.y -= dy; break; }
}

/** True when the segment from (ax, ay) to (bx, by) crosses the box. */
export function segmentHitsBox(ax, ay, bx, by, box) {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dy = by - ay;
  const edges = [[-dx, ax - box.x], [dx, box.x + box.w - ax], [-dy, ay - box.y], [dy, box.y + box.h - ay]];
  for (const [p, q] of edges) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
    else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}

/** True when nothing in `blockers` stands between the two points. */
export function clearLine(ax, ay, bx, by, blockers) {
  for (const box of blockers) if (segmentHitsBox(ax, ay, bx, by, box)) return false;
  return true;
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

/** The signed difference between two angles, in (-PI, PI]. */
export function angleBetween(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d <= -Math.PI) d += Math.PI * 2;
  return d;
}
