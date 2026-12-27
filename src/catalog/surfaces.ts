import type { SurfaceId } from './types';

/** Structure of a surface; it decides about relief and shine. */
export type SurfaceKind = 'skin' | 'soft' | 'folds' | 'fur' | 'wet' | 'moist' | 'scales' | 'feathers' | 'smooth';
export type PatternKind = 'stripes' | 'spots' | 'net' | 'patches' | 'bars' | 'rosettes';
/** The four channels of the vertex attribute `patternMix`. */
export const PATTERN_KINDS: readonly PatternKind[] = ['stripes', 'spots', 'net', 'patches'];

/**
 * Channel and sign under which a pattern travels to the shader. The four channels are taken, so `bars` rides on the
 * channel of the spots with a negative share and `rosettes` on that of the net. Where both patterns of a channel meet
 * on one animal they cancel each other at the seam.
 */
export function patternChannel(kind: PatternKind): { channel: number; sign: 1 | -1 } {
  if (kind === 'bars') return { channel: 1, sign: -1 };
  if (kind === 'rosettes') return { channel: 2, sign: -1 };
  return { channel: PATTERN_KINDS.indexOf(kind), sign: 1 };
}

export interface SurfaceDef {
  kind: SurfaceKind;
  color: number;
  /** Lighter colour of the underside. */
  under?: number;
  pattern?: { kind: PatternKind; color: number };
  /** Width in metres over which the surface blends into its neighbours. */
  fade: number;
  /** How far the normal turns between upper side and underside, 0 to 1; a small value draws a line instead of a gradient. */
  edge?: number;
}

const registry = new Map<SurfaceId, SurfaceDef>();

/** Registers a surface once and returns its key. */
export function surface(id: SurfaceId, def: Omit<SurfaceDef, 'fade'> & { fade?: number }): SurfaceId {
  registry.set(id, { fade: def.kind === 'wet' || def.kind === 'smooth' ? 0.05 : 0.35, ...def });
  return id;
}

export function surfaceOf(id: SurfaceId): SurfaceDef {
  const found = registry.get(id);
  if (!found) throw new Error(`Unknown surface: ${id}`);
  return found;
}

/** Colours the inside of every mouth. */
export const MOUTH_INSIDE = surface('mouthInside', { kind: 'wet', color: 0x5e2329 });

/**
 * Share of the pattern colour at a point of the rest pose, 0 to 1.
 * The shader in render/pattern.ts repeats this line by line.
 */
export function patternAt(kind: PatternKind, x: number, y: number, z: number): number {
  const wave = Math.sin(y * 3.1 + z * 1.7) + Math.sin(z * 2.9 - x * 2.3 + y * 1.3);
  switch (kind) {
    case 'stripes': {
      // Around the torso, but across the legs. Both sets of stripes are mixed, not their places: a place that slides
      // from depth to height within a few centimetres would draw fine rings on every belly at that height.
      const leg = step(1.35, 0.95, y);
      // Every stripe swells and thins out along its way, as on a tiger; it never breaks, as on a zebra.
      const lean = 0.2 + 0.45 * Math.sin(y * 4.7 + x * 3.1 + z * 3.7);
      const around = step(lean - 0.3, lean + 0.05, Math.sin(z * 24 + 1.5 * wave));
      const across = step(lean - 0.3, lean + 0.05, Math.sin(y * 24 + 1.5 * wave));
      return around + (across - around) * leg;
    }
    case 'spots':
      return step(0.3, 0.42, Math.sin(x * 15 + wave) * Math.sin(y * 15 - wave * 1.3) * Math.sin(z * 15 + wave * 0.9) + 0.1 * wave);
    case 'net': {
      const a = Math.abs(Math.sin(y * 7.5 + 1.1 * wave));
      const b = Math.abs(Math.sin(z * 7 - 0.9 * wave + y * 2));
      return step(0.26, 0.14, Math.min(a, b));
    }
    case 'bars':
      // Narrow stripes of a face that hangs down at an angle: they cross the line of the nose and lean over the cheek.
      return step(-0.05, 0.3, Math.sin((z * 0.82 - y * 0.57) * 58 + Math.abs(x) * 9 + 0.6 * wave));
    case 'rosettes': {
      // Rings instead of dots: only the rim of every blob is dark, and a second wave breaks some rings into two or three pieces.
      // Where the skin only grazes a blob, the ring closes to a small full spot, as on the flanks of a leopard.
      const blob = Math.abs(Math.sin(x * ROSETTE + wave) * Math.sin(y * ROSETTE - wave * 1.3) * Math.sin(z * ROSETTE + wave * 0.9));
      return (step(0.2, 0.3, blob) - step(0.5, 0.6, blob)) * step(-0.9, -0.6, Math.sin(x * 23 + y * 19 - z * 21));
    }
    case 'patches':
      return step(0.05, 0.2, Math.sin(z * 3.9 + 1.3) * Math.sin(y * 4.6 + x * 2.1 + 0.4) + 0.32 * Math.sin(x * 6.1 + z * 5.3));
  }
}

/** Waves per metre of the rosettes; the shader repeats the number. */
const ROSETTE = 13;

function step(a: number, b: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
