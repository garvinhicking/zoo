import type { PlacedShape } from '../skeleton/build';

/** Signed distance to one shape; radii never fall below minRadius. */
export function shapeDistance(s: PlacedShape, x: number, y: number, z: number, minRadius = 0): number {
  if (s.kind === 'capsule') {
    const bx = s.to[0] - s.from[0];
    const by = s.to[1] - s.from[1];
    const bz = s.to[2] - s.from[2];
    const px = x - s.from[0];
    const py = y - s.from[1];
    const pz = z - s.from[2];
    const len2 = bx * bx + by * by + bz * bz;
    const t = len2 > 0 ? Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / len2)) : 0;
    const dx = px - bx * t;
    const dy = py - by * t;
    const dz = pz - bz * t;
    const r = s.radii[0] + (s.radii[1] - s.radii[0]) * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - Math.max(r, minRadius);
  }
  let px = x - s.center[0];
  let py = y - s.center[1];
  let pz = z - s.center[2];
  if (s.pitch !== 0) {
    const c = Math.cos(s.pitch);
    const n = Math.sin(s.pitch);
    const qy = py * c - pz * n;
    pz = py * n + pz * c;
    py = qy;
  }
  if (s.yaw !== 0) {
    const c = Math.cos(s.yaw);
    const n = Math.sin(s.yaw);
    const qx = px * c - pz * n;
    pz = px * n + pz * c;
    px = qx;
  }
  if (s.kind === 'disc') {
    const thickness = Math.max(s.radii[0], minRadius);
    const flat = ellipseDistance(py, pz, Math.max(s.radii[1] - thickness, 0.01), Math.max(s.radii[2] - thickness, 0.01));
    return Math.hypot(px, Math.max(flat, 0)) - thickness;
  }
  const rx = Math.max(s.radii[0], minRadius);
  const ry = Math.max(s.radii[1], minRadius);
  const rz = Math.max(s.radii[2], minRadius);
  const ax = px / rx;
  const ay = py / ry;
  const az = pz / rz;
  const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const bx = ax / rx;
  const by = ay / ry;
  const bz = az / rz;
  return (k0 * (k0 - 1)) / Math.sqrt(bx * bx + by * by + bz * bz);
}

function ellipseDistance(x: number, y: number, rx: number, ry: number): number {
  const k0 = Math.hypot(x / rx, y / ry);
  if (k0 < 1e-6) return -Math.min(rx, ry);
  // The estimate is far too small beside long, narrow ellipses; the box around them bounds it.
  return Math.max((k0 * (k0 - 1)) / Math.hypot(x / (rx * rx), y / (ry * ry)), Math.abs(x) - rx, Math.abs(y) - ry);
}
