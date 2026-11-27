// The farmer: walks his rounds, sees down a lantern-cone, fills a spotted meter, chases, throws
// the carving knife, searches the cover where the turkey vanished and closes in at walls.
import { FARMER } from './config.js';
import { angleBetween, clearLine, distance, slide } from './geometry.js';

export const MODE = { PATROL: 'patrol', ALERT: 'alert', CHASE: 'chase', SEARCH: 'search', CORNER: 'corner' };

export function createFarmer(stage) {
  const [x, y] = stage.farmer.start;
  return {
    x, y, r: FARMER.radius,
    facing: Math.PI,
    mode: MODE.PATROL,
    waypoint: 1,
    target: null,
    spotted: 0,
    lostFor: 0,
    throwCooldown: 1.2,
    searchSpots: [],
    searchPause: 0,
    stride: 0,
    say: null,
    speedScale: stage.farmer.speed,
    cone: stage.farmer.cone,
    throws: stage.farmer.throws,
    quipIndex: 0,
  };
}

function speak(farmer, text) {
  farmer.say = { text, time: 2.2 };
}

/** True when the farmer can see the turkey now. */
export function canSee(farmer, turkey, level) {
  const d = distance(farmer.x, farmer.y, turkey.x, turkey.y);
  if (d > farmer.cone) return false;
  if (turkey.hidden && !(farmer.mode === MODE.SEARCH && d < 34)) return false;
  const angle = Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x);
  if (Math.abs(angleBetween(farmer.facing, angle)) > FARMER.coneHalfAngle && d > 40) return false;
  return clearLine(farmer.x, farmer.y, turkey.x, turkey.y, level.sightBlockers);
}

/** Steps toward (tx, ty), sliding round boxes; tries side-steps when blocked head-on. */
function walkToward(farmer, tx, ty, speed, level, dt) {
  const d = distance(farmer.x, farmer.y, tx, ty);
  if (d < 2) return true;
  const base = Math.atan2(ty - farmer.y, tx - farmer.x);
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
    const angle = base + turn;
    const sx = farmer.x;
    const sy = farmer.y;
    slide(farmer, Math.cos(angle) * speed * dt, Math.sin(angle) * speed * dt, level.solid);
    if (distance(sx, sy, farmer.x, farmer.y) > speed * dt * 0.5) {
      farmer.facing += angleBetween(farmer.facing, angle) * Math.min(1, dt * 7);
      farmer.stride += dt * speed * 0.07;
      return false;
    }
  }
  return false;
}

function nearWall(turkey, level) {
  const box = level.walls;
  return box.some((wall) => {
    const nx = Math.max(wall.x, Math.min(turkey.x, wall.x + wall.w));
    const ny = Math.max(wall.y, Math.min(turkey.y, wall.y + wall.h));
    return distance(turkey.x, turkey.y, nx, ny) < FARMER.cornerRange * 0.5;
  });
}

/** Sends the farmer to look at a noise (a thrown corn decoy) unless he is already chasing. */
export function hearNoise(farmer, x, y) {
  if (farmer.mode === MODE.CHASE || farmer.mode === MODE.CORNER) return false;
  farmer.mode = MODE.ALERT;
  farmer.target = { x, y };
  speak(farmer, 'What was that?');
  return true;
}

/**
 * Advances the farmer by `dt`. Returns events: 'spotted', 'lost', 'throw' (with knife data in
 * `farmer.thrown`), 'caught' and 'corner'.
 */
export function stepFarmer(farmer, turkey, level, dt, random) {
  const events = [];
  farmer.throwCooldown = Math.max(0, farmer.throwCooldown - dt);
  if (farmer.say) { farmer.say.time -= dt; if (farmer.say.time <= 0) farmer.say = null; }
  const sees = canSee(farmer, turkey, level);
  const d = distance(farmer.x, farmer.y, turkey.x, turkey.y);
  const hunting = farmer.mode === MODE.CHASE || farmer.mode === MODE.CORNER;

  if (sees) {
    const nearness = 1 - d / farmer.cone;
    farmer.spotted = Math.min(1, farmer.spotted + (dt / FARMER.spotTime) * (0.35 + nearness));
    farmer.lostFor = 0;
    if (!hunting && farmer.spotted >= 1) {
      farmer.mode = MODE.CHASE;
      events.push('spotted');
      speak(farmer, level.stage.quips[farmer.quipIndex++ % level.stage.quips.length]);
    }
  } else if (!hunting) {
    farmer.spotted = Math.max(0, farmer.spotted - dt * 0.4);
  }

  if (hunting) {
    if (sees) farmer.target = { x: turkey.x, y: turkey.y };
    else farmer.lostFor += dt;
    if (farmer.lostFor > FARMER.forgetTime) {
      farmer.mode = MODE.SEARCH;
      farmer.spotted = 0.5;
      farmer.searchSpots = level.cover
        .map((spot) => ({ x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 }))
        .sort((a, b) => distance(a.x, a.y, farmer.target.x, farmer.target.y) - distance(b.x, b.y, farmer.target.x, farmer.target.y))
        .slice(0, 2);
      farmer.searchSpots.unshift(farmer.target);
      events.push('lost');
      speak(farmer, 'Where are you hiding?');
    } else {
      const cornering = sees && d < FARMER.cornerRange && nearWall(turkey, level);
      if (cornering && farmer.mode !== MODE.CORNER) events.push('corner');
      farmer.mode = cornering ? MODE.CORNER : MODE.CHASE;
      const speed = (cornering ? FARMER.corner : FARMER.chase) * farmer.speedScale;
      walkToward(farmer, farmer.target.x, farmer.target.y, speed, level, dt);
      if (farmer.throws && sees && d < FARMER.throwRange && d > 70 && farmer.throwCooldown === 0) {
        farmer.throwCooldown = FARMER.throwCooldown * (0.8 + random() * 0.4);
        const lead = 0.25;
        const aimX = turkey.x + (turkey.moving ? Math.cos(turkey.facing) * 150 * lead : 0);
        const aimY = turkey.y + (turkey.moving ? Math.sin(turkey.facing) * 150 * lead : 0);
        farmer.thrown = { x: farmer.x, y: farmer.y, angle: Math.atan2(aimY - farmer.y, aimX - farmer.x) };
        events.push('throw');
      }
    }
  } else if (farmer.mode === MODE.ALERT || farmer.mode === MODE.SEARCH) {
    if (farmer.searchPause > 0) {
      farmer.searchPause -= dt;
      farmer.facing += dt * 2.4;
    } else {
      const goal = farmer.mode === MODE.ALERT ? farmer.target : farmer.searchSpots[0];
      if (!goal || walkToward(farmer, goal.x, goal.y, FARMER.search * farmer.speedScale, level, dt) || distance(farmer.x, farmer.y, goal.x, goal.y) < 30) {
        farmer.searchPause = 1.1;
        if (farmer.mode === MODE.SEARCH) farmer.searchSpots.shift();
        if (farmer.mode === MODE.ALERT || farmer.searchSpots.length === 0) {
          farmer.mode = farmer.mode === MODE.ALERT ? MODE.SEARCH : MODE.PATROL;
          if (farmer.mode === MODE.SEARCH) {
            const near = farmer.target;
            farmer.searchSpots = level.cover
              .map((spot) => ({ x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 }))
              .sort((a, b) => distance(a.x, a.y, near.x, near.y) - distance(b.x, b.y, near.x, near.y))
              .slice(0, 1);
          }
          if (farmer.mode === MODE.PATROL) speak(farmer, 'Hmph. Must be the wind.');
        }
      }
    }
  } else {
    const [wx, wy] = level.stage.farmer.patrol[farmer.waypoint];
    if (walkToward(farmer, wx, wy, FARMER.patrol * farmer.speedScale, level, dt) || distance(farmer.x, farmer.y, wx, wy) < 8) {
      farmer.waypoint = (farmer.waypoint + 1) % level.stage.farmer.patrol.length;
    }
  }

  if (d < FARMER.grab && turkey.hurt === 0 && !turkey.hidden && turkey.flap === 0) events.push('caught');
  return events;
}
