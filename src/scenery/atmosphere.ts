import { linear, luminance, mix, scale, type Rgb } from './colors';
import { isIndoors, showsSky, type Backdrop, type Scenery, type Time } from './scenery';

/** Light and air for one choice; all colours are linear. */
export interface Atmosphere {
  /** Sky at the horizon, 5, 14 and 45 degrees above it. */
  sky: readonly [Rgb, Rgb, Rgb, Rgb];
  /** Below the horizon, seen where no ground is. */
  below: Rgb;
  fog: readonly [near: number, far: number];
  /** Multiplies the landscape, but not the animal, which stays well lit. */
  tint: Rgb;
  /** Brightness of windows and lamps, 0 to 1. */
  glow: number;
  /** Share of white on everything that faces up. */
  snow: number;
  fill: { sky: Rgb; ground: Rgb; intensity: number };
  sun: { color: Rgb; intensity: number; from: readonly [number, number, number] };
}

interface TimeLook {
  sky: readonly [number, number, number, number];
  tint: number;
  fill: readonly [sky: number, ground: number, intensity: number];
  sun: readonly [color: number, intensity: number];
  from: readonly [number, number, number];
  glow: number;
}

const LOOKS: Record<Time, TimeLook> = {
  day: { sky: [0xe2f0f6, 0xbfe0f1, 0x8fc6ea, 0x5ea6dc], tint: 0xffffff, fill: [0xe6f1ff, 0x8b8a63, 1.7], sun: [0xfff1da, 2.3], from: [5, 9, 6], glow: 0 },
  dawn: { sky: [0xffe6c4, 0xf8cfc6, 0xbfc9e6, 0x86a9d8], tint: 0xe6d6dc, fill: [0xf3e3ee, 0x8a7a6a, 1.6], sun: [0xffdcb4, 2.2], from: [7, 6, 4], glow: 0.35 },
  dusk: { sky: [0xffb26b, 0xee8a76, 0x9a6aa0, 0x47508c], tint: 0xecc2b0, fill: [0xe9cfe0, 0x7a5a50, 1.45], sun: [0xffbd84, 2.4], from: [7, 5.5, 5], glow: 0.75 },
  night: { sky: [0x40548a, 0x2b3a6b, 0x1a2550, 0x0c1433], tint: 0x6474a4, fill: [0xb4c6f2, 0x3a4260, 1.25], sun: [0xcfdcff, 1.7], from: [5, 9, 6], glow: 1 },
};

const SEA: Record<Time, readonly [number, number, number, number]> = {
  day: [0x3f9fb8, 0x4fb2c6, 0x74cfd8, 0xc4f3ee],
  dawn: [0x4a8ea6, 0x5a9fb2, 0x8fc0c4, 0xf0dccb],
  dusk: [0x3f6f8e, 0x4f7a98, 0x8f8fa6, 0xf0b890],
  night: [0x17325a, 0x1d3d69, 0x2c5480, 0x5f8fbc],
};

/** Seen below the horizon where the floor of a landscape ends. */
const BELOW: Partial<Record<Backdrop, number>> = { water: 0x1d5f7c, underwater: 0x2f7f98 };

export function atmosphereOf(scenery: Scenery, high = false): Atmosphere {
  const look = LOOKS[scenery.time];
  const { backdrop } = scenery;
  const boost = high ? 1.12 : 1;
  const base = {
    tint: linear(look.tint), glow: look.glow, snow: 0,
    fill: { sky: linear(look.fill[0]), ground: linear(look.fill[1]), intensity: look.fill[2] * (high ? 0.88 : 1) },
    sun: { color: linear(look.sun[0]), intensity: look.sun[1] * boost * (high ? 1.12 : 1), from: look.from },
  };
  if (backdrop === 'plain') {
    const wall = linear(parseInt(scenery.color.slice(1), 16));
    return { ...base, sky: [wall, wall, wall, wall], below: wall, fog: [500, 501] };
  }
  if (backdrop === 'underwater') {
    const [a, b, c, d] = SEA[scenery.time].map(linear);
    return {
      ...base, sky: [a, b, c, d], below: scale(a, 0.8), fog: [9, 34], glow: Math.max(0.25, look.glow),
      tint: mix(base.tint, linear(0x8fd6e0), 0.45),
      fill: { ...base.fill, sky: mix(base.fill.sky, linear(0xa8ecf2), 0.5) },
      sun: { ...base.sun, color: mix(base.sun.color, linear(0xc8f6f4), 0.5), from: [2, 11, 4] },
    };
  }
  const gloom = Math.min(0.75, (scenery.clouds === 'many' ? 0.3 : 0) + { none: 0, leaves: 0, rain: 0.5, snow: 0.35 }[scenery.weather]);
  const grey = (color: Rgb): Rgb => {
    const level = luminance(color) * 0.88;
    return mix(color, [level * 0.95, level, level * 1.06], gloom);
  };
  const [s0, s1, s2, s3] = look.sky.map((hex) => grey(linear(hex)));
  const inside = isIndoors(scenery);
  return {
    ...base,
    sky: [s0, s1, s2, s3],
    below: BELOW[backdrop] === undefined ? s0 : mix(linear(BELOW[backdrop]!), [0, 0, 0], 0.55 * look.glow),
    fog: inside ? [40, 120] : [18, 84],
    // Lamps keep a room friendly at night.
    tint: inside ? mix(base.tint, linear(0xfff0dc), 0.45 + 0.25 * look.glow) : scale(base.tint, 1 - 0.12 * gloom),
    snow: !inside && showsSky(scenery) && scenery.weather === 'snow' && backdrop !== 'water' ? 0.8 : 0,
    fill: { ...base.fill, sky: inside ? mix(base.fill.sky, linear(0xffecd4), 0.8 * look.glow) : base.fill.sky, intensity: base.fill.intensity * (inside ? 1.12 : 1) },
    sun: { ...base.sun, intensity: base.sun.intensity * (1 - 0.35 * gloom), color: inside ? mix(base.sun.color, linear(0xffe8cc), 0.8 * look.glow) : mix(base.sun.color, [0.9, 0.95, 1], gloom * 0.5) },
  };
}
