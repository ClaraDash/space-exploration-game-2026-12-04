// Seeded RNG (mulberry32) so starfields and dust are deterministic:
// the same seed always paints the same sky, which keeps screenshots stable.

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

// Build a fixed starfield: {x, y, r, tw} entries inside the map area.
export function makeStars(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * w,
      y: rnd() * h,
      r: 0.5 + rnd() * 1.6,
      tw: rnd() * Math.PI * 2,
      warm: rnd() > 0.82,
    });
  }
  return stars;
}
