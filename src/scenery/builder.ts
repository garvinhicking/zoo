import { linear, type Rgb } from './colors';

export type P = readonly [number, number, number];

/** How a piece of the landscape moves. */
export const Kind = {
  /** Far away: does not pass by. */
  Still: 0,
  /** Ground and walls pass by without a gap. */
  Strip: 1,
  /** Things pass by, shrink at both ends of the path and give way when they would hide the animal. */
  Prop: 2,
  /** Like a prop, but swims ahead by itself. */
  Swimmer: 3,
} as const;

/** Plain triangles, three vertices each. Positions are relative to the anchor of their piece. */
export interface LandMesh {
  position: Float32Array;
  normal: Float32Array;
  color: Float32Array;
  /** Anchor X, anchor along the path, height of the ground there, kind. */
  place: Float32Array;
  /** Sway in the wind, glow at night, radius that may hide the animal. */
  trait: Float32Array;
}

export interface Piece {
  kind?: number;
  ground?: number;
  sway?: number;
  /** 0 never hides the animal. */
  block?: number;
  turn?: number;
  size?: number;
}

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_POINTS: P[] = ([[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]] as P[])
  .map(([x, y, z]) => [x / 1.902, y / 1.902, z / 1.902]);
const ICO_FACES = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];

export class Builder {
  private readonly data = { position: [] as number[], normal: [] as number[], color: [] as number[], place: [] as number[], trait: [] as number[] };
  private x = 0;
  private z = 0;
  private piece: Required<Piece> = { kind: Kind.Still, ground: 0, sway: 0, block: 0, turn: 0, size: 1 };
  private cos = 1;
  private sin = 0;
  glow = 0;

  /** Everything that follows belongs to a piece at this place. */
  at(x: number, z: number, { kind = Kind.Prop, ground = 0, sway = 0, block = 0, turn = 0, size = 1 }: Piece = {}): this {
    [this.x, this.z] = [x, z];
    this.piece = { kind, ground, sway, block, turn, size };
    this.cos = Math.cos(turn) * size;
    this.sin = Math.sin(turn) * size;
    return this;
  }

  /** `out` points away from the visible side. */
  tri(a: P, b: P, c: P, color: number | Rgb, out?: P): void {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n: P = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...n);
    if (length < 1e-9) return;
    const flip = out !== undefined && n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0;
    n = [n[0] / length, n[1] / length, n[2] / length];
    if (flip) n = [-n[0], -n[1], -n[2]];
    const rgb = typeof color === 'number' ? linear(color) : color;
    const { size, ground, kind, sway, block } = this.piece;
    for (const p of flip ? [a, c, b] : [a, b, c]) {
      this.data.position.push(p[0] * this.cos + p[2] * this.sin, p[1] * size, p[2] * this.cos - p[0] * this.sin);
      this.data.normal.push((n[0] * this.cos + n[2] * this.sin) / size, n[1], (n[2] * this.cos - n[0] * this.sin) / size);
      this.data.color.push(...rgb);
      this.data.place.push(this.x, this.z, ground, kind);
      this.data.trait.push(sway, this.glow, block * size);
    }
  }

  quad(a: P, b: P, c: P, d: P, color: number | Rgb, out?: P): void {
    this.tri(a, b, c, color, out);
    this.tri(a, c, d, color, out);
  }

  /** Box between two corners; `skip` leaves faces out, for example "-y" below. */
  box([x0, y0, z0]: P, [x1, y1, z1]: P, color: number, skip = '-y'): void {
    const without = skip.split(' ');
    const face = (name: string, a: P, b: P, c: P, d: P, out: P) => without.includes(name) || this.quad(a, b, c, d, color, out);
    face('+x', [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
    face('-x', [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0]);
    face('+y', [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]);
    face('-y', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    face('+z', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    face('-z', [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
  }

  /** Cone, column or trunk between two points. */
  tube(from: P, to: P, r0: number, r1: number, sides: number, color: number, cap = false): void {
    const axis: P = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const length = Math.hypot(...axis);
    const [ax, ay, az] = axis.map((v) => v / length);
    // Any direction across the axis will do.
    const u: P = Math.abs(ay) > 0.9 ? [1, 0, 0] : [az, 0, -ax];
    const flat = Math.hypot(...u);
    const e: P = Math.abs(ay) > 0.9 ? normalize([1 - ax * ax, -ax * ay, -ax * az]) : [u[0] / flat, 0, u[2] / flat];
    const f: P = [ay * e[2] - az * e[1], az * e[0] - ax * e[2], ax * e[1] - ay * e[0]];
    const ring = (center: P, r: number, i: number): P => {
      const angle = (i / sides) * Math.PI * 2;
      return [0, 1, 2].map((k) => center[k] + r * (Math.cos(angle) * e[k] + Math.sin(angle) * f[k])) as unknown as P;
    };
    for (let i = 0; i < sides; i++) {
      const angle = ((i + 0.5) / sides) * Math.PI * 2;
      const out = [0, 1, 2].map((k) => Math.cos(angle) * e[k] + Math.sin(angle) * f[k]) as unknown as P;
      if (r0 > 0) this.tri(ring(from, r0, i), ring(from, r0, i + 1), ring(to, r1, i + 1), color, out);
      if (r1 > 0) this.tri(ring(from, r0, i), ring(to, r1, i + 1), ring(to, r1, i), color, out);
      if (cap && r1 > 0) this.tri(to, ring(to, r1, i), ring(to, r1, i + 1), color, axis);
    }
  }

  /** Low-poly ball of 20 triangles. */
  ball([x, y, z]: P, [rx, ry, rz]: P, color: number): void {
    const p = ICO_POINTS.map(([a, b, c]): P => [x + a * rx, y + b * ry, z + c * rz]);
    for (let i = 0; i < ICO_FACES.length; i += 3) {
      const [a, b, c] = [p[ICO_FACES[i]], p[ICO_FACES[i + 1]], p[ICO_FACES[i + 2]]];
      this.tri(a, b, c, color, [(a[0] + b[0] + c[0]) / 3 - x, (a[1] + b[1] + c[1]) / 3 - y, (a[2] + b[2] + c[2]) / 3 - z]);
    }
  }

  /** Flat blade or leaf, visible from both sides. */
  blade(a: P, b: P, c: P, color: number): void {
    this.tri(a, b, c, color);
    this.tri(a, c, b, color);
  }

  build(): LandMesh {
    const { position, normal, color, place, trait } = this.data;
    return { position: Float32Array.from(position), normal: Float32Array.from(normal), color: Float32Array.from(color), place: Float32Array.from(place), trait: Float32Array.from(trait) };
  }
}

function normalize([x, y, z]: P): P {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

export const trianglesOf = ({ position }: Pick<LandMesh, 'position'>): number => position.length / 9;
