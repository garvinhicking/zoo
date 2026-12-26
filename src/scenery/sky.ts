import type { Atmosphere } from './atmosphere';
import { linear, mix, random, scale, type Rgb } from './colors';
import { bodyOf, showsSky, type Scenery } from './scenery';

/** Triangles around the camera, drawn in this order without depth among themselves. */
export interface SkyMesh {
  position: Float32Array;
  /** Colour with opacity. */
  color: Float32Array;
  /** 1 for clouds, which drift around the horizon. */
  drift: Float32Array;
  /** The same as shapes, for the flat picture: colours by elevation in degrees, then discs in drawing order. */
  stops: readonly Stop[];
  discs: readonly Disc[];
}

export type Stop = readonly [elevation: number, color: Rgb];

/** Round patch; the colour runs from top to bottom, the opacity from the middle to the rim. */
export interface Disc {
  azimuth: number;
  /** Elevation and radius in degrees. */
  elevation: number;
  radius: number;
  top: Rgb;
  bottom: Rgb;
  middle: number;
  rim: number;
  squash: number;
  drifting: boolean;
}

export const SKY_BUDGET = { performance: 1600, highQuality: 1600 } as const;
export const SKY_RADIUS = 80;
/** Radians per second at which clouds drift. */
export const DRIFT_SPEED = 0.006;
/** Direction in which the sun or moon hangs: above the animal in the first view of the camera. */
export const BODY_AZIMUTH = 0.85 + Math.PI + 0.13;
const DEGREE = Math.PI / 180;

class SkyBuilder {
  readonly position: number[] = [];
  readonly color: number[] = [];
  readonly drift: number[] = [];
  readonly discs: Disc[] = [];
  stops: readonly Stop[] = [];
  drifting = 0;

  /** Corner given by direction and elevation in degrees. */
  vertex(azimuth: number, elevation: number, color: Rgb, alpha: number): void {
    const e = elevation * DEGREE;
    this.position.push(Math.sin(azimuth) * Math.cos(e) * SKY_RADIUS, Math.sin(e) * SKY_RADIUS, Math.cos(azimuth) * Math.cos(e) * SKY_RADIUS);
    this.color.push(...color, alpha);
    this.drift.push(this.drifting);
  }

  /** Bands of colour from the ground to the zenith. */
  dome(stops: readonly Stop[], segments: number): void {
    this.stops = stops;
    for (let i = 0; i < segments; i++) {
      const [a, b] = [(i / segments) * Math.PI * 2, ((i + 1) / segments) * Math.PI * 2];
      for (let k = 1; k < stops.length; k++) {
        const [[e0, c0], [e1, c1]] = [stops[k - 1], stops[k]];
        for (const [azimuth, elevation, color] of [[a, e0, c0], [b, e0, c0], [b, e1, c1], [a, e0, c0], [b, e1, c1], [a, e1, c1]] as [number, number, Rgb][]) this.vertex(azimuth, elevation, color, 1);
      }
    }
  }

  disc(azimuth: number, elevation: number, radius: number, top: Rgb, bottom: Rgb, segments: number, middle = 1, rim = 1, squash = 1): void {
    this.discs.push({ azimuth, elevation, radius, top, bottom, middle, rim, squash, drifting: this.drifting > 0 });
    const wide = 1 / Math.cos(elevation * DEGREE);
    const point = (angle: number, r: number) => {
      const [x, y] = [Math.sin(angle) * r, Math.cos(angle) * r * squash];
      this.vertex(azimuth - x * DEGREE * wide, elevation + y, mix(bottom, top, 0.5 + 0.5 * Math.cos(angle) * (r > 0 ? 1 : 0)), r > 0 ? rim : middle);
    };
    for (let i = 0; i < segments; i++) {
      point(0, 0);
      point((i / segments) * Math.PI * 2, radius);
      point(((i + 1) / segments) * Math.PI * 2, radius);
    }
  }
}

export function buildSky(scenery: Scenery, atmosphere: Atmosphere): SkyMesh {
  const sky = new SkyBuilder();
  const [s0, s1, s2, s3] = atmosphere.sky;
  const below = atmosphere.below;
  if (!showsSky(scenery)) {
    sky.dome([[-90, below], [-25, below], [0, s0], [12, s1], [30, s2], [90, s3]], 24);
    if (scenery.backdrop === 'underwater') {
      // Light that shines through the surface.
      sky.disc(BODY_AZIMUTH - 0.1, 17, 26, s3, s3, 28, 0.75, 0, 0.7);
      for (let i = 0; i < 5; i++) ray(sky, BODY_AZIMUTH - 0.42 + i * 0.15, s3);
    }
    return pack(sky);
  }
  sky.dome([[-90, below], [-8, below], [-3, s0], [0, s0], [5, s1], [14, s2], [45, s3], [90, s3]], 24);
  const next = random(77);
  if (scenery.time === 'night') {
    const amount = { none: 110, few: 90, many: 20 }[scenery.clouds];
    for (let i = 0; i < amount; i++) sky.disc(next() * Math.PI * 2, 2 + 62 * next() ** 1.5, 0.1 + 0.13 * next(), [1, 1, 0.9], [1, 1, 0.9], 4, 1, 0.7);
  }
  drawBody(sky, scenery, atmosphere);
  drawClouds(sky, scenery, atmosphere, next);
  return pack(sky);
}

const pack = ({ position, color, drift, stops, discs }: SkyBuilder): SkyMesh => ({ position: Float32Array.from(position), color: Float32Array.from(color), drift: Float32Array.from(drift), stops, discs });

function ray(sky: SkyBuilder, azimuth: number, color: Rgb): void {
  for (const [a, e, alpha] of [[azimuth, 30, 0.4], [azimuth + 0.05, 30, 0.4], [azimuth - 0.12, -4, 0], [azimuth + 0.05, 30, 0.4], [azimuth - 0.02, -4, 0], [azimuth - 0.12, -4, 0]]) sky.vertex(a, e, color, alpha);
}

function drawBody(sky: SkyBuilder, scenery: Scenery, { sky: [, , high] }: Atmosphere): void {
  const body = bodyOf(scenery);
  const low = scenery.time === 'dusk' || scenery.time === 'dawn';
  const azimuth = BODY_AZIMUTH;
  const veil = scenery.weather === 'rain' || scenery.weather === 'snow' ? 0.55 : 1;
  if (body === 'sun') {
    // Close to the horizon, and also at night, the sun is large and red.
    const [height, radius] = low ? [4.4, 2.9] : scenery.time === 'night' ? [2.6, 2.7] : [7, 2];
    const core = linear({ day: 0xfffbe0, dawn: 0xfff0b8, dusk: 0xffd070, night: 0xff9a50 }[scenery.time]);
    const halo = linear({ day: 0xfff3b0, dawn: 0xffd38a, dusk: 0xff9a50, night: 0xe0582c }[scenery.time]);
    sky.disc(azimuth, height, radius * 5, halo, halo, 28, 0.6 * veil, 0);
    sky.disc(azimuth, height, radius * 1.9, halo, halo, 28, 0.9 * veil, 0);
    sky.disc(azimuth, height, radius, core, mix(core, halo, 0.5), 28, veil, veil);
  } else if (body === 'moon') {
    const pale = linear(0xf7f3e2);
    const dim = scenery.time === 'day' ? 0.75 : 1;
    sky.disc(azimuth, 7, 7.5, pale, pale, 24, 0.3 * veil, 0);
    sky.disc(azimuth, 7, 2.1, mix(high, pale, dim), mix(high, scale(pale, 0.82), dim), 28, veil, veil);
    for (const [x, y, r] of [[-0.8, 0.5, 0.45], [0.5, 0.95, 0.3], [0.65, -0.4, 0.55], [-0.35, -0.95, 0.35]]) {
      const crater = mix(high, linear(0xcfcab6), dim);
      sky.disc(azimuth - x * DEGREE, 7 + y, r, scale(crater, 0.86), crater, 12, veil, veil);
    }
  } else if (body === 'mars') {
    const [light, dark] = [linear(0xe88a55), linear(0xa8482c)];
    sky.disc(azimuth, 7.4, 7.5, light, light, 24, 0.28 * veil, 0);
    sky.disc(azimuth, 7.4, 2.7, light, dark, 30, veil, veil);
    for (const [x, y, r, squash] of [[-0.9, 0.35, 0.95, 0.42], [0.95, -0.5, 1, 0.35], [-0.3, -1.4, 0.8, 0.3]]) sky.disc(azimuth - x * DEGREE, 7.4 + y, r, dark, dark, 12, 0.7 * veil, 0.7 * veil, squash);
    sky.disc(azimuth, 9.72, 0.85, linear(0xfff4ec), linear(0xfff4ec), 12, veil, veil, 0.33);
  } else if (body === 'mushroom') {
    drawMushroom(sky, azimuth, veil);
  }
}

/** Cartoon of a mushroom cloud far behind the horizon. */
function drawMushroom(sky: SkyBuilder, azimuth: number, veil: number): void {
  const [fire, orange, brown, smoke] = [0xfff0a0, 0xf6a04a, 0xb0604a, 0x8a5a58].map(linear);
  const puff = (x: number, y: number, r: number, top: Rgb, bottom: Rgb, squash = 0.85) => sky.disc(azimuth - x * 0.85 * DEGREE, y * 0.78, r * 0.83, top, bottom, 12, veil, veil, squash);
  sky.disc(azimuth, 5, 15, orange, orange, 24, 0.55 * veil, 0);
  for (const x of [-4.4, -2.7, 2.7, 4.4]) puff(x, 0.6, 1.5, orange, brown, 0.6);
  puff(0, 0.7, 2.6, orange, brown, 0.55);
  for (let y = 1.2; y < 7; y += 0.8) puff(0.18 * Math.sin(y * 4), y, 1.25 - 0.05 * y, orange, brown, 0.9);
  // Ring around the stem.
  for (const x of [-1.5, 1.5]) puff(x, 4.3, 0.75, orange, brown, 0.5);
  puff(0, 4.2, 1.6, fire, orange, 0.35);
  for (const [x, y, r] of [[-3.4, 7.2, 1.5], [3.4, 7.2, 1.5], [-1.7, 6.9, 1.6], [1.7, 6.9, 1.6]]) puff(x, y, r, brown, smoke);
  for (const [x, y, r] of [[-2.5, 8.5, 1.9], [2.5, 8.5, 1.9], [0, 8.2, 2.4]]) puff(x, y, r, orange, brown);
  for (const [x, y, r] of [[-1.2, 9.6, 1.6], [1.3, 9.7, 1.5]]) puff(x, y, r, fire, orange);
}

function drawClouds(sky: SkyBuilder, scenery: Scenery, { sky: [horizon] }: Atmosphere, next: () => number): void {
  if (scenery.clouds === 'none') return;
  const many = scenery.clouds === 'many';
  const grey = scenery.weather === 'rain' ? 0.6 : scenery.weather === 'snow' ? 0.82 : many ? 0.93 : 1;
  const top = linear({ day: 0xffffff, dawn: 0xfff0e6, dusk: 0xffc9a6, night: 0x6a7cae }[scenery.time]);
  const base = linear({ day: 0xc3d4e4, dawn: 0xe0b4b8, dusk: 0xa0708e, night: 0x35437a }[scenery.time]);
  const [light, dark] = [mix(horizon, scale(top, grey), 0.94), mix(horizon, scale(base, grey), 0.9)];
  sky.drifting = 1;
  const count = many ? 19 : 6;
  for (let i = 0; i < count; i++) {
    const azimuth = BODY_AZIMUTH - 0.24 + (i / count) * Math.PI * 2 + 0.2 * (next() - 0.5);
    const elevation = many ? 4 + 11 * ((i * 0.618) % 1) : 6 + 9 * ((i * 0.618) % 1);
    const size = (many ? 1.5 : 1.15) * (0.8 + 0.5 * next());
    // Flat below, round above, like in a picture book.
    for (const [x, y, r] of [[-3.2, 0, 1.3], [3.1, 0, 1.4], [-1.5, 0.9, 1.7], [1.4, 0.7, 1.8], [0, 0.1, 2.2]]) {
      sky.disc(azimuth - x * size * DEGREE, elevation + y * size, r * size * (0.9 + 0.25 * next()), light, dark, 9, 1, 1, 0.62);
    }
  }
}
