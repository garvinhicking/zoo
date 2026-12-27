import type { Clay } from '../clay/clay';
import { kneadAll, partBoxes, sweepOf, unkneadedOf, type Kneadable, type PartBox, type Sweep, type Unkneaded } from '../clay/warp';
import { matrix } from './math';
import { clayPart } from './posture';
import { toWorld, type PotatoSkeleton } from './skeleton';

/**
 * Clay on a creature that is built freely. Every built piece is a part of its own, named after `Piece.id`; its box lies
 * in the piece itself and turns with it. So a stroke stays where it was made when its part is plugged in elsewhere, grows
 * with the part, and goes with it.
 */
export interface ClayParts {
  boxes: Map<string, PartBox>;
  /** Part of every bone of the creature. */
  ofBone: (string | null)[];
}

export function clayParts(skeleton: PotatoSkeleton): ClayParts {
  const boxes = new Map<string, PartBox>();
  const ofBone: (string | null)[] = skeleton.bones.map(() => null);
  for (const piece of skeleton.pieces) {
    const name = clayPart(piece.id);
    const shapes = piece.def.view.shapes.map((shape) => ({ ...shape, part: 'own' }));
    const own = partBoxes({ shapes } as unknown as Parameters<typeof partBoxes>[0]).get('own');
    const reach = Math.max(0.04, piece.def.reach * 0.6);
    const centre = own?.center ?? piece.def.center;
    const half = (own?.half ?? [reach, reach, reach]).map((value) => Math.max(0.04, value * piece.scale)) as [number, number, number];
    const m = matrix(piece.turn);
    // `matrix` gives rows; the sides of the box are its columns.
    boxes.set(name, { center: [...toWorld(piece, centre)] as [number, number, number], half, scale: Math.cbrt(half[0] * half[1] * half[2]), axes: [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]] });
    if (ofBone[piece.core] === null) ofBone[piece.core] = name;
    for (const bone of piece.bones) if (ofBone[bone] === null) ofBone[bone] = name;
  }
  return { boxes, ofBone };
}

export function potatoSweeps(skeleton: PotatoSkeleton, clay: Clay, parts = clayParts(skeleton)): Sweep[] {
  return clay.flatMap((stroke) => sweepOf(stroke, parts.boxes) ?? []);
}

/** Kneads a finished creature in place by the clay of its plan and returns how it was built, or undefined if it has no clay. */
export function kneadPotato(build: Kneadable & { skeleton: PotatoSkeleton }): Unkneaded | undefined {
  const sweeps = potatoSweeps(build.skeleton, build.skeleton.plan.kneading ?? []);
  if (sweeps.length === 0) return undefined;
  const unkneaded = unkneadedOf(build);
  kneadAll(build, unkneaded, sweeps);
  return unkneaded;
}
