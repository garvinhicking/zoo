import type { ShapeDef, SlotId, Vec3 } from '../catalog/types';

export interface SocketDef {
  /** Body bone that carries the part. */
  bone: string;
  at: Vec3;
  /** Factor from part units to world units. */
  scale: number;
  mirror?: boolean;
  /** Body bones whose shapes may fuse with the part. */
  fuseWith: readonly string[];
  /** Width of the fused transition in world units. */
  blend: number;
}

/** Torso and head of the base animal in world units (metres), soles at y = 0. */
export const bodyBones: readonly { name: string; parent?: string; at: Vec3 }[] = [
  { name: 'root', at: [0, 2, 0] },
  { name: 'pelvis', parent: 'root', at: [0, 2, -0.9] },
  { name: 'spine', parent: 'root', at: [0, 2.1, -0.1] },
  { name: 'chest', parent: 'spine', at: [0, 2.1, 0.7] },
  { name: 'neck', parent: 'chest', at: [0, 2.4, 1.2] },
  { name: 'head', parent: 'neck', at: [0, 2.6, 1.6] },
];

export const bodyShapes: readonly ShapeDef[] = [
  { kind: 'ellipsoid', bone: 'pelvis', center: [0, 2.0, -0.85], radii: [0.68, 0.78, 0.8] },
  { kind: 'ellipsoid', bone: 'spine', center: [0, 1.92, -0.1], radii: [0.78, 0.86, 1.1] },
  { kind: 'ellipsoid', bone: 'chest', center: [0, 2.05, 0.65], radii: [0.68, 0.82, 0.75] },
  { kind: 'capsule', bone: 'neck', from: [0, 2.3, 1.0], to: [0, 2.6, 1.55], radii: [0.52, 0.42] },
  { kind: 'ellipsoid', bone: 'head', center: [0, 2.75, 1.8], radii: [0.42, 0.5, 0.48] },
  { kind: 'ellipsoid', bone: 'head', center: [0, 2.45, 1.9], radii: [0.34, 0.38, 0.38] },
  { kind: 'ellipsoid', bone: 'head', center: [0.15, 3.05, 1.78], radii: [0.22, 0.22, 0.26] },
  { kind: 'ellipsoid', bone: 'head', center: [-0.15, 3.05, 1.78], radii: [0.22, 0.22, 0.26] },
];

export const BODY_BLEND = 0.3;

const LEG = 1.75;

/** The nose has no fixed socket: the chosen mouth positions it. */
export const sockets: Record<SlotId, SocketDef> = {
  legFrontLeft: { bone: 'chest', at: [0.42, LEG, 0.72], scale: LEG, fuseWith: ['chest', 'spine'], blend: 0.35 },
  legFrontRight: { bone: 'chest', at: [-0.42, LEG, 0.72], scale: LEG, mirror: true, fuseWith: ['chest', 'spine'], blend: 0.35 },
  legHindLeft: { bone: 'pelvis', at: [0.4, LEG, -0.95], scale: LEG, fuseWith: ['pelvis', 'spine'], blend: 0.35 },
  legHindRight: { bone: 'pelvis', at: [-0.4, LEG, -0.95], scale: LEG, mirror: true, fuseWith: ['pelvis', 'spine'], blend: 0.35 },
  tail: { bone: 'pelvis', at: [0, 2.3, -1.55], scale: 1, fuseWith: ['pelvis'], blend: 0.15 },
  nose: { bone: 'head', at: [0, 2.3, 2.05], scale: 1, fuseWith: ['head'], blend: 0.18 },
  mouth: { bone: 'head', at: [0, 2.3, 2.05], scale: 1, fuseWith: ['head'], blend: 0.2 },
  eyes: { bone: 'head', at: [0, 2.68, 2.02], scale: 1, fuseWith: ['head'], blend: 0.08 },
  earLeft: { bone: 'head', at: [0.34, 2.85, 1.62], scale: 1, fuseWith: ['head'], blend: 0.12 },
  earRight: { bone: 'head', at: [-0.34, 2.85, 1.62], scale: 1, mirror: true, fuseWith: ['head'], blend: 0.12 },
};
