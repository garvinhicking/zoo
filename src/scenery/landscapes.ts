import { Builder, Kind, type LandMesh, type Piece } from './builder';
import { linear, mix, random, scale } from './colors';
import type { Backdrop } from './scenery';
import { BODY_AZIMUTH } from './sky';
import { BEVEL, LAND, LEVEL, MOUNTAIN_PATH, SEA, SEABED, SLOPE_COLUMNS, SLOPE_ROWS, STEPPING_STONES, STONES, slopeFloor, slopeNode, type Stone, type Terrain } from './terrain';

export interface Landscape {
  terrain: Terrain;
  /** Null for the plain backdrop. */
  mesh: LandMesh | null;
  /** Things pass by within this length. */
  period: number;
  /** Distance of the side walls of a room, 0 outdoors. */
  walls: number;
}

/** Triangles that a landscape may cost, checked by tests. */
export const LAND_BUDGET = { performance: 3400, highQuality: 7500 } as const;

type Rng = () => number;

/** Most details of a landscape stand beside the path; "high" adds more of them. */
class Scene extends Builder {
  constructor(readonly next: Rng, readonly high: boolean, readonly period = 48) {
    super();
  }

  /** Spreads things evenly on both sides of the path. */
  scatter(count: number, near: number, far: number, draw: (x: number, z: number, i: number) => void): void {
    const total = this.high ? Math.round(count * 1.8) : count;
    for (let i = 0; i < total; i++) {
      const x = (i % 2 ? 1 : -1) * (near + (far - near) * this.next() ** 0.8);
      draw(x, ((i + 0.7 * this.next()) / total - 0.5) * this.period, i);
    }
  }

  floor(bands: readonly (readonly [number, number, number])[], y = 0): void {
    this.at(0, 0, { kind: Kind.Still });
    for (const [x0, x1, color] of bands) this.quad([x0, y, -70], [x1, y, -70], [x1, y, 70], [x0, y, 70], color, [0, 1, 0]);
  }

  /** Ring of hills far away, lower where sun and moon hang. */
  ring(radius: number, segments: number, low: number, high: number, color: number, top = color, bottom = -1.5): void {
    this.at(0, 0, { kind: Kind.Still });
    const heights = Array.from({ length: segments }, (_, i) => {
      const aside = Math.abs(((((i / segments) * Math.PI * 2 - BODY_AZIMUTH) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      const gap = Math.min(1, Math.max(0, 1.1 - aside));
      return (low + (high - low) * this.next()) * (1 - 0.75 * gap);
    });
    const point = (i: number, y: number): [number, number, number] => [Math.sin((i / segments) * Math.PI * 2) * radius, y, Math.cos((i / segments) * Math.PI * 2) * radius];
    for (let i = 0; i < segments; i++) {
      const [h0, h1] = [heights[i], heights[(i + 1) % segments]];
      const inwards = point(i + 0.5, 0).map((v) => -v) as [number, number, number];
      const cut = (h: number) => (top === color ? h : Math.min(h, bottom + (high - bottom) * 0.62));
      this.quad(point(i, bottom), point(i + 1, bottom), point(i + 1, cut(h1)), point(i, cut(h0)), color, inwards);
      if (cut(h0) < h0 || cut(h1) < h1) this.quad(point(i, cut(h0)), point(i + 1, cut(h1)), point(i + 1, h1), point(i, h0), top, inwards);
    }
  }

  tuft(x: number, z: number, color: number, piece: Piece = {}, blades = 3, height = 0.3): void {
    this.at(x, z, { sway: 0.1, turn: this.next() * 6, size: 0.7 + 0.7 * this.next(), ...piece });
    for (let i = 0; i < blades; i++) {
      const angle = (i / blades) * Math.PI * 2;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      this.blade([-s * 0.05, 0, c * 0.05], [s * 0.05, 0, -c * 0.05], [c * 0.14, height * (1 - 0.2 * (i % 2)), s * 0.14], color);
    }
  }

  flower(x: number, z: number, color: number, ground = 0): void {
    this.at(x, z, { sway: 0.12, ground, turn: this.next() * 6, size: 0.8 + 0.5 * this.next() });
    this.blade([-0.02, 0, 0], [0.02, 0, 0], [0, 0.3, 0], 0x5f8f45);
    const y = 0.3;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      this.tri([0, y, 0], [Math.cos(a) * 0.11, y + 0.05, Math.sin(a) * 0.11], [Math.cos(a + 1.5) * 0.11, y + 0.05, Math.sin(a + 1.5) * 0.11], color, [0, 1, 0]);
    }
  }

  tree(x: number, z: number, size: number, leaves: number, ground = 0): void {
    this.at(x, z, { sway: 0.025, block: 1.3, size, ground, turn: this.next() * 6 });
    this.tube([0, 0, 0], [0, 1.6, 0], 0.24, 0.17, 5, 0x7a5a3c);
    this.ball([0, 2.6, 0], [1.2, 1.2, 1.2], leaves);
    this.ball([0.75, 2.1, 0.3], [0.8, 0.75, 0.8], leaves);
    if (this.high) this.ball([-0.7, 2.2, -0.35], [0.75, 0.7, 0.75], leaves);
  }

  pine(x: number, z: number, size: number, ground = 0, color = 0x3f6b4c): void {
    this.at(x, z, { sway: 0.02, block: 1, size, ground });
    this.tube([0, 0, 0], [0, 0.7, 0], 0.16, 0.14, 4, 0x6b4c34);
    this.tube([0, 0.6, 0], [0, 2, 0], 1, 0.3, 6, color);
    this.tube([0, 1.6, 0], [0, 3.2, 0], 0.72, 0, 6, color);
  }

  rock(x: number, z: number, size: number, color: number, ground = 0): void {
    this.at(x, z, { size, ground, block: size > 0.7 ? 0.9 : 0, turn: this.next() * 6 });
    this.ball([0, 0.22, 0], [0.8, 0.55, 0.6], color);
  }
}

function meadow(s: Scene): void {
  s.floor([[-70, 70, 0x9fbf6c]]);
  s.ring(44, 30, 2.4, 6, 0x86ad6a);
  s.ring(56, 24, 5, 10, 0x7fa389);
  s.scatter(130, 1.2, 11, (x, z, i) => s.tuft(x, z, i % 3 ? 0x7fa04f : 0x8fae58));
  s.scatter(80, 1.5, 9, (x, z, i) => s.flower(x, z, [0xffffff, 0xf4c63d, 0xe8707e, 0x8f7fd6][i % 4]));
  s.scatter(9, 9, 18, (x, z, i) => s.tree(x, z, 1 + 0.5 * s.next(), [0x6f9a4c, 0x7faa50, 0x5f8c50][i % 3]));
  s.scatter(8, 5, 10, (x, z) => {
    s.at(x, z, { sway: 0.03, size: 0.8 + 0.5 * s.next(), block: 0.8 });
    s.ball([0, 0.4, 0], [0.8, 0.6, 0.7], 0x6c9448);
  });
}

function steppe(s: Scene): void {
  s.floor([[-70, 70, 0xcdb471]]);
  // Table mountains.
  s.ring(50, 18, 1.5, 7.5, 0xb98f62);
  s.ring(43, 26, 0.6, 2, 0xc3a263);
  s.scatter(120, 1.2, 12, (x, z, i) => s.tuft(x, z, i % 3 ? 0xb3924a : 0xdcc684, { sway: 0.16 }, 3, 0.5));
  s.scatter(9, 9, 18, (x, z) => {
    // Umbrella thorn.
    s.at(x, z, { sway: 0.015, block: 2, size: 1 + 0.35 * s.next(), turn: s.next() * 6 });
    s.tube([0, 0, 0], [0.25, 2, 0], 0.19, 0.12, 5, 0x7b5f43);
    s.tube([0.15, 1.4, 0], [-1, 2.7, 0.2], 0.1, 0.06, 4, 0x7b5f43);
    s.tube([0.25, 2, 0], [1, 2.8, -0.2], 0.1, 0.06, 4, 0x7b5f43);
    s.ball([0.9, 3, -0.1], [1.5, 0.35, 1.3], 0x8a9a4a);
    s.ball([-1, 2.9, 0.2], [1.3, 0.32, 1.1], 0x7d8f46);
  });
  s.scatter(6, 5, 10, (x, z) => {
    s.at(x, z, { block: 0.7, size: 0.8 + 0.5 * s.next() });
    s.tube([0, 0, 0], [0.1, 1.7, 0], 0.55, 0.12, 6, 0xa5714a, true);
    s.tube([0.35, 0, 0.2], [0.5, 1, 0.25], 0.35, 0.08, 5, 0xa5714a, true);
  });
  s.scatter(12, 2.5, 9, (x, z) => s.rock(x, z, 0.3 + 0.4 * s.next(), 0xb39a78));
}

function desert(s: Scene): void {
  s.floor([[-70, 70, 0xe8cd92]]);
  s.ring(38, 16, 1, 4.2, 0xe0be7c);
  s.ring(54, 14, 3, 9.5, 0xd9b072);
  s.at(-15, -52, { kind: Kind.Still, turn: 0.5 });
  s.tube([0, -1, 0], [0, 11, 0], 12, 0, 4, 0xdcb873);
  s.at(-52, -7, { kind: Kind.Still, turn: 0.2 });
  s.tube([0, -1, 0], [0, 7.5, 0], 8, 0, 4, 0xd6b06a);
  s.scatter(15, 4.5, 15, (x, z) => {
    s.at(x, z, { block: 0.9, size: 0.8 + 0.5 * s.next(), turn: s.next() * 6, sway: 0.006 });
    const green = 0x5f9058;
    s.tube([0, 0, 0], [0, 2.3, 0], 0.27, 0.22, 6, green);
    s.tube([0, 2.3, 0], [0, 2.5, 0], 0.22, 0.05, 6, green, true);
    for (const [side, y] of [[1, 0.9], [-1, 1.25]]) {
      s.tube([0.2 * side, y, 0], [0.68 * side, y + 0.08, 0], 0.13, 0.14, 5, green);
      s.tube([0.66 * side, y, 0], [0.66 * side, y + 0.75, 0], 0.15, 0.09, 5, green, true);
    }
  });
  s.scatter(22, 1.6, 10, (x, z) => s.rock(x, z, 0.16 + 0.4 * s.next(), 0xc79a63));
  // Ripples in the sand.
  s.scatter(70, 0.2, 11, (x, z) => {
    s.at(x, z, { turn: 0.25 * (s.next() - 0.5), size: 0.7 + 0.8 * s.next() });
    s.quad([-0.8, 0.012, 0], [0, 0.012, -0.06], [0.8, 0.012, 0.03], [0, 0.012, 0.05], 0xd8b877, [0, 1, 0]);
  });
  s.scatter(4, 3.2, 6, (x, z) => {
    // Cartoon bones.
    s.at(x, z, { turn: s.next() * 6 });
    s.tube([-0.4, 0.07, 0], [0.4, 0.07, 0], 0.05, 0.05, 4, 0xf3ead6);
    for (const [bx, bz] of [[-0.45, 0.06], [-0.45, -0.06], [0.45, 0.06], [0.45, -0.06]]) s.ball([bx, 0.07, bz], [0.08, 0.07, 0.08], 0xf3ead6);
  });
}

function drawStone(s: Scene, { x, z, height, edges, shade }: Stone): void {
  s.at(x, z);
  const corner = (i: number, inset: number, y: number): [number, number, number] => {
    const a = edges[i % edges.length];
    const b = edges[(i + 1) % edges.length];
    const det = a.nx * b.nz - a.nz * b.nx;
    const [da, db] = [a.distance - inset, b.distance - inset];
    return [(da * b.nz - db * a.nz) / det, y, (a.nx * db - b.nx * da) / det];
  };
  const top = mix(linear(0xa9aaa2), linear(0xc7bfae), shade);
  for (let i = 0; i < edges.length; i++) {
    const side = edges[(i + 1) % edges.length];
    s.quad(corner(i, 0, 0), corner(i + 1, 0, 0), corner(i + 1, BEVEL, height), corner(i, BEVEL, height), scale(top, 0.72), [side.nx, 0.5, side.nz]);
    if (i > 0 && i < edges.length - 1) s.tri(corner(0, BEVEL, height), corner(i, BEVEL, height), corner(i + 1, BEVEL, height), top, [0, 1, 0]);
  }
}

function stones(s: Scene): void {
  s.floor([[-70, 70, 0x7d8a63]]);
  s.ring(42, 24, 1.5, 5, 0x7a9468);
  s.ring(55, 18, 4, 11, 0x8a9a94);
  for (const stone of STONES) drawStone(s, stone);
  s.scatter(34, 2.8, 11, (x, z) => s.rock(x, z, 0.25 + 0.6 * s.next(), 0x97988f));
  s.scatter(40, 2.6, 10, (x, z) => s.tuft(x, z, 0x6d8a4c));
  s.scatter(6, 9, 17, (x, z) => s.pine(x, z, 1.1 + 0.6 * s.next()));
}

function mountains(s: Scene): void {
  s.floor([[-70, 70, 0x8b9a78]], slopeFloor);
  const next = random(5);
  for (let row = 0; row < SLOPE_ROWS; row++) {
    const length = s.period / SLOPE_ROWS;
    for (let c = 0; c + 1 < SLOPE_COLUMNS.length; c++) {
      s.at(0, row * length, { kind: Kind.Strip });
      const [x0, x1] = [SLOPE_COLUMNS[c], SLOPE_COLUMNS[c + 1]];
      const [a, b, d, e] = [slopeNode(c, row), slopeNode(c + 1, row), slopeNode(c, row + 1), slopeNode(c + 1, row + 1)];
      const path = Math.abs(x0 + x1) < 3;
      const color = path ? mix(linear(0xb7a688), linear(0xa99a80), next()) : mix(linear(0x8fa06f), linear(0x9b9a88), next());
      s.tri([x0, a, 0], [x1, b, 0], [x0, d, length], color, [0, 1, 0]);
      s.tri([x1, e, length], [x1, b, 0], [x0, d, length], scale(color, 0.95), [0, 1, 0]);
    }
  }
  s.ring(40, 22, 4, 9, 0x7f8f8a, 0x7f8f8a, -5);
  s.ring(56, 26, 8, 19, 0x7f93a8, 0xffffff, -5);
  const ground = (x: number, z: number) => MOUNTAIN_PATH.height(x, z);
  s.scatter(26, 2.6, 11, (x, z) => s.rock(x, z, 0.25 + 0.75 * s.next(), 0x9a978e, ground(x, z)));
  s.scatter(13, 6, 13, (x, z) => s.pine(x, z, 0.9 + 0.6 * s.next(), ground(x, z) - 0.1));
  s.scatter(36, 1.8, 8, (x, z) => s.tuft(x, z, 0x7f9a55, { ground: ground(x, z) - 0.02 }));
  s.scatter(18, 1.7, 6, (x, z, i) => s.flower(x, z, i % 2 ? 0xffffff : 0x8a86e0, ground(x, z) - 0.02));
}

function water(s: Scene): void {
  // Islands with palms, boats and buoys; the surface itself is a mesh of its own.
  s.ring(57, 20, -1, 4.5, 0x6d9c86);
  for (const [x, z, size] of [[-34, -22, 1.25], [-19, -36, 1], [30, -30, 1.1], [-38, 14, 1]]) {
    s.at(x, z, { kind: Kind.Still, size });
    s.ball([0, -0.6, 0], [6.5, 1.8, 5], 0xecd79c);
    s.ball([-0.6, 0.2, 0], [4, 1.7, 3], 0x86ad5c);
    for (const [px, lean] of [[-1, -0.9], [1.5, 1]]) {
      s.tube([px, 1.2, 0], [px + lean, 5, 0], 0.2, 0.13, 4, 0x8a6a48);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        s.blade([px + lean, 5.1, 0], [px + lean + Math.cos(a) * 1.1 - Math.sin(a) * 0.4, 5.4, Math.sin(a) * 1.1 + Math.cos(a) * 0.4], [px + lean + Math.cos(a) * 2, 4.3, Math.sin(a) * 2], 0x4f8f4a);
      }
    }
  }
  s.scatter(4, 11, 17, (x, z, i) => {
    s.at(x, z, { block: 2, turn: 0.4 * (i - 1.5) });
    s.quad([-0.7, -0.2, -1.3], [-0.7, -0.2, 1.3], [-0.9, 0.7, 1.7], [-0.9, 0.7, -1.7], 0xd95f43, [-1, 0, 0]);
    s.quad([0.7, -0.2, -1.3], [0.7, -0.2, 1.3], [0.9, 0.7, 1.7], [0.9, 0.7, -1.7], 0xd95f43, [1, 0, 0]);
    s.quad([-0.7, -0.2, 1.3], [0.7, -0.2, 1.3], [0.9, 0.7, 1.7], [-0.9, 0.7, 1.7], 0xc4523a, [0, 0, 1]);
    s.quad([-0.7, -0.2, -1.3], [0.7, -0.2, -1.3], [0.9, 0.7, -1.7], [-0.9, 0.7, -1.7], 0xc4523a, [0, 0, -1]);
    s.quad([-0.9, 0.6, -1.7], [0.9, 0.6, -1.7], [0.9, 0.6, 1.7], [-0.9, 0.6, 1.7], 0xb98a5c, [0, 1, 0]);
    s.tube([0, 0.5, 0.2], [0, 4.4, 0.2], 0.06, 0.04, 4, 0x7a5a3c);
    s.blade([0, 4.3, 0.1], [0, 1, 0.1], [0, 1, -1.8], 0xfff8ea);
    s.blade([0, 3.8, 0.3], [0, 1, 0.3], [0, 1, 1.5], i % 2 ? 0xf4c63d : 0x9fd0e6);
  });
  s.scatter(7, 4.2, 8, (x, z, i) => {
    s.at(x, z, { block: 0.4 });
    const color = i % 2 ? 0xe2503c : 0xf4c63d;
    s.tube([0, -0.2, 0], [0, 0.45, 0], 0.42, 0.32, 7, color);
    s.tube([0, 0.45, 0], [0, 1.15, 0], 0.32, 0.07, 7, 0xffffff, true);
    s.glow = 1;
    s.ball([0, 1.22, 0], [0.11, 0.11, 0.11], 0xffe9a0);
    s.glow = 0;
  });
  s.scatter(10, 6, 15, (x, z) => {
    // Gulls resting on the water.
    s.at(x, z, { turn: s.next() * 6 });
    s.ball([0, 0.1, 0], [0.17, 0.13, 0.3], 0xffffff);
    s.ball([0, 0.33, 0.24], [0.09, 0.1, 0.1], 0xffffff);
    s.tube([0, 0.32, 0.31], [0, 0.3, 0.46], 0.035, 0, 3, 0xf0a030);
  });
}

function underwater(s: Scene): void {
  s.floor([[-70, 70, 0xd9cc98]]);
  s.ring(27, 22, 1, 5, 0x5f8f96);
  s.scatter(26, 2.6, 13, (x, z, i) => {
    // Kelp sways in the current.
    s.at(x, z, { sway: 0.13, block: 0.4, turn: s.next() * 6, size: 0.8 + 0.7 * s.next() });
    const color = i % 3 ? 0x4c9a5c : 0x7fae4a;
    for (const [dx, h] of [[0, 3], [0.3, 2.2], [-0.28, 1.7]]) {
      s.blade([dx - 0.1, 0, 0], [dx + 0.1, 0, 0.03], [dx + 0.13, h * 0.55, 0.12], color);
      s.blade([dx - 0.12, h * 0.5, 0.02], [dx + 0.13, h * 0.55, 0.12], [dx, h, 0], color);
      s.blade([dx - 0.1, 0, 0], [dx + 0.13, h * 0.55, 0.12], [dx - 0.12, h * 0.5, 0.02], color);
    }
  });
  s.scatter(15, 2.7, 11, (x, z, i) => {
    s.at(x, z, { size: 0.7 + 0.8 * s.next(), turn: s.next() * 6, block: 0.6 });
    const color = [0xf0785f, 0xe58ab8, 0xf2b04a, 0xb983d6][i % 4];
    if (i % 2) {
      s.ball([0, 0.25, 0], [0.55, 0.42, 0.55], color);
      return;
    }
    s.tube([0, 0, 0], [0, 0.6, 0], 0.13, 0.11, 5, color);
    for (const [ax, az] of [[0.5, 0.1], [-0.4, 0.3], [0, -0.45]]) s.tube([0, 0.45, 0], [ax, 1.15, az], 0.1, 0.07, 4, color, true);
  });
  s.scatter(20, 1.8, 12, (x, z) => s.rock(x, z, 0.25 + 0.6 * s.next(), 0x8c9a94));
  s.scatter(7, 1.7, 5, (x, z, i) => {
    // Starfish.
    s.at(x, z, { turn: s.next() * 6, size: 0.9 });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const p = (angle: number, r: number, y: number): [number, number, number] => [Math.cos(angle) * r, y, Math.sin(angle) * r];
      s.tri([0, 0.08, 0], p(a - 0.5, 0.12, 0.02), p(a, 0.32, 0.02), i % 2 ? 0xf08a4a : 0xe0566a, [0, 1, 0]);
      s.tri([0, 0.08, 0], p(a + 0.5, 0.12, 0.02), p(a, 0.32, 0.02), i % 2 ? 0xf08a4a : 0xe0566a, [0, 1, 0]);
    }
  });
  s.scatter(20, 3.6, 13, (x, z, i) => {
    s.at(x, z, { kind: Kind.Swimmer, block: 0.5, ground: 0.7 + 3.4 * s.next(), size: 0.7 + 0.6 * s.next(), sway: 0.05 });
    const color = [0xffa63d, 0x4fb0e6, 0xf6e05a, 0xf47c9a][i % 4];
    s.ball([0, 0, 0], [0.1, 0.2, 0.34], color);
    s.blade([0, 0, -0.28], [0, 0.2, -0.56], [0, -0.2, -0.56], color);
    s.blade([0, 0.15, 0.1], [0, 0.32, -0.12], [0, 0.12, -0.2], 0xffffff);
  });
}

function city(s: Scene): void {
  const [road, walk, lawn] = [0x8f949a, 0xc9c6bd, 0x9db080];
  s.floor([[-70, -6.4, lawn], [-6.4, -3.6, walk], [-3.6, 3.6, road], [3.6, 6.4, walk], [6.4, 70, lawn]]);
  for (let i = 0; i < 16; i++) {
    s.at(0, (i / 16 - 0.5) * s.period, { kind: Kind.Strip });
    s.quad([-0.09, 0.012, -0.8], [0.09, 0.012, -0.8], [0.09, 0.012, 0.8], [-0.09, 0.012, 0.8], 0xf4f2ea, [0, 1, 0]);
  }
  // Skyline.
  for (let i = 0; i < 34; i++) {
    const angle = (i / 34) * Math.PI * 2;
    s.at(Math.sin(angle) * 50, Math.cos(angle) * 50, { kind: Kind.Still, turn: angle });
    const [w, h] = [3 + 3 * s.next(), 5 + 11 * s.next() ** 2];
    const color = [0x9fb0bf, 0xb3b8c4, 0xa7b9bd][i % 3];
    s.quad([-w, -1, 0], [w, -1, 0], [w, h, 0], [-w, h, 0], color, [0, 0, -1]);
    s.glow = 1;
    for (let k = 0; k < 3; k++) {
      const [x, y] = [(s.next() - 0.5) * w * 1.5, 1.5 + (h - 2.5) * s.next()];
      s.quad([x - 0.3, y, -0.1], [x + 0.3, y, -0.1], [x + 0.3, y + 0.8, -0.1], [x - 0.3, y + 0.8, -0.1], 0xdfe6e6, [0, 0, -1]);
    }
    s.glow = 0;
  }
  const houses = 6;
  for (let i = 0; i < houses * 2; i++) {
    const side = i % 2 ? 1 : -1;
    const z = ((Math.floor(i / 2) + (side > 0 ? 0.5 : 0.1)) / houses - 0.5) * s.period;
    s.at(side * 10.2, z, { block: 3.6, turn: side > 0 ? Math.PI : 0 });
    const h = 4.6 + 1.5 * Math.floor(3 * s.next());
    const paint = [0xe9b48a, 0xe6d3a0, 0xa9c7c2, 0xd99a8c, 0xb9bfdc, 0xd8e0c0][i % 6];
    s.box([-2.4, 0, -3.1], [2.4, h, 3.1], paint, '-y +y');
    // Pitched roof along the street.
    s.quad([2.7, h - 0.05, -3.3], [2.7, h - 0.05, 3.3], [0, h + 1.7, 3.3], [0, h + 1.7, -3.3], 0xa85842, [1, 1, 0]);
    s.quad([-2.7, h - 0.05, -3.3], [-2.7, h - 0.05, 3.3], [0, h + 1.7, 3.3], [0, h + 1.7, -3.3], 0xa85842, [-1, 1, 0]);
    s.tri([2.4, h, 3.1], [-2.4, h, 3.1], [0, h + 1.6, 3.1], paint, [0, 0, 1]);
    s.tri([2.4, h, -3.1], [-2.4, h, -3.1], [0, h + 1.6, -3.1], paint, [0, 0, -1]);
    s.quad([2.42, 0, -0.5], [2.42, 0, 0.5], [2.42, 1.9, 0.5], [2.42, 1.9, -0.5], 0x6b4a38, [1, 0, 0]);
    for (let floor = 0; floor * 1.5 + 2 < h; floor++) {
      for (const wz of [-2.2, 0, 2.2]) {
        const y = 0.9 + floor * 1.5;
        if (floor === 0 && wz === 0) continue;
        s.glow = s.next() < 0.7 ? 1 : 0.1;
        s.quad([2.42, y, wz - 0.45], [2.42, y, wz + 0.45], [2.42, y + 0.95, wz + 0.45], [2.42, y + 0.95, wz - 0.45], 0xcfe4ea, [1, 0, 0]);
        s.glow = 0;
      }
    }
  }
  s.scatter(8, 4.3, 4.3, (x, z) => {
    s.at(x, z, { block: 0.3, turn: x > 0 ? Math.PI : 0 });
    s.tube([0, 0, 0], [0, 3.8, 0], 0.09, 0.06, 5, 0x4c5a60);
    s.box([-0.05, 3.7, -0.06], [0.9, 3.8, 0.06], 0x4c5a60);
    s.glow = 1;
    s.ball([0.85, 3.6, 0], [0.24, 0.17, 0.2], 0xfff2c4);
    s.glow = 0;
  });
  s.scatter(5, 5.6, 5.8, (x, z) => s.tree(x, z + 2, 0.75, 0x7da457));
  s.scatter(6, 3.1, 3.2, (x, z, i) => {
    // Parked cars, small beside the animal.
    s.at(x, z + 3, { block: 0.9, turn: x > 0 ? 0 : Math.PI });
    const paint = [0xd9503f, 0x3f87b8, 0xf2c14a, 0x6aa56a][i % 4];
    s.box([-0.55, 0.2, -1.2], [0.55, 0.68, 1.2], paint);
    s.box([-0.48, 0.68, -0.75], [0.48, 1.12, 0.5], 0xcfe0e6, '-y +y');
    s.box([-0.48, 1.12, -0.75], [0.48, 1.17, 0.5], paint);
    for (const wz of [-0.75, 0.75]) for (const wx of [-0.56, 0.56]) s.tube([wx * 0.8, 0.22, wz], [wx * 1.04, 0.22, wz], 0.22, 0.22, 7, 0x2f3438, true);
  });
}

/** Walls of a room, seen only from inside, with real openings in place of windows. */
function room(s: Scene, half: number, height: number, segment: number, look: { wall: number; low: number; frame: number; ceiling: number; window: readonly [number, number, number] }): void {
  const end = s.period / 2 - segment / 2;
  const count = Math.round(s.period / segment);
  const [sill, top, width] = look.window;
  for (const side of [-1, 1]) {
    const inwards = [-side, 0, 0] as const;
    for (let i = 0; i < count; i++) {
      s.at(side * half, (i + 0.5) * segment, { kind: Kind.Strip });
      const panel = (z0: number, z1: number, y0: number, y1: number, color: number, x = 0) => s.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], color, inwards);
      const [a, w] = [segment / 2, width / 2];
      panel(-a, a, 0, sill * 0.75, look.low);
      panel(-a, a, sill * 0.75, sill, look.wall);
      panel(-a, a, top, height, look.wall);
      panel(-a, -w, sill, top, look.wall);
      panel(w, a, sill, top, look.wall);
      const f = -side * 0.06;
      panel(-w - 0.14, w + 0.14, sill - 0.14, sill, look.frame, f);
      panel(-w - 0.14, w + 0.14, top, top + 0.14, look.frame, f);
      for (const z of [-w - 0.14, -0.05, w]) panel(z, z + (z === -0.05 ? 0.1 : 0.14), sill, top, look.frame, f);
      panel(-w, w, (sill + top) / 2 - 0.05, (sill + top) / 2 + 0.05, look.frame, f);
    }
  }
  s.at(0, 0, { kind: Kind.Still });
  for (const side of [-1, 1]) {
    s.quad([-half, 0, side * end], [half, 0, side * end], [half, sill * 0.75, side * end], [-half, sill * 0.75, side * end], look.low, [0, 0, -side]);
    s.quad([-half, sill * 0.75, side * end], [half, sill * 0.75, side * end], [half, height, side * end], [-half, height, side * end], look.wall, [0, 0, -side]);
  }
  s.quad([-half, height, -end], [half, height, -end], [half, height, end], [-half, height, end], look.ceiling, [0, -1, 0]);
}

function stable(s: Scene): void {
  const [half, height] = [8.5, 6.4];
  s.floor([[-70, -half, 0x9fbf6c], [-half, half, 0xd3b06c], [half, 70, 0x9fbf6c]]);
  room(s, half, height, 5, { wall: 0xa9764a, low: 0x8a5d3b, frame: 0x6b452c, ceiling: 0x7d5638, window: [2, 4, 1.9] });
  for (let i = 0; i < 6; i++) {
    const z = i * 5;
    // Beams and posts between the windows.
    s.at(0, z, { kind: Kind.Strip });
    s.box([-half, height - 0.5, -0.17], [half, height, 0.17], 0x6b452c, '+y -x +x');
    for (const side of [-1, 1]) {
      s.at(side * (half - 0.2), z, { block: 0.6 });
      s.box([-0.18, 0, -0.2], [0.18, height, 0.2], 0x6b452c, '-y +y');
      s.at(side * (half - 1.7), z, { block: 1.7 });
      for (const y of [0.35, 0.95, 1.55]) s.box([-1.5, y, -0.06], [1.5, y + 0.3, 0.06], 0x93663f, '');
      s.box([-1.62, 0, -0.1], [-1.42, 2, 0.1], 0x6b452c);
    }
    if (i % 2) continue;
    s.at((i % 4 ? 1 : -1) * 3.6, z + 1, { block: 0.4 });
    s.tube([0, height - 0.5, 0], [0, 4.6, 0], 0.02, 0.02, 3, 0x4a3526);
    s.glow = 1;
    s.ball([0, 4.45, 0], [0.2, 0.26, 0.2], 0xffe2a0);
    s.glow = 0;
  }
  s.scatter(9, 5.6, 7.2, (x, z, i) => {
    s.at(x, z, { block: 0.9, turn: s.next() });
    if (i % 3 === 2) {
      s.tube([0, 0, 0], [0, 0.62, 0], 0.32, 0.4, 7, 0x7f9aa6);
      s.tube([0, 0.5, 0], [0, 0.52, 0], 0.36, 0.36, 7, 0x6fb6d6, true);
      return;
    }
    s.box([-0.75, 0, -0.45], [0.75, 0.75, 0.45], 0xe3bf5c);
    s.box([-0.5, 0, -0.46], [-0.42, 0.76, 0.46], 0xa57c38);
    s.box([0.42, 0, -0.46], [0.5, 0.76, 0.46], 0xa57c38);
    if (i % 2) s.box([-0.6, 0.75, -0.4], [0.7, 1.4, 0.42], 0xdcb550);
  });
  s.scatter(80, 0.2, 7, (x, z) => {
    s.at(x, z, { turn: s.next() * 6, size: 0.7 + 0.6 * s.next() });
    s.quad([-0.25, 0.015, -0.015], [0.25, 0.015, -0.015], [0.25, 0.04, 0.02], [-0.25, 0.015, 0.02], 0xf0d389, [0, 1, 0]);
  });
}

function apartment(s: Scene): void {
  const [half, height] = [8.5, 6.6];
  s.floor([[-70, -half, 0x9fbf6c], [-half, half, 0xc69a6b], [half, 70, 0x9fbf6c]]);
  room(s, half, height, 5, { wall: 0xf1dfc2, low: 0xcfe0d2, frame: 0xffffff, ceiling: 0xfaf6ec, window: [2, 4.6, 2.4] });
  for (let i = 0; i < 30; i++) {
    // Seams of the boards and stripes of the runner.
    s.at(0, i, { kind: Kind.Strip });
    const row = i % 2 ? 0.5 : -0.4;
    for (const x of [-6.6, -5, -3.6, 3.6, 5, 6.6]) s.quad([x + row, 0.01, 0], [x + row + 0.03, 0.01, 0], [x + row + 0.03, 0.01, 1], [x + row, 0.01, 1], 0xa87c50, [0, 1, 0]);
    s.quad([-2.3, 0.014, 0], [2.3, 0.014, 0], [2.3, 0.014, 1], [-2.3, 0.014, 1], [0x5f8f9a, 0x6f9da6, 0x5f8f9a, 0xe4d5b0, 0xd08a62, 0xe4d5b0][i % 6], [0, 1, 0]);
  }
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    s.at(side * (half - 0.75), Math.floor(i / 2) * 5 + (i % 2 ? 0 : 0.02), { block: 1.3, turn: side > 0 ? Math.PI : 0 });
    const what = (Math.floor(i / 2) + (i % 2) * 2) % 4;
    if (what === 0) {
      // Sofa with cushions.
      const paint = side > 0 ? 0xd9705a : 0x5f86b0;
      s.box([-0.7, 0.15, -1.5], [0.7, 0.72, 1.5], paint);
      s.box([-0.7, 0.72, -1.5], [-0.28, 1.6, 1.5], paint);
      for (const z of [-1.7, 1.45]) s.box([-0.7, 0.1, z], [0.7, 1.05, z + 0.27], paint);
      s.box([-0.25, 0.75, -0.9], [0.05, 1.25, -0.35], 0xf4d27a, '');
    } else if (what === 1) {
      // Shelf with books.
      s.box([-0.6, 0, -1.1], [-0.1, 4, 1.1], 0x9a6f49);
      for (let shelf = 0; shelf < 4; shelf++) {
        const y = 0.3 + shelf * 0.95;
        for (let k = 0; k < 4; k++) s.box([-0.1, y, -0.95 + k * 0.48], [0.06, y + 0.45 + 0.15 * s.next(), -0.62 + k * 0.48], [0xd9503f, 0x3f87b8, 0xf2c14a, 0x6aa56a, 0x8f7fd6][(k + shelf) % 5], '-y -x');
      }
    } else if (what === 2) {
      // Pot plant.
      s.tube([0, 0, 0], [0, 0.75, 0], 0.32, 0.45, 7, 0xd07a4f);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        const [c, n] = [Math.cos(a), Math.sin(a)];
        s.blade([-n * 0.2 + c * 0.35, 1.9, c * 0.2 + n * 0.35], [c * 0.8, 2.7 - 0.3 * (k % 2), n * 0.8], [n * 0.2 + c * 0.35, 1.9, -c * 0.2 + n * 0.35], 0x5c9a5a);
        s.blade([-n * 0.2 + c * 0.35, 1.9, c * 0.2 + n * 0.35], [n * 0.2 + c * 0.35, 1.9, -c * 0.2 + n * 0.35], [0, 0.7, 0], 0x4f8a50);
      }
    } else {
      // Floor lamp.
      s.tube([0, 0, 0], [0, 0.08, 0], 0.4, 0.36, 8, 0x4f4a45, true);
      s.tube([0, 0, 0], [0, 2.8, 0], 0.05, 0.05, 4, 0x4f4a45);
      s.glow = 0.9;
      s.tube([0, 2.6, 0], [0, 3.35, 0], 0.62, 0.36, 8, 0xffe6ac, true);
      s.glow = 0;
    }
  }
  for (const side of [-1, 1]) {
    s.at(0, 0, { kind: Kind.Still });
    // Pictures on both end walls.
    const z = side * (s.period / 2 - 2.5 - 0.06);
    s.quad([-1.9, 2.3, z], [1.9, 2.3, z], [1.9, 4.9, z], [-1.9, 4.9, z], 0x8a5d3b, [0, 0, -side]);
    s.quad([-1.7, 2.5, z - side * 0.02], [1.7, 2.5, z - side * 0.02], [1.7, 4.7, z - side * 0.02], [-1.7, 4.7, z - side * 0.02], side > 0 ? 0xf4c98a : 0x9fd0e6, [0, 0, -side]);
    s.tri([-1.7, 2.5, z - side * 0.04], [1.7, 2.5, z - side * 0.04], [0.4, 3.9, z - side * 0.04], 0x6f9a72, [0, 0, -side]);
  }
}

const DRAWINGS: Record<Exclude<Backdrop, 'plain'>, { draw(s: Scene): void; terrain: Terrain; period?: number; walls?: number }> = {
  meadow: { draw: meadow, terrain: LAND },
  steppe: { draw: steppe, terrain: LAND },
  desert: { draw: desert, terrain: LAND },
  stones: { draw: stones, terrain: STEPPING_STONES },
  mountains: { draw: mountains, terrain: MOUNTAIN_PATH },
  water: { draw: water, terrain: SEA },
  underwater: { draw: underwater, terrain: SEABED },
  city: { draw: city, terrain: LAND },
  stable: { draw: stable, terrain: LAND, period: 30, walls: 8.5 },
  apartment: { draw: apartment, terrain: LAND, period: 30, walls: 8.5 },
};

export const terrainOf = (backdrop: Backdrop): Terrain => (backdrop === 'plain' ? LEVEL : DRAWINGS[backdrop].terrain);

export function buildLandscape(backdrop: Backdrop, high: boolean): Landscape {
  if (backdrop === 'plain') return { terrain: LEVEL, mesh: null, period: LEVEL.period, walls: 0 };
  const { draw, terrain, period = terrain.period, walls = 0 } = DRAWINGS[backdrop];
  const scene = new Scene(random(backdrop.length * 7919 + backdrop.charCodeAt(1)), high, period);
  draw(scene);
  return { terrain, mesh: scene.build(), period, walls };
}
