/** Side length in pixels; must be a power of two. */
export const SKIN_TEXTURE_SIZE = 512;

/** Small deterministic random generator, so that every start looks the same. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise that repeats after `columns` by `rows` cells. */
function tileableNoise(columns: number, rows: number, seed: number): (u: number, v: number) => number {
  const next = random(seed);
  const grid = Float32Array.from({ length: columns * rows }, next);
  return (u, v) => {
    const x = (((u % 1) + 1) % 1) * columns;
    const y = (((v % 1) + 1) % 1) * rows;
    const [x0, y0] = [Math.floor(x) % columns, Math.floor(y) % rows];
    const [x1, y1] = [(x0 + 1) % columns, (y0 + 1) % rows];
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = grid[y0 * columns + x0] * (1 - sx) + grid[y0 * columns + x1] * sx;
    const bottom = grid[y1 * columns + x0] * (1 - sx) + grid[y1 * columns + x1] * sx;
    return top * (1 - sy) + bottom * sy;
  };
}

/** Distance to the nearest border between random cells; borders look like cracks. */
function tileableCracks(cells: number, seed: number): (u: number, v: number) => number {
  const next = random(seed);
  const points = Float32Array.from({ length: cells * cells * 2 }, next);
  return (u, v) => {
    const x = u * cells;
    const y = v * cells;
    let first = 9;
    let second = 9;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = Math.floor(x) + i;
        const cy = Math.floor(y) + j;
        const at = ((((cy % cells) + cells) % cells) * cells + (((cx % cells) + cells) % cells)) * 2;
        const d = Math.hypot(cx + points[at] - x, cy + points[at + 1] - y);
        if (d < first) [first, second] = [d, first];
        else if (d < second) second = d;
      }
    }
    return second - first;
  };
}

/** Overlapping scales in staggered rows, thick at their lower rim. */
function scaleHeight(u: number, v: number): number {
  const rows = 28;
  let best = 0;
  const y = v * rows;
  for (let r = Math.floor(y); r <= Math.floor(y) + 1; r++) {
    const x = u * 20 + (((r % 2) + 2) % 2) * 0.5;
    const dx = x - Math.floor(x) - 0.5;
    const dy = y - r;
    // Every row hangs over the one below it.
    const inside = 1 - Math.hypot(dx * 1.9, dy * 0.92);
    if (inside > 0) best = Math.max(best, 0.35 + 0.65 * dy * Math.min(1, inside * 5));
  }
  return Math.min(1, Math.max(0, best));
}

/** RGBA pixels: R wrinkled skin height, G fur strand height, B soft noise, A scales. */
export function skinTexturePixels(size = SKIN_TEXTURE_SIZE): Uint8Array<ArrayBuffer> {
  const cracks = tileableCracks(22, 1);
  const wobble = tileableNoise(8, 8, 2);
  const strands = tileableNoise(128, 8, 3);
  const fineStrands = tileableNoise(256, 16, 4);
  const soft = tileableNoise(6, 6, 5);
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const shift = (wobble(u, v) - 0.5) * 0.05;
      const crack = Math.min(1, cracks((u + shift + 1) % 1, (v - shift + 1) % 1) * 3.2);
      const lean = (soft(u, v) - 0.5) * 0.06;
      const strand = 0.6 * strands(u + lean, v) + 0.4 * fineStrands(u + lean, v);
      const at = (y * size + x) * 4;
      pixels[at] = 255 * (0.8 * Math.sqrt(crack) + 0.2 * wobble(u * 4, v * 4));
      pixels[at + 1] = 255 * strand;
      pixels[at + 2] = 255 * soft(u, v);
      pixels[at + 3] = 255 * scaleHeight(u, v);
    }
  }
  return pixels;
}
