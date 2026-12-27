import { describe, expect, it } from 'vitest';
import { motionState } from '../src/animation/motion';
import { breed } from '../src/breeding/mix';
import { NATURAL, SPECIES_IDS, catalog, uniformSelection, type Selection, type Shaping } from '../src/catalog';
import { rebuilt } from '../src/potato/creatures';
import { LOSSES, lossText, planOfAnimal, type Animal } from '../src/potato/fromAnimal';
import { checkPlan, countPieces, planFromJson, planToJson, repairPlan, type PotatoPlan } from '../src/potato/plan';
import { PotatoPoser } from '../src/potato/poser';
import { pieceIds, pieceOfClay, pieceOfJoint } from '../src/potato/posture';
import { suggestPotatoName } from '../src/potato/shelf';
import { buildPotatoSkeleton } from '../src/potato/skeleton';
import { encodePotato, readPotatoLink } from '../src/share/potatoLink';
import { buildSkeleton } from '../src/skeleton/build';
import { elephantWith, manySelections } from './helpers';

const pure = (species: (typeof SPECIES_IDS)[number]): Animal => ({ selection: uniformSelection(species), shaping: NATURAL });
const wild = [...manySelections()].slice(SPECIES_IDS.length, SPECIES_IDS.length + 160).map((selection): Animal => ({ selection, shaping: NATURAL }));
/** Children of pure and wild animals, as the breeding mode makes them. */
const children = (() => {
  let seed = 99;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: 80 }, (_, i) => breed(i % 2 ? pure(SPECIES_IDS[(i * 7) % SPECIES_IDS.length]) : wild[i], wild[(i * 13 + 5) % wild.length], 0.3 + 0.4 * random(), random));
})();

/** The creature as it stands in the workshop. */
function standing(plan: PotatoPlan) {
  const skeleton = buildPotatoSkeleton(plan);
  const poser = new PotatoPoser(skeleton);
  for (let k = 0; k < 3; k++) poser.update(motionState('stand', { time: 3 + k / 60 }));
  const head = skeleton.bones.findIndex((bone) => bone.name.endsWith(':head'));
  return { skeleton, poser, carrying: poser.legs.filter((leg) => leg.carries), head: head < 0 ? null : poser.worldPosition[head] };
}

describe('an animal as a plan of the workshop', () => {
  it('translates every species into a valid plan that repairing, saving and a link leave alone', () => {
    for (const species of SPECIES_IDS) {
      const { plan, lost } = planOfAnimal(pure(species));
      expect(checkPlan(plan), species).toEqual([]);
      expect(repairPlan(planFromJson(planToJson(plan))), species).toEqual(plan);
      // A link rounds places a little more coarsely; the parts are the same.
      const link = readPotatoLink(`#${encodePotato(plan, null)}`);
      const rows = (parts: PotatoPlan['parts']) => parts.map(({ id, kind, on }) => [id, kind, on]);
      expect(link?.ok && rows(link.plan.parts), species).toEqual(rows(plan.parts));
      expect(plan.parts[0], species).toEqual({ id: '0', kind: 'body', species });
      expect(plan.parts.every((part) => part.species === species), species).toBe(true);
      // Nothing but hair is missing from an animal of one species.
      expect(lost.filter((loss) => loss !== 'hair'), species).toEqual([]);
      expect(suggestPotatoName(plan), species).toBe(`Kartoffel-${catalog[species].label}`);
    }
  });

  it('builds a species without arms exactly as its ready creature', () => {
    let same = 0;
    for (const species of SPECIES_IDS) {
      const animal = buildSkeleton(uniformSelection(species), NATURAL);
      const arms = Object.keys(animal.legs).length > animal.legSlots.length && animal.stance === 2;
      if (arms) continue;
      expect(planOfAnimal(pure(species)).plan, species).toEqual(rebuilt(species));
      same++;
    }
    expect(same).toBeGreaterThanOrEqual(75);
  });

  it('keeps the number of legs, arms, fins and wings of every species', () => {
    for (const species of SPECIES_IDS) {
      const animal = buildSkeleton(uniformSelection(species), NATURAL);
      const { plan } = planOfAnimal(pure(species));
      const { skeleton, poser } = standing(plan);
      expect(poser.legs.length, species).toBe(Object.keys(animal.legs).length);
      const wings = skeleton.pieces.filter((piece) => piece.def.kind === 'wing').length;
      expect(wings, species).toBe(animal.bones.some((bone) => bone.name.startsWith('wings.')) ? 2 : 0);
      expect(skeleton.pieces.filter((piece) => piece.def.kind === 'head' || piece.def.kind === 'skull').length, species).toBe(1);
    }
  });

  it('lets every species stand as high as the animal, with its feet on the ground', () => {
    const off: number[] = [];
    for (const species of SPECIES_IDS) {
      const animal = buildSkeleton(uniformSelection(species), NATURAL);
      if (animal.swims) continue;
      const { poser, carrying, head } = standing(planOfAnimal(pure(species)).plan);
      expect(poser.stand.tipped, species).toBe(0);
      expect(poser.stand.lying, species).toBe(animal.legSlots.length === 0);
      for (const leg of carrying) expect(Math.abs(poser.worldPosition[leg.foot].y - leg.ankle.y), species).toBeLessThan(0.01);
      const there = animal.bones.find((bone) => bone.name === 'head')!.rest[1];
      off.push(Math.abs(head!.y - there) / there);
    }
    // Legs that an animal holds bent far are stretched in the workshop, and arms that hang low enough carry there:
    // a few species stand higher or lower, as their ready creatures do.
    off.sort((a, b) => a - b);
    expect(off[Math.floor(off.length / 2)]).toBeLessThan(0.03);
    expect(off[Math.floor(off.length * 0.9)]).toBeLessThan(0.1);
  });

  it('translates wild mixes and children into valid plans that stand', () => {
    let [legs, total] = [0, 0];
    for (const animal of [...wild, ...children]) {
      const { plan, lost } = planOfAnimal(animal);
      const name = JSON.stringify(animal.selection).slice(0, 80);
      expect(checkPlan(plan), name).toEqual([]);
      expect(repairPlan(planFromJson(planToJson(plan))), name).toEqual(plan);
      expect(lost.every((loss) => LOSSES.includes(loss)), name).toBe(true);
      const built = buildSkeleton(animal.selection, animal.shaping);
      const { poser, carrying } = standing(plan);
      expect(poser.legs.length, name).toBe(Object.keys(built.legs).length);
      expect(poser.stand.tipped, name).toBe(0);
      for (const leg of carrying) expect(Math.abs(poser.worldPosition[leg.foot].y - leg.ankle.y), name).toBeLessThan(0.01);
      total++;
      if (carrying.length === built.legSlots.length) legs++;
      expect(countPieces(plan), name).toBeLessThanOrEqual(40);
    }
    // Most stand on the legs on which the animal stands.
    expect(legs / total).toBeGreaterThan(0.7);
  });

  it('puts single parts where the animal has parts of other species', () => {
    const { plan, lost } = planOfAnimal({ selection: elephantWith(['head', 'mouth', 'tail', 'legFrontLeft', 'earLeft']), shaping: NATURAL });
    const kinds = (species: string) => plan.parts.filter((part) => part.species === species).map((part) => part.kind).sort();
    expect(kinds('dog')).toEqual(['ear', 'legFront', 'mouth', 'skull', 'tail']);
    expect(plan.parts.filter((part) => part.kind === 'legFront').map((part) => [part.species, part.mirror ?? false, part.flip ?? false])).toEqual([['dog', false, false], ['elephant', false, true]]);
    expect(plan.parts.find((part) => part.kind === 'legHind')).toMatchObject({ species: 'elephant', mirror: true });
    expect(lost).toEqual([]);
  });

  it('leaves out what was taken away and follows sizes', () => {
    const shaping: Shaping = { removed: ['tail', 'legFrontRight', 'horns'], sizes: { head: { length: 1.5, width: 1.5 }, legHindLeft: { length: 1.4, width: 1.4 }, legHindRight: { length: 1.4, width: 1.4 } } };
    const { plan } = planOfAnimal({ selection: uniformSelection('cow'), shaping });
    expect(plan.parts.some((part) => part.kind === 'tail' || part.kind === 'horns')).toBe(false);
    expect(plan.parts.filter((part) => part.kind === 'legFront')).toHaveLength(1);
    expect(plan.parts.find((part) => part.kind === 'legFront')!.mirror).toBeUndefined();
    expect(plan.parts.find((part) => part.kind === 'legHind')!.scale).toBeCloseTo(1.4, 1);
    expect(plan.parts.find((part) => part.kind === 'skull' || part.kind === 'head')!.scale).toBeCloseTo(1.5, 1);
  });

  it('says what does not come along', () => {
    const lostOf = (selection: Selection, shaping: Shaping = NATURAL) => planOfAnimal({ selection, shaping }).lost;
    expect(lostOf(uniformSelection('dog'))).toEqual([]);
    expect(lostOf(uniformSelection('lion'))).toEqual(['hair']);
    expect(lostOf(elephantWith(['belly']))).toContain('torso');
    expect(lostOf(uniformSelection('dog'), { ...NATURAL, stance: 2 })).toContain('stance');
    expect(lostOf(uniformSelection('dog'), { ...NATURAL, sizes: { belly: { length: 1.6, width: 0.7 }, chest: { length: 1.6, width: 0.7 }, rump: { length: 1.6, width: 0.7 } } })).toContain('sizes');
    expect(lossText([])).toBe('');
    expect(lossText(['hair'])).toBe('Nicht alles kommt mit: Haare gibt es hier nicht.');
    expect(lossText(['torso', 'hair'])).toBe('Nicht alles kommt mit: Der Bauch ist jetzt aus einem Stück und Haare gibt es hier nicht.');
    for (const loss of LOSSES) expect(lossText([loss]).length).toBeGreaterThan(30);
    expect(lossText([...LOSSES]).length).toBeLessThan(160);
  });

  it('takes joints, weights and clay along to the parts that carry them', () => {
    const shaping: Shaping = {
      ...NATURAL,
      pose: { neck: [20, 0, 0], head: [0, 30, 0], tail1: [0, 25, 0], trunk0: [30, 0, 0], back: [0, 10, 0], stepFrontLeft: [0, 20, 10] },
      weights: { head: 2, tail: -3 },
      clay: [{ part: 'belly', kind: 'bulge', size: 20, at: [0, 60, 0], way: [0, 30, 0] }],
    };
    const { plan, lost } = planOfAnimal({ selection: uniformSelection('elephant'), shaping });
    expect(checkPlan(plan)).toEqual([]);
    const ids = pieceIds(plan);
    const part = (kind: string) => plan.parts.find((one) => one.kind === kind)!.id;
    const keys = Object.keys(plan.pose ?? {});
    expect(keys.every((key) => ids.has(pieceOfJoint(key)))).toBe(true);
    expect(keys).toEqual(expect.arrayContaining([`${part('head')}:neck`, `${part('head')}:head`, '0:spine', `${part('legFront')}:step`]));
    expect(keys.some((key) => key.startsWith(`${part('tail')}:tail.seg`))).toBe(true);
    expect(keys.some((key) => key.startsWith(`${part('head')}:nose.seg`))).toBe(true);
    expect(plan.weights).toEqual({ [part('head')]: 2, [part('tail')]: -3 });
    expect(plan.kneading).toHaveLength(1);
    expect(pieceOfClay(plan.kneading![0].part)).toBe('0');
    expect(lost).toEqual(['hair']);
    // The head really turns.
    const still = standing(planOfAnimal(pure('elephant')).plan).head!;
    const turned = standing(plan).head!;
    expect(turned.distanceTo(still)).toBeGreaterThan(0.02);
  });
});
