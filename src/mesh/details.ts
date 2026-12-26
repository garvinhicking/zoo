import { isFootSlot, legOf, type DetailDef, type TeethDef, type LegSlot, type Vec3 } from '../catalog';
import { boneName, placeOnPart, type Skeleton } from '../skeleton/build';
import { toRadius } from '../skeleton/frame';
import { linearRgb } from './colors';
import { cornersOf, type Lock } from './hair';
import { faceFactor, type CreatureMesh } from './surfaceNets';

/** Eyes, tusks, nails, tongue and hair. */
export interface DetailMesh {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  /** 0 matte like skin, 1 wet like an eye; hair: -1 to -2 from one side of a lock to the other. */
  gloss: Float32Array;
  /** Bone that each vertex follows most. */
  bones: Uint8Array;
  /** All bones, four per vertex. */
  boneIndices: Uint8Array;
  boneWeights: Float32Array;
  /** Hair only: metres by which a pull of 1 moves it, region that pulls, phase of its drifting, distance to the skin. */
  hair: Float32Array;
  /** Direction away from the skin below the hair. */
  guard: Float32Array;
  /** Share that follows the springs of belly and loose skin, like the skin at the root of the hair. */
  sway: Float32Array;
  indices: Uint32Array;
}

/** How deep the eyeball sits in the head, relative to its radius. */
const EYE_DEPTH = 0.7;
const GLOSS = { eye: 1, lid: 0.05, stud: 0.45, tube: 0.4, tooth: 0.7, tongue: 0.5, sheet: 0.2, limb: 0, hoof: 0.35 };
const PUPIL = 0x050404;
const SCLERA = 0xd9cfc0;
/** Where the white spot of an eye with `glint` sits: this far towards the front and this far up, in radians. */
const GLINT_TURN = 0.45;
const GLINT_RISE = 0.16;

/**
 * Builds all details and moves the eyelid bones into the centre of their
 * eyeballs, because the position on the skin depends on the mesh resolution.
 * `grow` provides the hair, knowing how many triangles everything else has.
 */
export function buildDetails(skeleton: Skeleton, mesh: CreatureMesh, segments: number, cell = 0, grow?: (triangles: number) => readonly Lock[]): DetailMesh {
  // A coarse muzzle is slightly slimmer than its shapes, so the teeth move inwards.
  const inset = 0.004 + Math.max(0, cell * faceFactor(skeleton, cell) - 0.03) * 0.7;
  const out = new Writer();
  for (const placed of skeleton.details) {
    const { detail, slot, frame } = placed;
    const { side } = frame;
    const thick = (radius: number) => toRadius(frame, radius);
    const find = (name: string) => skeleton.bones.findIndex((b) => b.name === boneName(slot, name));
    const bone = find(detail.bone);
    // Soles are cut at the ground, like those of the skin.
    const floor = detail.bone === 'foot' && skeleton.legSlots.includes(isFootSlot(slot) ? legOf(slot) : (slot as LegSlot)) ? 0 : -Infinity;
    const inside = detail.kind === 'teeth' || (detail.kind === 'tube' && detail.gum);
    const place = (p: Vec3): Vec3 =>
      placeOnPart(placed, inside ? [p[0] - Math.sign(p[0]) * Math.min(Math.abs(p[0]) * 0.4, inset), p[1], p[2] - inset] : p);
    if (detail.kind === 'tube') {
      const radii = detail.radii.map(thick);
      out.tube(detail.points.map(place).map(([x, y, z], i): Vec3 => [x, Math.max(y, floor + Math.min(radii[i], 0.02)), z]), radii, segments, linearRgb(detail.color), bone);
      continue;
    }
    if (detail.kind === 'limb') {
      const tip = detail.tipColor === undefined ? undefined : linearRgb(detail.tipColor);
      // These points are already mirrored, so the rings run as on the left.
      if (detail.round) out.limb({ ...detail, points: detail.points.map(place), radii: detail.radii.map(thick) }, (p) => p, 1, segments, linearRgb(detail.color), bone, tip);
      else out.limb(detail, place, side, segments, linearRgb(detail.color), bone, tip, floor);
      continue;
    }
    if (detail.kind === 'teeth') {
      const color = linearRgb(detail.color);
      if (detail.shape === 'canine') out.canine(detail, place, color, bone, segments);
      else out.toothRow(detail, place, color, bone);
      continue;
    }
    if (detail.kind === 'tongue') {
      const chain = detail.bones.map((name) => skeleton.bones.findIndex((b) => b.name === `${slot}.${name}`));
      const rings = detail.points.map(place);
      // Rings between two bones follow both, so that the tongue stretches evenly.
      const spread = rings.map((_, i): [number, number, number] => {
        const at = Math.min(chain.length - 1, i / 2);
        return [chain[Math.floor(at)], chain[Math.ceil(at)], at % 1];
      });
      out.tongue(rings, detail.widths.map(thick), thick(detail.thickness), segments, linearRgb(detail.color), spread, detail.forkAt);
      continue;
    }
    if (detail.kind === 'ball') {
      const radii = detail.radii.map(thick) as unknown as Vec3;
      const [x, y, z] = place(detail.center);
      out.ellipsoid([x, Math.max(y, floor + radii[1]), z], radii, 0, Math.max(6, Math.round(segments * 0.6)), () => linearRgb(detail.color), bone, GLOSS.stud);
      continue;
    }
    if (detail.kind === 'sheet') {
      out.sheet(detail.rows.map((row) => row.map(place)), linearRgb(detail.color), linearRgb(detail.tipColor ?? detail.color), detail.rows.map((_, i) => (detail.bones ? find(detail.bones[i]) : bone)));
      continue;
    }
    const yaw = ((detail.yaw * Math.PI) / 180) * side;
    const skin = pushToSkin(mesh, place(detail.from), yaw);
    if (detail.kind === 'stud') {
      const radii = detail.radii.map(thick) as unknown as Vec3;
      // Nails and claws are tiny, so few triangles are enough.
      out.ellipsoid([skin[0], Math.max(skin[1], floor + radii[1]), skin[2]], radii, yaw, Math.max(6, Math.round(segments * 0.6)), () => linearRgb(detail.color), bone, GLOSS.stud);
      continue;
    }
    const radius = thick(detail.radius);
    const depth = radius * (EYE_DEPTH + (detail.sunk ?? 0));
    const center: Vec3 = [skin[0] - Math.sin(yaw) * depth, skin[1], skin[2] - Math.cos(yaw) * depth];
    const iris = linearRgb(detail.color);
    const pupil = linearRgb(PUPIL);
    const sclera = linearRgb(SCLERA);
    out.ellipsoid(center, [radius, radius, radius], yaw, Math.max(segments, 12), (a) => (detail.plain ? iris : a < 0.42 ? pupil : a < 0.95 ? iris : sclera), bone, GLOSS.eye);
    if (detail.glint) {
      // Up and to the front of where the eye looks, and just below the lid, which hides it while the eye is shut.
      const turn = yaw - GLINT_TURN * side;
      const at = [Math.sin(turn) * Math.cos(GLINT_RISE), Math.sin(GLINT_RISE), Math.cos(turn) * Math.cos(GLINT_RISE)];
      const spot = radius * 0.2;
      out.ellipsoid([center[0] + at[0] * radius * 0.86, center[1] + at[1] * radius * 0.86, center[2] + at[2] * radius * 0.86], [spot, spot, spot], yaw, 6, () => linearRgb(0xffffff), bone, GLOSS.eye);
    }
    const lid = skeleton.bones.findIndex((b) => b.name === `${slot}.${detail.lidBone}`);
    const lidColor = linearRgb(detail.lidColor);
    const r = radius * 1.07;
    out.ellipsoid(center, [r, r, r], yaw, Math.max(segments, 12), () => lidColor, lid, GLOSS.lid, Math.PI / 2);
    skeleton.bones[lid].rest = center;
  }
  for (const lock of grow?.(out.triangles) ?? []) out.lock(lock, cornersOf(lock.round === true, segments > 12 ? 5 : 3));
  return out.finish();
}

/** Points at equal distances along a curve and the direction of the curve there. */
export function resample(points: readonly Vec3[], count: number): { at: Vec3; along: readonly [number, number] }[] {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[2] - points[i][2]));
  const total = lengths.reduce((a, b) => a + b, 0);
  return Array.from({ length: count }, (_, k) => {
    let left = (total * k) / (count - 1);
    let i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    const [a, b] = [points[i], points[i + 1]];
    const t = lengths[i] > 0 ? Math.min(1, left / lengths[i]) : 0;
    return {
      at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
      along: [(b[0] - a[0]) / (lengths[i] || 1), (b[2] - a[2]) / (lengths[i] || 1)],
    };
  });
}

/** Height and width of a canine from root to tip. */
const CANINE_PROFILE = [[0, 1], [0.35, 0.92], [0.7, 0.58], [1, 0.06]] as const;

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
  private readonly boneIndices: number[] = [];
  private readonly boneWeights: number[] = [];
  private readonly hair: number[] = [];
  private readonly guard: number[] = [];
  private readonly sway: number[] = [];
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

  /**
   * Finger, palm or hoof with a closed tip. It is drawn in the coordinates of
   * its part, so that it stays flat on the back of a hand however the arm hangs.
   */
  limb({ points, radii, flat = 1, level, widths, across, gloss }: Extract<DetailDef, { kind: 'limb' }>, place: (p: Vec3) => Vec3, side: number, segments: number, color: readonly number[], bone: number, tip?: readonly number[], floor = -Infinity): void {
    const around = Math.max(6, Math.round(segments / 2));
    const last = points.length - 1;
    const rings = points.map((p, i) => ({ p, r: radii[i], w: widths ? widths[i] : radii[i] * flat, t: unit([0, 1, 2].map((k) => points[Math.min(last, i + 1)][k] - points[Math.max(0, i - 1)][k])), cap: 0, s: i / last }));
    const end = rings[last];
    if (level) rings.push({ ...end, r: 0, w: 0, cap: 1 });
    else for (const angle of segments > 12 ? [35, 65, 90] : [50, 90]) {
      const [s, c] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
      // Flat palms get flat ends.
      const reach = Math.min(end.r, end.w) * s;
      rings.push({ ...end, p: [0, 1, 2].map((k) => end.p[k] + end.t[k] * reach) as unknown as Vec3, r: end.r * c, w: end.w * c, cap: s });
    }
    const start = this.bones.length;
    const shine = gloss ?? (level ? GLOSS.hoof : GLOSS.limb);
    rings.forEach(({ p, r, w, t, cap, s: share }) => {
      const u = across ? across[0] : level ? [0, 0, 1] : unit(Math.abs(t[0]) < 0.9 ? [0, t[2], -t[1]] : [t[1], -t[0], 0]);
      const v = across ? across[1] : level ? [-1, 0, 0] : [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
      const at = place(p);
      const tint = tip ? color.map((e, k) => e + (tip[k] - e) * share) : color;
      const ratio = w / Math.max(r, 1e-6);
      for (let j = 0; j <= around; j++) {
        const angle = (j / around) * Math.PI * 2;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const out = (a: number, b: number, along: number): Vec3 => [0, 1, 2].map((k) => p[k] + u[k] * a + v[k] * b + t[k] * along) as unknown as Vec3;
        const round = Math.sqrt(1 - cap * cap);
        const tilted = place(out((c / Math.max(ratio, 1e-3)) * round * 0.01, s * round * 0.01, cap * 0.01));
        const n = unit([tilted[0] - at[0], tilted[1] - at[1], tilted[2] - at[2]]);
        // The same light and dark as on the skin next to it.
        const shade = level ? 1 : 0.92 * (0.86 + 0.14 * n[1]);
        const [x, y, z] = place(out(c * w, s * r, 0));
        this.vertex([x, Math.max(y, floor), z], n, tint.map((e) => e * shade), bone, shine);
      }
    });
    // The rings run the other way round when the two directions are not right-handed with the limb.
    const turned = across ? unit(rings[0].t).reduce((sum, e, k) => sum + e * (across[0][(k + 1) % 3] * across[1][(k + 2) % 3] - across[0][(k + 2) % 3] * across[1][(k + 1) % 3]), 0) < 0 : false;
    this.grid(start, rings.length - 1, around, (side > 0) !== turned);
  }

  /** Hooked single tooth. */
  canine({ points: [root], length, width }: TeethDef, place: (p: Vec3) => Vec3, color: readonly number[], bone: number, segments: number): void {
    const around = Math.max(5, Math.round(segments / 3));
    const start = this.bones.length;
    for (const [height, factor] of CANINE_PROFILE) {
      const back = -0.22 * Math.abs(length) * height * height;
      const center = place([root[0], root[1] + length * height * 0.8, root[2] + back]);
      for (let j = 0; j <= around; j++) {
        const angle = (j / around) * Math.PI * 2;
        const p = place([root[0] + Math.cos(angle) * width * factor, root[1] + length * height, root[2] + Math.sin(angle) * width * factor + back]);
        this.vertex(p, toothNormal(p, center, length), color, bone, GLOSS.tooth);
      }
    }
    this.grid(start, CANINE_PROFILE.length - 1, around, length < 0);
  }

  /** One continuous band whose edge dips between the teeth. */
  toothRow({ points, notches, length, width }: TeethDef, place: (p: Vec3) => Vec3, color: readonly number[], bone: number): void {
    const stations = resample(points, notches * 2 + 1);
    const start = this.bones.length;
    stations.forEach(({ at, along: [ax, az] }, i) => {
      const height = length * (i % 2 ? 1 : 0.7);
      const center = place([at[0], at[1] + length * 0.4, at[2]]);
      // Across the band: outer root, outer edge, inner edge, inner root.
      for (const [side, up] of [[-1, 0], [-0.55, 1], [0.55, 1], [1, 0]]) {
        const p = place([at[0] - side * width * az, at[1] + height * up, at[2] + side * width * ax]);
        this.vertex(p, toothNormal(p, center, length), color, bone, GLOSS.tooth);
      }
    });
    this.grid(start, stations.length - 1, 3, length > 0);
  }

  /** Thin surface with a front and a back. */
  sheet(rows: Vec3[][], root: readonly number[], tip: readonly number[], bones: number[]): void {
    const columns = rows[0].length;
    const at = (i: number, j: number) => rows[Math.min(rows.length - 1, Math.max(0, i))][Math.min(columns - 1, Math.max(0, j))];
    for (const face of [1, -1]) {
      const start = this.bones.length;
      rows.forEach((row, i) => {
        const t = i / (rows.length - 1);
        const color = root.map((c, k) => c + (tip[k] - c) * t);
        row.forEach((p, j) => {
          const [a, b, c, d] = [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)];
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
          const n = unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
          this.vertex(p, n.map((e) => e * face), color, bones[i], GLOSS.sheet);
        });
      });
      this.grid(start, rows.length - 1, columns - 1, face < 0);
    }
  }

  tongue(rings: Vec3[], widths: number[], thickness: number, segments: number, color: readonly number[], bones: [number, number, number][], forkAt?: number): void {
    const around = Math.max(8, Math.round(segments * 0.8));
    if (forkAt !== undefined) {
      this.tongue(rings.slice(0, forkAt + 1), widths.slice(0, forkAt + 1), thickness, segments, color, bones.slice(0, forkAt + 1));
      for (const side of [1, -1]) {
        const prong = rings.slice(forkAt).map(([x, y, z], i): Vec3 => [x + side * widths[forkAt] * (0.42 + 0.28 * i), y, z]);
        this.tongue(prong, widths.slice(forkAt).map((w) => Math.max(0.003, w * 0.52)), thickness * 0.8, segments, color, bones.slice(forkAt));
      }
      return;
    }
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
        this.vertex([p[0] + c * widths[i], p[1] + lift * up[1], p[2] + lift * up[2]], n, color, bones[i][0], GLOSS.tongue, bones[i]);
      }
    });
    this.grid(start, rings.length - 1, around);
  }

  get triangles(): number {
    return this.indices.length / 3;
  }

  /**
   * Flat, slightly arched strip that ends in a point. Its normals mostly follow
   * the body below, so that many locks look like one soft coat.
   */
  lock({ rings, color, tip, shade, anchor, phase, bones, weights, sway, round }: Lock, corners: number): void {
    const start = this.bones.length;
    const [root, end] = [linearRgb(color), linearRgb(tip)];
    const last = rings.length - 1;
    rings.forEach(({ at, out, across, halfWidth, thickness, reach, gap }, i) => {
      const s = round ? 1 - (1 - i / last) ** 2 : i / last;
      const light = shade * (0.62 + 0.38 * Math.min(1, 2.2 * s)) * (0.9 + 0.1 * out[1]);
      const mixed = root.map((c, k) => (c + (end[k] - c) * s * s) * light);
      for (let k = 0; k < (i === last ? 1 : corners); k++) {
        const u = i === last ? 0.5 : k / (corners - 1);
        const [x, h] = [-Math.cos(u * Math.PI), Math.sin(u * Math.PI)];
        const p = at.map((v, a) => v + across[a] * x * halfWidth + out[a] * h * thickness);
        // Wide locks at the feet end at the ground.
        p[1] = Math.max(p[1], 0.002);
        // A tuft is lit like a ball: its front looks ahead and its end back.
        const lean = round ? 1.1 * (2 * s - 0.8) : 0;
        const ahead = round ? rings[Math.min(last, i + 1)].at.map((v, a) => v - rings[Math.max(0, i - 1)].at[a]) : out;
        const scale = round ? lean / (Math.hypot(ahead[0], ahead[1], ahead[2]) || 1) : 0;
        this.vertex(p, unit(out.map((v, a) => v * (round ? 0.35 + h : 1) + across[a] * x * (round ? 1.1 : 0.75) + ahead[a] * scale)), mixed, bones[0], -1 - u * (round ? 0.3 : 1));
        const v = this.bones.length - 1;
        for (let b = 0; b < 4; b++) {
          this.boneIndices[v * 4 + b] = bones[b] ?? 0;
          this.boneWeights[v * 4 + b] = weights[b] ?? 0;
        }
        this.hair.push(reach, anchor, phase, gap);
        this.guard.push(...out);
        this.sway.push(...sway);
      }
    });
    // Mirrored locks turn their other side outwards.
    const [a, b] = [rings[0], rings[1]];
    const along = [0, 1, 2].map((k) => b.at[k] - a.at[k]);
    const facing = [0, 1, 2].reduce((sum, k) => sum + (a.across[(k + 1) % 3] * along[(k + 2) % 3] - a.across[(k + 2) % 3] * along[(k + 1) % 3]) * a.out[k], 0);
    const triangle = (x: number, y: number, z: number) => (facing > 0 ? this.indices.push(x, y, z) : this.indices.push(x, z, y));
    for (let i = 0; i < last; i++) {
      for (let k = 0; k < corners; k++) {
        const [p, q] = [start + i * corners + k, start + i * corners + ((k + 1) % corners)];
        if (i === last - 1) triangle(p, q, start + last * corners);
        else {
          triangle(p, q, p + corners);
          triangle(q, q + corners, p + corners);
        }
      }
    }
  }

  finish(): DetailMesh {
    const count = this.bones.length;
    const hairless = count - this.hair.length / 4;
    return {
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      colors: new Float32Array(this.colors),
      gloss: new Float32Array(this.gloss),
      bones: new Uint8Array(this.bones),
      boneIndices: new Uint8Array(this.boneIndices),
      boneWeights: new Float32Array(this.boneWeights),
      // Hair comes last, everything before it is rigid.
      hair: behind(this.hair, hairless * 4),
      guard: behind(this.guard, hairless * 3),
      sway: behind(this.sway, hairless * 2),
      indices: new Uint32Array(this.indices),
    };
  }

  private vertex(p: readonly number[], n: readonly number[], color: readonly number[], bone: number, gloss: number, blend?: readonly [number, number, number]): void {
    this.positions.push(p[0], p[1], p[2]);
    this.normals.push(n[0], n[1], n[2]);
    this.colors.push(color[0], color[1], color[2]);
    this.bones.push(bone);
    this.boneIndices.push(bone, blend ? blend[1] : 0, 0, 0);
    this.boneWeights.push(blend ? 1 - blend[2] : 1, blend ? blend[2] : 0, 0, 0);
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

function behind(values: readonly number[], offset: number): Float32Array {
  const all = new Float32Array(offset + values.length);
  all.set(values, offset);
  return all;
}

/** Teeth of the upper jaw face the ground; tilting them up keeps them bright. */
function toothNormal(p: Vec3, center: Vec3, length: number): number[] {
  const n = unit([p[0] - center[0], p[1] - center[1], p[2] - center[2]]);
  return length < 0 ? unit([n[0], n[1] + 0.9, n[2]]) : n;
}

function unit(v: number[]): number[] {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return v.map((e) => e / length);
}
