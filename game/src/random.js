// random.js — a tiny seeded RNG (mulberry32) so decoration is deterministic per ?seed=.
// Nothing here touches the network; the seed only places stars, rain and waves.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededScatter(seed, count, x0, y0, x1, y1) {
  const rnd = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0), r: 0.6 + rnd() * 1.8, a: 0.3 + rnd() * 0.7 });
  }
  return points;
}
