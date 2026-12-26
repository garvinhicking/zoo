import {
  CARRIER, FOOT_SLOTS, JOINT_IDS, MAX_SIZE, MIN_SIZE, LEG_SLOTS, SLOT_IDS, catalog, partAt, tidyPose, tidyWeights, WEIGHT_SLOTS,
  type LegSlot, type Pose, type Selection, type Shaping, type Size, type SlotId, type Vec3,
} from '../catalog';
import { inheritedClay } from '../clay/inherit';
import type { Animal } from '../save/animal';
import { isSameAnimal } from '../share/animalLink';

/**
 * Ways to mix two parents. Only the first one exists; the second will also mix colours and patterns. A child of that kind gets
 * an optional field `colors` in `StoredAnimal` and the section that is reserved for it in `share/animalLink.ts`.
 */
export const MIXES = ['parts', 'colors'] as const;
export type Mix = (typeof MIXES)[number];

/** Places that come from the same parent, with their share of the whole picture. */
interface Unit {
  slots: readonly SlotId[];
  weight: number;
}

/** How often the two of a pair come from different parents. */
const ODD_PAIR = 0.12;
/** How often hair stays with the part on which it grows. Beard and tongue always do, because they have to fit the mouth. */
const HAIR_STAYS = 0.75;
/** Sliders for sizes move in these steps, so a child has values that a player could choose as well. */
const SIZE_STEP = 0.05;
/** How far a size may leave the exact mixture, as a share of the way between both parents. */
const VARIETY = 0.25;

const withFoot = (leg: LegSlot): SlotId[] => [leg, leg.replace('leg', 'foot') as SlotId];

/** Whether an animal stands on this leg. Fins and the missing legs of a snake carry nothing. */
export const carries = ({ selection, shaping }: Animal, leg: LegSlot): boolean => !shaping.removed.includes(leg) && partAt(leg, selection, shaping).standing !== false;

function unitsOf(a: Animal, b: Animal, random: () => number): Unit[] {
  const pair = (left: SlotId[], right: SlotId[], weight: number): Unit[] =>
    random() < ODD_PAIR ? [{ slots: left, weight: weight / 2 }, { slots: right, weight: weight / 2 }] : [{ slots: [...left, ...right], weight }];
  const front = pair(withFoot('legFrontLeft'), withFoot('legFrontRight'), 2);
  const hind = pair(withFoot('legHindLeft'), withFoot('legHindRight'), 2);
  // Two legs without the other two would drag the body along, so all four stay together if only one parent has legs at all.
  const alike = LEG_SLOTS.every((leg) => carries(a, leg) === carries(b, leg));
  const legs = alike ? [...front, ...hind] : [{ slots: [...front, ...hind].flatMap(({ slots }) => slots), weight: 3 }];
  const units: Unit[] = [
    ...legs,
    ...pair(['earLeft'], ['earRight'], 1),
    { slots: ['head'], weight: 2 },
    { slots: ['mouth', 'hairFace', 'tongue'], weight: 1.4 },
    { slots: ['nose'], weight: 0.8 },
    { slots: ['eyes'], weight: 0.6 },
    { slots: ['chest'], weight: 1.3 },
    { slots: ['belly'], weight: 1.3 },
    { slots: ['rump'], weight: 1.3 },
    { slots: ['tail'], weight: 1.2 },
    { slots: ['horns'], weight: 0.7 },
    { slots: ['wings'], weight: 1.2 },
  ];
  for (const slot of ['hairHead', 'hairBrows', 'hairArms', 'hairLegs', 'hairBelly', 'hairRump', 'hairTail'] as const) {
    const carrier = units.findIndex(({ slots }) => slots.includes(CARRIER[slot]!));
    if (random() < HAIR_STAYS) units[carrier] = { ...units[carrier], slots: [...units[carrier].slots, slot] };
    else units.push({ slots: [slot], weight: 0.5 });
  }
  // Where both parents are the same, there is nothing to decide.
  return units.filter(({ slots }) => slots.some((slot) => look(a, slot) !== look(b, slot)));
}

/** Tells whether two parents differ at a place. */
function look({ selection, shaping }: Animal, slot: SlotId): string {
  return `${shaping.removed.includes(slot) ? '-' : selection[slot]}${shaping.swapped?.some((foot) => foot === slot) ? '*' : ''}`;
}

/** Places that the child gets from the second parent; together they are about `share` of the picture. */
function placesFromSecond(a: Animal, b: Animal, share: number, random: () => number): Set<SlotId> {
  const units = unitsOf(a, b, random);
  for (let i = units.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [units[i], units[other]] = [units[other], units[i]];
  }
  const all = units.reduce((sum, { weight }) => sum + weight, 0);
  let open = all * share;
  const second: Unit[] = [];
  for (const unit of units) {
    // Taken whenever that comes closer to the wanted share than leaving it.
    if (unit.weight / 2 > open) continue;
    second.push(unit);
    open -= unit.weight;
  }
  // Even the smallest share leaves a trace.
  if (units.length > 1 && second.length === 0) second.push(units[0]);
  if (units.length > 1 && second.length === units.length) second.pop();
  return new Set(second.flatMap(({ slots }) => slots));
}

const mix = (a: number, b: number, share: number) => a + (b - a) * share;

/**
 * Child of two animals. Every part comes as a whole from one parent; sizes, pose and weights lie in between. `share` runs from 0,
 * exactly the first parent, to 1, exactly the second one. In between, every call gives another child.
 */
export function breed(a: Animal, b: Animal, share: number, random: () => number = Math.random): Animal {
  if (share <= 0) return copy(a);
  if (share >= 1) return copy(b);
  const second = placesFromSecond(a, b, share, random);
  const from = (slot: SlotId) => (second.has(slot) ? b : a);

  const selection = Object.fromEntries(SLOT_IDS.map((slot) => [slot, from(slot).selection[slot]])) as Selection;
  const removed = SLOT_IDS.filter((slot) => from(slot).shaping.removed.includes(slot));
  const swapped = FOOT_SLOTS.filter((slot) => from(slot).shaping.swapped?.includes(slot));
  const sizes: Partial<Record<SlotId, Size>> = {};
  for (const slot of SLOT_IDS) {
    const [one, two] = [a.shaping.sizes[slot] ?? { length: 1, width: 1 }, b.shaping.sizes[slot] ?? { length: 1, width: 1 }];
    // Both of a pair get the same size if their parents had it.
    const own = Math.min(1, Math.max(0, share + VARIETY * (random() * 2 - 1)));
    const between = (key: keyof Size) => Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(mix(one[key], two[key], own) / SIZE_STEP) * SIZE_STEP));
    const size = { length: Number(between('length').toFixed(2)), width: Number(between('width').toFixed(2)) };
    if (size.length !== 1 || size.width !== 1) sizes[slot] = size;
  }
  for (const [left, right] of PAIRS) if (twins(a, left, right) && twins(b, left, right)) {
    if (sizes[left]) sizes[right] = sizes[left];
    else delete sizes[right];
  }

  const poses = Object.fromEntries(JOINT_IDS.map((joint) => {
    const [one, two] = [a.shaping.pose?.[joint] ?? [0, 0, 0], b.shaping.pose?.[joint] ?? [0, 0, 0]];
    return [joint, [0, 1, 2].map((axis) => mix(one[axis], two[axis], share)) as unknown as Vec3];
  })) as Pose;
  const pose = tidyPose(poses);
  const weights = tidyWeights(Object.fromEntries(WEIGHT_SLOTS.map((slot) => [slot, mix(a.shaping.weights?.[slot] ?? 0, b.shaping.weights?.[slot] ?? 0, share)])));
  // The hips decide on how many feet somebody stands. Whoever has only got the two legs of a bird needs its stance as well, or the chest would lie on the ground.
  const legs = LEG_SLOTS.filter((leg) => carries({ selection, shaping: { removed, sizes, swapped } }, leg));
  const onHindLegs = legs.length > 0 && legs.every((leg) => leg.startsWith('legHind'));
  const stance = onHindLegs && catalog[selection.rump].stance !== 2 ? 2 : from('rump').shaping.stance;
  const shaping: Shaping = { removed, sizes, ...(stance && { stance }), ...(swapped.length > 0 && { swapped }), ...(pose && { pose }), ...(weights && { weights }) };
  // Whatever was kneaded into a part comes with it.
  const clay = inheritedClay(a, b, (slot) => second.has(slot));
  return { selection, shaping: clay ? { ...shaping, clay } : shaping };
}

/** Another child than the last one, if the parents allow it. */
export function breedAnother(a: Animal, b: Animal, share: number, last: Animal | null, random: () => number = Math.random): Animal {
  let child = breed(a, b, share, random);
  for (let i = 0; i < 12 && last && isSameAnimal(child, last); i++) child = breed(a, b, share, random);
  return child;
}

const PAIRS: readonly (readonly [SlotId, SlotId])[] = [
  ['earLeft', 'earRight'], ['legFrontLeft', 'legFrontRight'], ['legHindLeft', 'legHindRight'], ['footFrontLeft', 'footFrontRight'], ['footHindLeft', 'footHindRight'],
];
const twins = ({ shaping: { sizes } }: Animal, left: SlotId, right: SlotId) => sizes[left]?.length === sizes[right]?.length && sizes[left]?.width === sizes[right]?.width;

const copy = ({ selection, shaping }: Animal): Animal => ({ selection: { ...selection }, shaping: { ...shaping } });
