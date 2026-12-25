import type { Vec3 } from '../catalog';
import type { Skeleton } from '../skeleton/build';
import { linearRgb } from './colors';
import type { CreatureMesh } from './surfaceNets';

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
const GLOSS = { eye: 1, lid: 0.05, stud: 0.45, tube: 0.4 };
const PUPIL = 0x050404;
const SCLERA = 0xd9cfc0;

/**
 * Builds all details and moves the eyelid bones into the centre of their
 * eyeballs, because the position on the skin depends on the mesh resolution.
 */
export function buildDetails(skeleton: Skeleton, mesh: CreatureMesh, segments: number): DetailMesh {
  const out = new Writer();
  for (const { detail, slot, origin, scale, side } of skeleton.details) {
    const bone = skeleton.bones.findIndex((b) => b.name === `${slot}.${detail.bone}`);
    const place = (p: Vec3): Vec3 => [origin[0] + p[0] * scale * side, origin[1] + p[1] * scale, origin[2] + p[2] * scale];
    if (detail.kind === 'tube') {
      out.tube(detail.points.map(place), detail.radii.map((r) => r * scale), segments, linearRgb(detail.color), bone);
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
