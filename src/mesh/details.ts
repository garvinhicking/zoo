import type { TeethDef, Vec3 } from '../catalog';
import { placeOnPart, type Skeleton } from '../skeleton/build';
import { linearRgb } from './colors';
import { faceFactor, type CreatureMesh } from './surfaceNets';

/** Eyes, tusks, nails and hair: rigid pieces, each vertex follows one bone. */
export interface DetailMesh {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  /** 0 matte like skin or hair, 1 wet like an eye. */
  gloss: Float32Array;
  bones: Uint8Array;
  indices: Uint32Array;
}

/** How deep the eyeball sits in the head, relative to its radius. */
const EYE_DEPTH = 0.7;
const GLOSS = { eye: 1, lid: 0.05, stud: 0.45, tube: 0.4, tooth: 0.7, tongue: 0.5 };
const PUPIL = 0x050404;
const SCLERA = 0xd9cfc0;

/**
 * Builds all details and moves the eyelid bones into the centre of their
 * eyeballs, because the position on the skin depends on the mesh resolution.
 */
export function buildDetails(skeleton: Skeleton, mesh: CreatureMesh, segments: number, cell = 0): DetailMesh {
  // A coarse muzzle is slightly slimmer than its shapes, so the teeth move inwards.
  const inset = Math.max(0, cell * faceFactor(cell) - 0.03) * 0.55;
  const out = new Writer();
  for (const placed of skeleton.details) {
    const { detail, slot, scale, side } = placed;
    const bone = skeleton.bones.findIndex((b) => b.name === `${slot}.${detail.bone}`);
    const inside = detail.kind === 'teeth' || (detail.kind === 'tube' && detail.gum);
    const place = (p: Vec3): Vec3 =>
      placeOnPart(placed, inside ? [p[0] - Math.sign(p[0]) * Math.min(Math.abs(p[0]) * 0.4, inset), p[1], p[2] - inset] : p);
    if (detail.kind === 'tube') {
      out.tube(detail.points.map(place), detail.radii.map((r) => r * scale), segments, linearRgb(detail.color), bone);
      continue;
    }
    if (detail.kind === 'teeth') {
      const color = linearRgb(detail.color);
      // Few triangles: rows of small teeth become one notched ridge.
      if (segments < 12 && detail.shape !== 'canine') out.ridge(detail, place, scale, color, bone);
      else for (const tooth of toothPositions(detail)) out.tooth(detail, tooth, place, scale, color, bone, segments);
      continue;
    }
    if (detail.kind === 'tongue') {
      const chain = detail.bones.map((name) => skeleton.bones.findIndex((b) => b.name === `${slot}.${name}`));
      const rings = detail.points.map(place);
      const ringBones = rings.map(([, , z]) => chain.reduce((best, b) => (skeleton.bones[b].rest[2] <= z + 1e-6 ? b : best), chain[0]));
      out.tongue(rings, detail.widths.map((w) => w * scale), detail.thickness * scale, segments, linearRgb(detail.color), ringBones);
      continue;
    }
    const yaw = ((detail.yaw * Math.PI) / 180) * side;
    const skin = pushToSkin(mesh, place(detail.from), yaw);
    if (detail.kind === 'stud') {
      const radii = detail.radii.map((r) => r * scale) as unknown as Vec3;
      out.ellipsoid(skin, radii, yaw, segments, () => linearRgb(detail.color), bone, GLOSS.stud);
      continue;
    }
    const radius = detail.radius * scale;
    const center: Vec3 = [skin[0] - Math.sin(yaw) * radius * EYE_DEPTH, skin[1], skin[2] - Math.cos(yaw) * radius * EYE_DEPTH];
    const iris = linearRgb(detail.color);
    const pupil = linearRgb(PUPIL);
    const sclera = linearRgb(SCLERA);
    out.ellipsoid(center, [radius, radius, radius], yaw, Math.max(segments, 12), (a) => (a < 0.42 ? pupil : a < 0.95 ? iris : sclera), bone, GLOSS.eye);
    const lid = skeleton.bones.findIndex((b) => b.name === `${slot}.${detail.lidBone}`);
    const lidColor = linearRgb(detail.lidColor);
    const r = radius * 1.07;
    out.ellipsoid(center, [r, r, r], yaw, Math.max(segments, 12), () => lidColor, lid, GLOSS.lid, Math.PI / 2);
    skeleton.bones[lid].rest = center;
  }
  return out.finish();
}

export interface ToothPosition {
  root: Vec3;
  /** Direction of the tooth row at this place, in the horizontal plane. */
  along: readonly [number, number];
}

/** Spreads the teeth evenly along their curve, in part coordinates. */
export function toothPositions({ along, count }: TeethDef): ToothPosition[] {
  const lengths = along.slice(1).map((p, i) => Math.hypot(p[0] - along[i][0], p[2] - along[i][2]));
  const total = lengths.reduce((a, b) => a + b, 0);
  return Array.from({ length: count }, (_, k) => {
    let left = (total * (k + 0.5)) / count;
    let i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    const [a, b] = [along[i], along[i + 1]];
    const t = lengths[i] > 0 ? left / lengths[i] : 0;
    const direction: [number, number] = lengths[i] > 0 ? [(b[0] - a[0]) / lengths[i], (b[2] - a[2]) / lengths[i]] : [1, 0];
    return { root: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], along: direction };
  });
}

/** Cross-section of a tooth from root to tip: height and width factors. */
const TOOTH_PROFILE: Record<TeethDef['shape'], readonly (readonly [number, number])[]> = {
  incisor: [[0, 0.85], [0.55, 1], [0.92, 0.8], [1, 0.25]],
  canine: [[0, 1], [0.35, 0.9], [0.7, 0.55], [1, 0.06]],
  molar: [[0, 0.95], [0.5, 1], [0.8, 0.6], [1, 0.12]],
};

/** Follows a horizontal ray from inside the body to where it leaves the mesh. */
function pushToSkin({ positions: p, indices }: CreatureMesh, from: Vec3, yaw: number): Vec3 {
  const dx = Math.sin(yaw);
  const dz = Math.cos(yaw);
  // In this frame the ray points along `depth`, so the test becomes two-dimensional.
  const side = (v: number) => (p[v] - from[0]) * dz - (p[v + 2] - from[2]) * dx;
  const depth = (v: number) => (p[v] - from[0]) * dx + (p[v + 2] - from[2]) * dz;
  let best = Infinity;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    const [ay, by, cy] = [p[a + 1] - from[1], p[b + 1] - from[1], p[c + 1] - from[1]];
    if ((ay > 0 && by > 0 && cy > 0) || (ay < 0 && by < 0 && cy < 0)) continue;
    const [ax, bx, cx] = [side(a), side(b), side(c)];
    const wa = bx * cy - cx * by;
    const wb = cx * ay - ax * cy;
    const wc = ax * by - bx * ay;
    if ((wa < 0 || wb < 0 || wc < 0) && (wa > 0 || wb > 0 || wc > 0)) continue;
    const sum = wa + wb + wc;
    if (sum === 0) continue;
    const t = (wa * depth(a) + wb * depth(b) + wc * depth(c)) / sum;
    if (t >= 0 && t < best) best = t;
  }
  const t = best === Infinity ? 0 : best;
  return [from[0] + dx * t, from[1], from[2] + dz * t];
}

class Writer {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly bones: number[] = [];
  private readonly gloss: number[] = [];
  private readonly indices: number[] = [];

  /** Ellipsoid whose pole points along `yaw`; the colour depends on the angle from the pole. */
  ellipsoid(
    center: Vec3, radii: Vec3, yaw: number, segments: number,
    color: (angle: number) => readonly number[], bone: number, gloss: number, maxAngle = Math.PI,
  ): void {
    const rings = Math.max(4, Math.round((segments * maxAngle) / Math.PI));
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const start = this.bones.length;
    for (let i = 0; i <= rings; i++) {
      const angle = (i / rings) * maxAngle;
      for (let j = 0; j <= segments; j++) {
        const around = (j / segments) * Math.PI * 2;
        const x = Math.sin(angle) * Math.cos(around);
        const y = Math.sin(angle) * Math.sin(around);
        const z = Math.cos(angle);
        const p = [x * radii[0], y * radii[1], z * radii[2]];
        const n = [x / radii[0], y / radii[1], z / radii[2]];
        const len = Math.hypot(n[0], n[1], n[2]);
        this.vertex(
          [center[0] + p[0] * c + p[2] * s, center[1] + p[1], center[2] - p[0] * s + p[2] * c],
          [(n[0] * c + n[2] * s) / len, n[1] / len, (-n[0] * s + n[2] * c) / len],
          color(angle), bone, gloss,
        );
      }
    }
    this.grid(start, rings, segments);
  }

  /** Tapered tube with open ends; they are hidden inside the body or end in a point. */
  tube(points: Vec3[], radii: number[], segments: number, color: readonly number[], bone: number): void {
    const around = Math.max(5, Math.round(segments / 2));
    const start = this.bones.length;
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(points.length - 1, i + 1)];
      const t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const u = unit(Math.abs(t[0]) < 0.9 ? [0, t[2], -t[1]] : [t[1], -t[0], 0]);
      const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
      for (let j = 0; j <= around; j++) {
        const angle = (j / around) * Math.PI * 2;
        const n = u.map((e, k) => e * Math.cos(angle) + v[k] * Math.sin(angle));
        this.vertex([p[0] + n[0] * radii[i], p[1] + n[1] * radii[i], p[2] + n[2] * radii[i]], n, color, bone, GLOSS.tube);
      }
    });
    this.grid(start, points.length - 1, around, true);
  }

  tooth(
    { length, radii, shape }: TeethDef, { root, along: [ax, az] }: ToothPosition, place: (p: Vec3) => Vec3,
    scale: number, color: readonly number[], bone: number, segments: number,
  ): void {
    const around = shape === 'canine' ? Math.max(5, Math.round(segments / 3)) : 6;
    const profile = TOOTH_PROFILE[shape];
    const start = this.bones.length;
    for (const [height, width] of profile) {
      // Canines curve backwards like a hook.
      const back = shape === 'canine' ? -0.22 * Math.abs(length) * height * height : 0;
      for (let j = 0; j <= around; j++) {
        const angle = (j / around) * Math.PI * 2;
        const u = Math.cos(angle) * radii[0] * width;
        const v = Math.sin(angle) * radii[1] * width;
        const p = place([root[0] + u * ax - v * az, root[1] + length * height, root[2] + u * az + v * ax + back]);
        const center = place([root[0], root[1] + length * height * 0.8, root[2] + back]);
        this.vertex(p, unit([p[0] - center[0], p[1] - center[1], p[2] - center[2]]), color, bone, GLOSS.tooth);
      }
    }
    this.grid(start, profile.length - 1, around, length < 0 === scale > 0);
  }

  /** Strip with one notch per tooth, visible from both sides. */
  ridge(teeth: TeethDef, place: (p: Vec3) => Vec3, scale: number, color: readonly number[], bone: number): void {
    const depth = teeth.radii[1];
    for (const { root, along: [ax, az] } of toothPositions(teeth)) {
      const half = teeth.radii[0];
      const start = this.bones.length;
      // A flat pyramid with four sides per tooth.
      const corners: [number, number, number][] = [[-half, 0, -depth], [half, 0, -depth], [half, 0, depth], [-half, 0, depth], [0, teeth.length, 0]];
      const center = place([root[0], root[1] + teeth.length * 0.3, root[2]]);
      for (const [u, h, v] of corners) {
        const p = place([root[0] + u * ax - v * az, root[1] + h, root[2] + u * az + v * ax]);
        this.vertex(p, unit([p[0] - center[0], p[1] - center[1], p[2] - center[2]]), color, bone, GLOSS.tooth);
      }
      const flip = teeth.length < 0 === scale > 0;
      for (let k = 0; k < 4; k++) {
        const [a, b] = [start + k, start + ((k + 1) % 4)];
        if (flip) this.indices.push(a, b, start + 4);
        else this.indices.push(b, a, start + 4);
      }
    }
  }

  tongue(rings: Vec3[], widths: number[], thickness: number, segments: number, color: readonly number[], bones: number[]): void {
    const around = Math.max(8, Math.round(segments * 0.8));
    const start = this.bones.length;
    rings.forEach((p, i) => {
      const a = rings[Math.max(0, i - 1)];
      const b = rings[Math.min(rings.length - 1, i + 1)];
      const t = unit([0, b[1] - a[1], b[2] - a[2]]);
      const up = [0, t[2], -t[1]];
      const thin = i === rings.length - 1 ? thickness * 0.3 : thickness;
      for (let j = 0; j <= around; j++) {
        const angle = (j / around) * Math.PI * 2;
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        // A groove runs along the middle of the upper side.
        const lift = s > 0 ? s * thin * (1 - 0.45 * (1 - c * c) ** 4) : s * thin;
        const n = unit([c / widths[i], (s / thin) * up[1], (s / thin) * up[2]]);
        this.vertex([p[0] + c * widths[i], p[1] + lift * up[1], p[2] + lift * up[2]], n, color, bones[i], GLOSS.tongue);
      }
    });
    this.grid(start, rings.length - 1, around);
  }

  finish(): DetailMesh {
    return {
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      colors: new Float32Array(this.colors),
      gloss: new Float32Array(this.gloss),
      bones: new Uint8Array(this.bones),
      indices: new Uint32Array(this.indices),
    };
  }

  private vertex(p: readonly number[], n: readonly number[], color: readonly number[], bone: number, gloss: number): void {
    this.positions.push(p[0], p[1], p[2]);
    this.normals.push(n[0], n[1], n[2]);
    this.colors.push(color[0], color[1], color[2]);
    this.bones.push(bone);
    this.gloss.push(gloss);
  }

  private grid(start: number, rows: number, columns: number, flip = false): void {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < columns; j++) {
        const a = start + i * (columns + 1) + j;
        const b = a + columns + 1;
        if (flip) this.indices.push(a, a + 1, b, b, a + 1, b + 1);
        else this.indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
}

function unit(v: number[]): number[] {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return v.map((e) => e / length);
}
