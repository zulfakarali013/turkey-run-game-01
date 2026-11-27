// A small seeded random source (mulberry32), so a seed always replays the same farm.

/** Returns a function giving numbers in [0, 1) from `seed`. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number between `low` and `high` from `random`. */
export function between(random, low, high) {
  return low + (high - low) * random();
}
