import { atmosphereOf, type Atmosphere } from '../scenery/atmosphere';
import { Kind } from '../scenery/builder';
import { css, linear, luminance, mix, random, scale, times, type Rgb } from '../scenery/colors';
import { buildLandscape, type Landscape } from '../scenery/landscapes';
import { particleKind } from '../scenery/particles';
import { placeVertex, visibility, type Passing } from '../scenery/placement';
import { isIndoors, type Scenery } from '../scenery/scenery';
import { BODY_AZIMUTH, buildSky, DRIFT_SPEED } from '../scenery/sky';
import type { Hull } from '../scenery/terrain';

export interface FlatFrame {
  width: number;
  /** Height that is not covered by controls. */
  free: number;
  height: number;
  /** Pixels per metre at the animal and distance of the camera to it. */
  metre: number;
  distance: number;
  /** Point in the middle of the picture: position along the body and height. */
  center: readonly [z: number, y: number];
  travel: number;
  time: number;
  level: number;
  hull: Hull;
  /** The body touches the water. */
  wet: boolean;
}

/** Nothing closer to the camera is drawn. */
const NEAR = 0.8;
const DEGREE = Math.PI / 180;

/** Flat drawing of the same surroundings as in 3D, seen from the left side of the animal. */
export class FlatScenery {
  private readonly atmosphere: Atmosphere;
  private readonly landscape: Landscape;

  constructor(private readonly scenery: Scenery) {
    this.atmosphere = atmosphereOf(scenery);
    this.landscape = buildLandscape(scenery.backdrop, false);
  }

  get terrain(): Landscape['terrain'] {
    return this.landscape.terrain;
  }

  /** Everything behind the animal. */
  drawBehind(context: CanvasRenderingContext2D, frame: FlatFrame): void {
    this.drawSky(context, frame);
    const { scenery } = this;
    if (isIndoors(scenery)) this.drawParticles(context, frame, 1.2);
    if (scenery.backdrop === 'water') this.drawSea(context, frame);
    this.drawLand(context, frame);
  }

  /** Water in front of the animal and whatever falls or rises. */
  drawBefore(context: CanvasRenderingContext2D, frame: FlatFrame): void {
    const { scenery, atmosphere } = this;
    if (scenery.backdrop === 'water') {
      const { width, height, metre, hull, level, center } = frame;
      const line = this.down(frame, level, frame.distance);
      const wave = (x: number) => line + metre * 0.035 * Math.sin(x / (metre * 0.23));
      context.fillStyle = css(mix(atmosphere.below, atmosphere.sky[2], 0.25), 0.72);
      context.beginPath();
      context.moveTo(0, height);
      for (let x = 0; x <= width + 6; x += 6) context.lineTo(x, wave(x));
      context.lineTo(width, height);
      context.fill();
      // Foam where the body leaves the water.
      const middle = width / 2 + (center[0] - hull.z) * metre;
      context.strokeStyle = css(mix(atmosphere.sky[0], [1, 1, 1], 0.5), 0.9);
      context.lineCap = 'round';
      for (const [reach, below, thick] of !frame.wet ? [] : [[1.12, 0, 0.05], [0.8, 0.16, 0.035], [0.5, 0.29, 0.03]]) {
        const half = hull.halfLength * metre * reach;
        context.lineWidth = metre * thick;
        context.beginPath();
        for (let x = middle - half; x <= middle + half; x += 5) context.lineTo(x, wave(x) + below * metre);
        context.stroke();
      }
    }
    if (!isIndoors(scenery)) this.drawParticles(context, frame, 1);
  }

  private down({ free, center, metre, distance }: FlatFrame, y: number, depth: number): number {
    return free / 2 + ((center[1] - y) * metre * distance) / depth;
  }

  private drawSky(context: CanvasRenderingContext2D, frame: FlatFrame): void {
    const { width, height, free, metre, distance, time } = frame;
    const { stops, discs } = buildSky(this.scenery, this.atmosphere);
    const focal = metre * distance;
    // The pause looks from the side; the sky turns so that sun or moon can be seen in its corner.
    const turn = -Math.PI / 2 + 0.76 * Math.atan(width / 2 / focal) - BODY_AZIMUTH;
    const at = (elevation: number) => free / 2 - Math.tan(Math.min(80, Math.max(-80, elevation)) * DEGREE) * focal;
    const gradient = context.createLinearGradient(0, 0, 0, height);
    for (let k = stops.length - 1; k > 0; k--) {
      const [[lower, low], [upper, high]] = [stops[k - 1], stops[k]];
      const [y0, y1] = [at(upper), at(lower)];
      // Only the visible part of each band.
      for (const y of [Math.max(0, Math.min(height, y0)), Math.max(0, Math.min(height, y1))]) {
        gradient.addColorStop(y / height, css(mix(high, low, y1 > y0 ? Math.min(1, Math.max(0, (y - y0) / (y1 - y0))) : 0)));
      }
    }
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    for (const disc of discs) {
      const azimuth = disc.azimuth + turn + (disc.drifting ? time * DRIFT_SPEED : 0);
      const ahead = -Math.sin(azimuth);
      if (ahead < 0.3) continue;
      const x = width / 2 - (Math.cos(azimuth) / ahead) * focal;
      const y = free / 2 - (Math.tan(disc.elevation * DEGREE) / ahead) * focal;
      const r = Math.tan(disc.radius * DEGREE) * focal;
      if (x < -r || x > width + r) continue;
      const color = mix(disc.bottom, disc.top, 0.5);
      let fill: CanvasGradient;
      if (disc.middle === disc.rim) {
        fill = context.createLinearGradient(0, -r, 0, r);
        fill.addColorStop(0, css(disc.top, disc.rim * 0.999));
        fill.addColorStop(1, css(disc.bottom, disc.rim * 0.999));
      } else {
        fill = context.createRadialGradient(0, 0, 0, 0, 0, r);
        fill.addColorStop(0, css(color, disc.middle * 0.999));
        fill.addColorStop(1, css(color, disc.rim * 0.999));
      }
      context.save();
      context.translate(x, y);
      context.scale(1, disc.squash);
      context.fillStyle = fill;
      context.beginPath();
      context.arc(0, 0, r, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  private drawSea(context: CanvasRenderingContext2D, frame: FlatFrame): void {
    const { width, height, metre, level, distance } = frame;
    const { sky, below, fog } = this.atmosphere;
    const top = this.down(frame, level, fog[1]);
    const gradient = context.createLinearGradient(0, top, 0, height);
    gradient.addColorStop(0, css(sky[0]));
    gradient.addColorStop(0.25, css(mix(below, sky[2], 0.55)));
    gradient.addColorStop(1, css(mix(below, sky[2], 0.25)));
    context.fillStyle = gradient;
    context.fillRect(0, top, width, height - top);
    const next = random(12);
    context.strokeStyle = css(mix(sky[0], [1, 1, 1], 0.4), 0.55);
    context.lineCap = 'round';
    for (let i = 0; i < 44; i++) {
      const depth = distance + 14 * next() ** 1.4 - 3;
      const size = (metre * distance) / depth;
      const [x, y] = [next() * width, this.down(frame, level, depth)];
      context.lineWidth = size * 0.035;
      context.beginPath();
      context.moveTo(x - size * 0.3, y);
      context.quadraticCurveTo(x, y - size * 0.09, x + size * 0.3, y);
      context.stroke();
    }
  }

  /** Paints the triangles of the 3D landscape from the farthest to the nearest. */
  private drawLand(context: CanvasRenderingContext2D, frame: FlatFrame): void {
    const { width, height, free, metre, distance, center, travel, time, level } = frame;
    const { landscape, atmosphere, scenery } = this;
    const { mesh, terrain, period } = landscape;
    const atSea = scenery.backdrop === 'water';
    if (mesh) {
      const passing: Passing = { travel, time, period, lift: atSea ? level : -terrain.base(travel), eye: [distance, 0], swell: 0 };
      const { sky, tint, fog, snow, glow, fill, sun } = atmosphere;
      const light = mix([1, 1, 1], scale(fill.sky, 1 / Math.max(0.2, luminance(fill.sky))), 0.35);
      const faces: { depth: number; still: boolean; points: readonly (readonly [number, number])[]; color: string | CanvasGradient }[] = [];
      const hazy = (color: Rgb, depth: number) => mix(color, sky[0], Math.min(1, Math.max(0, (depth - fog[0]) / (fog[1] - fog[0]))));
      for (let v = 0; v < mesh.position.length / 3; v += 3) {
        const [nx, ny, nz] = mesh.normal.subarray(v * 3, v * 3 + 3);
        const kind = mesh.place[v * 4 + 3];
        const points = [0, 1, 2].map((k) => placeVertex(mesh, v + k, passing));
        const [a, b, c] = points;
        if (nx * (distance - a[0]) + ny * (center[1] - a[1]) + nz * (center[0] - a[2]) <= 0) continue;
        // Things that give way in 3D would leave tiny remains.
        if (kind >= Kind.Prop && visibility(mesh.place[v * 4], b[2], mesh.trait[v * 3 + 2], passing.eye) < 0.5) continue;
        const middle = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3);
        const depth = distance - middle[0];
        const clipped = clip(points.map(([x, y, z]) => [distance - x, y, z] as const));
        if (clipped.length < 3) continue;
        // Neither specks nor things beside the picture are worth a path.
        const screen = clipped.map(([d, y, z]): readonly [number, number] => [width / 2 + ((center[0] - z) * metre * distance) / d, free / 2 + ((center[1] - y) * metre * distance) / d]);
        const [left, right] = [Math.min(...screen.map(([x]) => x)), Math.max(...screen.map(([x]) => x))];
        const [top, bottom] = [Math.min(...screen.map(([, y]) => y)), Math.max(...screen.map(([, y]) => y))];
        if (right < 0 || left > width || bottom < 0 || top > height || (right - left) * (bottom - top) < 3) continue;
        let color = times(times([mesh.color[v * 3], mesh.color[v * 3 + 1], mesh.color[v * 3 + 2]], tint), light);
        if (snow > 0 && ny > 0.55) color = mix(color, scale(tint, 0.95), snow);
        const under = kind === Kind.Still ? 0 : 1 - Math.min(1, Math.hypot(middle[0] / 1.5, (middle[2] - 0.2) / 2.7));
        color = scale(color, (0.8 + 0.2 * ny + 0.08 * nx) * (atSea || middle[1] > 0.6 ? 1 : 1 - 0.45 * under) * Math.min(1.05, 0.45 + 0.24 * sun.intensity));
        const shine = mesh.trait[v * 3 + 1] * glow;
        if (shine > 0) color = mix(color, [1, 0.8, 0.42], Math.min(1, shine));
        const still = kind === Kind.Still;
        faces.push({ depth, still, points: screen, color: still && ny > 0.99 ? this.floorPaint(context, frame, middle[1], (d) => css(hazy(color, d))) : css(hazy(color, depth)) });
      }
      faces.sort((a, b) => Number(b.still) - Number(a.still) || b.depth - a.depth);
      let shadow = !atSea;
      for (const { still, points, color } of faces) {
        if (shadow && !still && terrain.flat) {
          this.drawShadow(context, frame);
          shadow = false;
        }
        context.fillStyle = context.strokeStyle = color;
        context.lineWidth = 0.8;
        context.beginPath();
        for (const [x, y] of points) context.lineTo(x, y);
        context.closePath();
        context.fill();
        // Closes the hairlines between neighbours.
        context.stroke();
      }
      if (shadow && terrain.flat) this.drawShadow(context, frame);
    } else {
      this.drawShadow(context, frame);
    }
  }

  /** The floor reaches from the camera to the horizon, so its haze has to change within one triangle. */
  private floorPaint(context: CanvasRenderingContext2D, frame: FlatFrame, y: number, paint: (depth: number) => string): CanvasGradient {
    const depths = [90, 70, 50, 38, 28, 20, 14, 9];
    const rows = depths.map((depth) => this.down(frame, y, depth));
    const gradient = context.createLinearGradient(0, rows[0], 0, rows[rows.length - 1]);
    rows.forEach((row, i) => gradient.addColorStop((row - rows[0]) / (rows[rows.length - 1] - rows[0]), paint(depths[i])));
    return gradient;
  }

  private drawShadow(context: CanvasRenderingContext2D, { width, free, metre, center }: FlatFrame): void {
    context.fillStyle = 'rgba(20, 28, 24, 0.3)';
    context.beginPath();
    context.ellipse(width / 2 + (center[0] - 0.1) * metre, free / 2 + center[1] * metre, metre * 2.3, metre * 0.16, 0, 0, Math.PI * 2);
    context.fill();
  }

  private drawParticles(context: CanvasRenderingContext2D, { width, height, metre }: FlatFrame, amount: number): void {
    const kind = particleKind(this.scenery);
    if (!kind) return;
    const next = random(8);
    const count = Math.round({ rain: 150, snow: 150, leaves: 34, bubbles: 34 }[kind] * amount);
    context.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const [x, y, size] = [next() * width, next() * height, metre * (0.7 + 0.8 * next())];
      context.beginPath();
      if (kind === 'rain') {
        context.strokeStyle = 'rgba(200, 220, 238, 0.6)';
        context.lineWidth = Math.max(1, size * 0.02);
        context.moveTo(x, y);
        context.lineTo(x, y + size * 0.36);
        context.stroke();
      } else if (kind === 'bubbles') {
        context.strokeStyle = 'rgba(240, 255, 255, 0.75)';
        context.lineWidth = Math.max(1, size * 0.015);
        context.arc(x, y, size * 0.06, 0, Math.PI * 2);
        context.stroke();
      } else {
        const leaf = [0xe8a23a, 0xd9673a, 0xc2442f, 0xa8b04a, 0xf0c74f][i % 5];
        context.fillStyle = kind === 'snow' ? 'rgba(255, 255, 255, 0.92)' : css(linear(leaf));
        context.ellipse(x, y, size * (kind === 'snow' ? 0.045 : 0.12), size * 0.045, kind === 'snow' ? 0 : next() * Math.PI, 0, Math.PI * 2);
        context.fill();
      }
    }
  }
}

/** Cuts off what lies behind the camera; the first coordinate is the depth. */
function clip(points: readonly (readonly [number, number, number])[]): (readonly [number, number, number])[] {
  const result: (readonly [number, number, number])[] = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    if (a[0] >= NEAR) result.push(a);
    if (a[0] >= NEAR !== b[0] >= NEAR) {
      const t = (NEAR - a[0]) / (b[0] - a[0]);
      result.push([NEAR, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
  });
  return result;
}

