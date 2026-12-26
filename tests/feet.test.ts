import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import {
  FOOT_SLOTS, LEG_SLOTS, NATURAL, SPECIES_IDS, choosePart, footOf, hasTwoForms, legOf, partAt, uniformSelection,
  type FootSlot, type Selection, type Shaping, type SpeciesId,
} from '../src/catalog';
import { MARKER_BONES } from '../src/app/labels';
import { motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { boneName, buildSkeleton, footMiddle, placeOnPart, type Skeleton } from '../src/skeleton/build';
import { soleOf } from '../src/scenery/terrain';
import { FIELD_OF_VIEW, viewPosition } from '../src/view/camera';
import { overview } from '../src/view/focus';
import { SPOT_DISTANCE, pickHotSpot, pushApart, type HotSpot } from '../src/view/gestures';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

function build(selection: Selection, shaping: Shaping = NATURAL, level: 1 | 5 = 1): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping, mode: 'performance', level });
  if ('error' in result) throw new Error(result.error);
  return result;
}

function isWhole({ mesh: { indices, positions } }: MeshSuccess): boolean {
  const parent = Int32Array.from({ length: positions.length / 3 }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const balance = new Map<number, number>();
  for (let t = 0; t < indices.length; t += 3) {
    for (let e = 0; e < 3; e++) {
      const [a, b] = [indices[t + e], indices[t + ((e + 1) % 3)]];
      parent[find(a)] = find(b);
      const key = Math.min(a, b) * 1e6 + Math.max(a, b);
      balance.set(key, (balance.get(key) ?? 0) + (a < b ? 1 : -1));
    }
  }
  return [...balance.values()].every((n) => n === 0) && new Set(parent.map((_, i) => find(i))).size === 1;
}

/** Lowest point of everything on the bone of a foot: its skin, toes and claws. */
function lowestOf({ mesh, details, skeleton }: MeshSuccess, bone: number): number {
  let low = Infinity;
  details.bones.forEach((b, i) => b === bone && (low = Math.min(low, details.positions[i * 3 + 1])));
  const [x, , z] = skeleton.bones[bone].rest;
  for (let i = 0; i < mesh.positions.length; i += 3) if (Math.hypot(mesh.positions[i] - x, mesh.positions[i + 2] - z) < 0.35) low = Math.min(low, mesh.positions[i + 1]);
  return low;
}

type Form = [SpeciesId, boolean];
const FORMS: Form[] = SPECIES_IDS.flatMap((species): Form[] => (hasTwoForms(species) ? [[species, false], [species, true]] : [[species, false]]));
/** An animal with four given feet. */
function withFeet(animal: SpeciesId, forms: readonly Form[], shaping: Shaping = NATURAL): [Selection, Shaping] {
  const chosen = FOOT_SLOTS.reduce((a, slot, i) => choosePart(a, slot, ...forms[i % forms.length]), { selection: uniformSelection(animal), shaping });
  return [chosen.selection, chosen.shaping];
}

describe('every foot on every kind of leg', () => {
  test.each(['elephant', 'dog', 'horse', 'bear', 'mouse', 'griffin', 'human', 'penguin'] as const)('%s', (animal) => {
    for (let i = 0; i < FORMS.length; i += 4) {
      const forms = [0, 1, 2, 3].map((k) => FORMS[(i + k) % FORMS.length]);
      const [selection, shaping] = withFeet(animal, forms);
      const result = build(selection, shaping);
      expect(isWhole(result), String(forms)).toBe(true);
      for (const slot of result.skeleton.legSlots) {
        const low = lowestOf(result, result.skeleton.legs[slot].foot);
        expect(low, `${slot} with ${forms}`).toBeGreaterThan(-0.006);
        expect(low, `${slot} with ${forms}`).toBeLessThan(0.035);
      }
    }
  });

  test('stays within the triangle budget on the largest animal', () => {
    for (const form of FORMS) {
      const { mesh, details } = build(...withFeet('elephant', [form]), 5);
      expect((mesh.indices.length + details.indices.length) / 3, String(form)).toBeLessThan(PERFORMANCE_TRIANGLE_LIMIT * 0.85);
    }
  }, 15000);
});

describe('choosing', () => {
  const elephant = { selection: uniformSelection('elephant'), shaping: NATURAL };

  test('a foot follows its leg until it gets a form of its own', () => {
    const dogLeg = choosePart(elephant, 'legFrontLeft', 'dog');
    expect(dogLeg.selection).toMatchObject({ legFrontLeft: 'dog', footFrontLeft: 'dog', footFrontRight: 'elephant' });
    const hoof = choosePart(dogLeg, 'footFrontLeft', 'horse');
    expect(choosePart(hoof, 'legFrontLeft', 'cat').selection).toMatchObject({ legFrontLeft: 'cat', footFrontLeft: 'horse' });
    // Back at the species of the leg it follows again.
    expect(choosePart(choosePart(hoof, 'footFrontLeft', 'dog'), 'legFrontLeft', 'cat').selection.footFrontLeft).toBe('cat');
  });

  test('hands and feet of a species fit on every leg', () => {
    const hand = choosePart(elephant, 'footHindLeft', 'human', true);
    expect(hand.shaping.swapped).toEqual(['footHindLeft']);
    expect(partAt('footHindLeft', hand.selection, hand.shaping).foot!.hand).toBe(true);
    expect(choosePart(hand, 'footHindLeft', 'human').shaping).toEqual(NATURAL);
    // Hooves of a horse look alike at both ends.
    expect(choosePart(elephant, 'footHindLeft', 'horse', true).shaping).toEqual(NATURAL);
  });

  test('one foot leaves all others and the body untouched', () => {
    const shapesOf = ({ shapes }: Skeleton) => shapes.filter((s) => s.slot !== 'legHindRight');
    const horse = uniformSelection('horse');
    const before = shapesOf(buildSkeleton(horse));
    for (const shaping of [NATURAL, { ...NATURAL, removed: ['footHindRight' as const] }, { ...NATURAL, sizes: { footHindRight: { length: 1.7, width: 0.5 } } }]) {
      expect(shapesOf(buildSkeleton(shaping === NATURAL ? { ...horse, footHindRight: 'human' } : horse, shaping))).toEqual(before);
    }
  });

  test('length and width change the foot, not the ground under it', () => {
    const extent = (length: number, width: number) => {
      const skeleton = buildSkeleton(uniformSelection('human'), { ...NATURAL, sizes: { footHindLeft: { length, width } } });
      const { foot, contact } = skeleton.legs.legHindLeft;
      return soleOf(skeleton, foot, contact, skeleton.bones[foot].rest[1]);
    };
    // From short to natural: the long foot of a human stretched further reaches the largest sole there is.
    expect(extent(1, 1).front).toBeGreaterThan(extent(0.625, 1).front * 1.3);
    expect(extent(1, 1.6).side).toBeGreaterThan(extent(1, 1).side * 1.3);
    expect(extent(1, 1.6).front).toBeLessThan(extent(1, 1).front * 1.15);
  });
});

test('a removed foot leaves a closed stump on which the animal stands', () => {
  for (const animal of ['elephant', 'horse', 'chicken', 'human', 'crocodile'] as const) {
    const result = build(uniformSelection(animal), { ...NATURAL, removed: FOOT_SLOTS });
    expect(isWhole(result), animal).toBe(true);
    expect(result.skeleton.shapes.some((s) => s.part.startsWith('foot')) || result.skeleton.details.some((d) => d.slot.startsWith('foot'))).toBe(false);
    for (const slot of result.skeleton.legSlots) expect(Math.abs(lowestOf(result, result.skeleton.legs[slot].foot)), animal).toBeLessThan(0.05);
  }
});

test('hands hang down with the thumb in front and the palm to the body', () => {
  for (const animal of ['human', 'dog'] as const) {
    const [selection, shaping] = withFeet(animal, [['human', false]], { ...NATURAL, stance: 2 });
    const skeleton = buildSkeleton(selection, shaping);
    const poser = new Poser(skeleton);
    poser.update(motionState('stand'));
    for (const slot of ['legFrontLeft', 'legFrontRight'] as const) {
      const { foot } = skeleton.legs[slot];
      const wrist = poser.worldPosition[foot];
      const limbs = skeleton.details.filter((d) => d.slot === footOf(slot) && d.detail.kind === 'limb').map((d) => {
        const points = d.detail.kind === 'limb' ? d.detail.points : [];
        const tip = new Vector3(...placeOnPart(d, points[points.length - 1])).sub(new Vector3(...skeleton.bones[foot].rest));
        return tip.applyQuaternion(poser.worldRotation[foot]).add(wrist);
      });
      const [, thumb, ...fingers] = limbs;
      expect(fingers).toHaveLength(4);
      expect(thumb.z).toBeGreaterThan(fingers.reduce((sum, { z }) => sum + z, 0) / 4 + 0.03);
      for (const finger of fingers) {
        expect(finger.y).toBeLessThan(wrist.y - 0.2);
        expect(finger.y).toBeGreaterThan(0.3);
      }
    }
  }
});

describe('points on the screen', () => {
  test('feet give way, all others stay', () => {
    const others = [{ id: 'knee', x: 100, y: 100 }, { id: 'mouth', x: 160, y: 100 }];
    const feet = [{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 104, y: 118 }];
    pushApart(feet, others);
    expect(others).toEqual([{ id: 'knee', x: 100, y: 100 }, { id: 'mouth', x: 160, y: 100 }]);
    const all = [...others, ...feet];
    for (const [i, p] of all.entries()) for (const q of all.slice(0, i)) expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(SPOT_DISTANCE - 1);
  });

  // Fire HD 10 in both directions, without the bars of browser and game.
  test.each([[1280, 620], [800, 1060]])('every point can be tapped at %i x %i', (width, height) => {
    for (const species of SPECIES_IDS) {
      const skeleton = buildSkeleton(uniformSelection(species));
      const view = overview(skeleton, width / height);
      const camera = new PerspectiveCamera(FIELD_OF_VIEW, width / height, 0.1, 100);
      camera.position.copy(viewPosition(view));
      camera.lookAt(view.target);
      camera.updateMatrixWorld();
      const project = (id: string, at: Vector3): HotSpot<string> => {
        const p = at.project(camera);
        return { id, x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
      };
      const at = (name: string) => new Vector3(...skeleton.bones.find((b) => b.name === name)!.rest);
      // The side that faces the camera; what lies behind the body is hidden anyway.
      const others = (['legFrontLeft', 'legHindLeft', 'mouth', 'tail', 'chest', 'rump', 'head'] as const).flatMap((slot) => {
        const bone = MARKER_BONES[slot]!.map((name) => boneName(slot, name)).find((name) => skeleton.bones.some((b) => b.name === name));
        return bone ? [project(slot, at(bone))] : [];
      });
      const feet = FOOT_SLOTS.filter((slot) => skeleton.frames[slot]).map((slot: FootSlot) =>
        project(slot, at(boneName(slot, 'foot')).add(new Vector3(...footMiddle(skeleton, slot)))));
      const before = feet.map((spot) => ({ ...spot }));
      pushApart(feet, others);
      for (const spot of feet) expect(pickHotSpot([...others, ...feet], spot.x, spot.y), `${species} ${spot.id}`).toBe(spot.id);
      for (const spot of others) expect(pickHotSpot([...others, ...feet], spot.x, spot.y), `${species} ${spot.id}`).toBe(pickHotSpot(others, spot.x, spot.y));
      feet.forEach((spot, i) => expect(Math.hypot(spot.x - before[i].x, spot.y - before[i].y), `${species} ${spot.id} moved`).toBeLessThan(50));
    }
  });
});

test('every leg knows its foot and back', () => {
  for (const slot of LEG_SLOTS) expect(legOf(footOf(slot))).toBe(slot);
});
