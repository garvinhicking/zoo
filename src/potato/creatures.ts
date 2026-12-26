import { SPECIES_IDS, type SpeciesId, type Vec3 } from '../catalog';
import { pieceDef } from './donor';
import { holeOn, naturalHole } from './holes';
import { MAX_SCALE, MIN_SCALE, countPieces, repairPlan, type Hole, type PotatoKind, type PotatoPart, type PotatoPlan } from './plan';

/** Where a part goes: into the hole in which the species of the carrying part has such a part, or into one described by `holeOn`. */
export type Where = 'natural' | { from: Vec3; dir: Vec3; depth?: number };
type Options = Partial<Pick<PotatoPart, 'scale' | 'turn' | 'mirror' | 'flip' | 'bare'>>;

/** Writes plans in a few words, for examples and tests. */
export class Sketch {
  private readonly parts: PotatoPart[] = [];

  constructor(species: SpeciesId, scale = 1) {
    this.parts.push({ id: '0', kind: 'body', species, scale });
  }

  /** Adds a part and returns its id. Without a place for it nothing is added and the id is empty. */
  add(on: string, kind: PotatoKind, species: SpeciesId, where: Where, options: Options = {}): string {
    const carrier = this.parts.find((part) => part.id === on);
    const def = carrier && pieceDef(carrier.kind, carrier.species, carrier.flip === true, carrier.bare === true);
    if (!def || !pieceDef(kind, species, options.flip === true, options.bare === true)) return '';
    const hole: Hole | null = where === 'natural' ? naturalHole(def, kind, options.flip === true) : holeOn(def, where.from, where.dir, where.depth ?? 0.06);
    if (!hole) return '';
    const id = this.parts.length.toString(36);
    this.parts.push({ id, kind, species, on, ...hole, ...options });
    return id;
  }

  get plan(): PotatoPlan {
    return repairPlan({ parts: this.parts });
  }

  get size(): number {
    return countPieces(this.plan);
  }
}

const DOWN: Vec3 = [0, -1, 0];

/** An animal as the catalog knows it, put together from its own parts. */
export function rebuilt(species: SpeciesId): PotatoPlan {
  const s = new Sketch(species);
  s.add('0', 'legFront', species, 'natural', { mirror: true });
  s.add('0', 'legHind', species, 'natural', { mirror: true });
  s.add('0', 'head', species, 'natural');
  s.add('0', 'tail', species, 'natural');
  s.add('0', 'wing', species, 'natural', { mirror: true });
  return s.plan;
}

function nineLegs(): PotatoPlan {
  const s = new Sketch('pig', 1.15);
  const legs: [PotatoKind, SpeciesId][] = [['legFront', 'horse'], ['legHind', 'dog'], ['legHind', 'flamingo'], ['legHind', 'cow']];
  legs.forEach(([kind, species], i) => s.add('0', kind, species, { from: [0.55, -0.3, 0.75 - i * 0.5], dir: [0.25, -1, 0], depth: 0.12 }, { mirror: true }));
  s.add('0', 'legHind', 'ostrich', { from: [0, -0.5, -0.95], dir: [0, -1, -0.25], depth: 0.1 });
  s.add('0', 'head', 'pig', 'natural');
  return s.plan;
}

function legChain(): PotatoPlan {
  const s = new Sketch('bear');
  const first = s.add('0', 'legFront', 'horse', 'natural', { mirror: true, bare: true });
  const second = s.add(first, 'legFront', 'dog', { from: [0, -1.2, 0], dir: DOWN, depth: 0.02 }, { bare: true });
  s.add(second, 'legHind', 'chicken', { from: [0, -1.2, 0], dir: DOWN, depth: 0.02 });
  s.add('0', 'legHind', 'bear', 'natural', { mirror: true });
  s.add('0', 'head', 'bear', 'natural');
  return s.plan;
}

function threeHeads(): PotatoPlan {
  const s = new Sketch('bear');
  s.add('0', 'legFront', 'bear', 'natural', { mirror: true });
  s.add('0', 'legHind', 'bear', 'natural', { mirror: true });
  s.add('0', 'head', 'lion', 'natural');
  s.add('0', 'head', 'giraffe', { from: [0.45, 0.4, 0.75], dir: [0.55, 0.7, 0.5] }, { scale: 0.8 });
  s.add('0', 'head', 'eagle', { from: [-0.45, 0.4, 0.75], dir: [-0.6, 0.5, 0.6] }, { scale: 1.3 });
  s.add('0', 'tail', 'lion', 'natural');
  return s.plan;
}

function headOnTail(): PotatoPlan {
  const s = new Sketch('crocodile');
  s.add('0', 'legFront', 'crocodile', 'natural', { mirror: true });
  s.add('0', 'legHind', 'crocodile', 'natural', { mirror: true });
  s.add('0', 'head', 'crocodile', 'natural');
  const tail = s.add('0', 'tail', 'crocodile', 'natural');
  s.add(tail, 'head', 'dog', { from: [0, 0.2, -1.1], dir: [0, 0.35, -1], depth: 0.1 }, { scale: 0.8 });
  return s.plan;
}

function oneLeg(): PotatoPlan {
  const s = new Sketch('pig');
  s.add('0', 'legHind', 'ostrich', { from: [0, -0.6, 0], dir: DOWN, depth: 0.15 }, { scale: 1.2 });
  s.add('0', 'eye', 'frog', { from: [0.3, 0.6, 0.8], dir: [0.4, 0.7, 0.6] }, { mirror: true, scale: 1.4 });
  return s.plan;
}

function legWings(): PotatoPlan {
  const s = new Sketch('horse');
  for (const kind of ['legFront', 'legHind'] as const) {
    const leg = s.add('0', kind, 'horse', 'natural', { mirror: true });
    s.add(leg, 'wing', kind === 'legFront' ? 'eagle' : 'dragon', { from: [0.9, 0.55, 0], dir: [1, 0.15, 0], depth: 0.02 }, { scale: 0.55 });
  }
  s.add('0', 'head', 'horse', 'natural');
  s.add('0', 'tail', 'horse', 'natural');
  return s.plan;
}

function eyesEverywhere(): PotatoPlan {
  const s = new Sketch('hippo');
  s.add('0', 'legHind', 'frog', { from: [0.6, -0.4, 0.1], dir: [0.3, -1, 0], depth: 0.1 }, { mirror: true, scale: 1.3 });
  const eyes: SpeciesId[] = ['frog', 'cat', 'chameleon', 'owl', 'human', 'lobster', 'goldfish', 'dog', 'butterfly'];
  eyes.forEach((species, i) => {
    const around = i * 2.4;
    const along = 0.85 - (i / (eyes.length - 1)) * 1.7;
    const dir: Vec3 = [0.35 + 0.65 * Math.abs(Math.cos(around)), 0.25 + 0.75 * Math.abs(Math.sin(around)), along * 0.8];
    s.add('0', 'eye', species, { from: [0.2, 0.1, along], dir, depth: 0.02 }, { mirror: true, scale: 1 + 0.5 * ((i * 7) % 3) });
  });
  s.add('0', 'mouth', 'hippo', { from: [0, -0.1, 0.9], dir: [0, -0.1, 1] });
  return s.plan;
}

function bigHead(): PotatoPlan {
  const s = new Sketch('chicken', 0.9);
  s.add('0', 'legHind', 'flamingo', 'natural', { mirror: true });
  s.add('0', 'head', 'elephant', { from: [0, 0.3, 0.6], dir: [0, 0.45, 1] }, { scale: 1.5 });
  s.add('0', 'tail', 'peacock', 'natural');
  return s.plan;
}

function tentacles(): PotatoPlan {
  // The arms of the octopus spread by about 45 degrees on their own: their holes point well downwards, or they would reach into the air.
  const s = new Sketch('snake');
  for (let i = 0; i < 4; i++) s.add('0', 'legFront', 'octopus', { from: [0.6, -0.1, 0.7 - i * 0.45], dir: [1, -0.8, 0.2 - i * 0.12], depth: 0.05 }, { mirror: true, scale: 0.8 + 0.1 * (i % 2) });
  s.add('0', 'head', 'snake', 'natural');
  s.add('0', 'tail', 'snake', 'natural');
  s.add('0', 'head', 'octopus', { from: [0, 0.6, -0.2], dir: [0, 1, 0.1] }, { scale: 0.7 });
  return s.plan;
}

function flyer(): PotatoPlan {
  const s = new Sketch('goldfish', 1.2);
  const wings: SpeciesId[] = ['eagle', 'butterfly', 'dragon'];
  wings.forEach((species, i) => s.add('0', 'wing', species, { from: [0.5, 0.5, 0.5 - i * 0.5], dir: [1, 0.35, 0] }, { mirror: true, scale: 1 - 0.15 * i }));
  s.add('0', 'head', 'owl', { from: [0, 0.2, 0.9], dir: [0, 0.25, 1] });
  s.add('0', 'tail', 'peacock', { from: [0, 0.1, -0.9], dir: [0, 0.1, -1] });
  return s.plan;
}

function centipede(): PotatoPlan {
  const s = new Sketch('crocodile', 1.2);
  for (let i = 0; i < 6; i++) s.add('0', i < 3 ? 'legFront' : 'legHind', i % 2 ? 'lobster' : 'dog', { from: [0.8, -0.1, 0.8 - i * 0.32], dir: [1, -0.15, 0], depth: 0.1 }, { mirror: true, scale: 0.8 });
  s.add('0', 'head', 'butterfly', 'natural', { scale: 1.4 });
  return s.plan;
}

function potatoHead(): PotatoPlan {
  const s = new Sketch('wombat', 1.2);
  s.add('0', 'footHind', 'human', { from: [0.45, -0.9, 0.2], dir: DOWN, depth: 0.02 }, { mirror: true, scale: 1.4 });
  s.add('0', 'legFront', 'human', { from: [0.9, 0.2, 0.3], dir: [1, -0.3, 0.1] }, { mirror: true });
  s.add('0', 'eye', 'human', { from: [0.25, 0.45, 0.9], dir: [0.2, 0.25, 1], depth: 0.02 }, { mirror: true, scale: 1.8 });
  s.add('0', 'nose', 'human', { from: [0, 0.15, 0.95], dir: [0, 0, 1] }, { scale: 2 });
  s.add('0', 'mouth', 'human', { from: [0, -0.2, 0.95], dir: [0, -0.1, 1] }, { scale: 1.6 });
  s.add('0', 'ear', 'elephant', { from: [0.8, 0.5, 0.1], dir: [1, 0.3, 0] }, { mirror: true, scale: 0.6 });
  s.add('0', 'horns', 'unicorn', { from: [0, 0.9, 0.3], dir: [0, 1, 0.2] });
  return s.plan;
}

/** A plan made by chance, the same for the same seed. `count` is the number of built parts it aims at. */
export function randomPlan(seed: number, count: number): PotatoPlan {
  let state = (seed * 2654435761) % 2147483647 || 7;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];
  const WEIGHTS: [PotatoKind, number][] = [
    ['legFront', 16], ['legHind', 16], ['head', 7], ['eye', 12], ['ear', 8], ['tail', 8], ['wing', 9], ['horns', 6], ['nose', 5], ['mouth', 4], ['footFront', 2], ['footHind', 2], ['skull', 2], ['body', 3],
  ];
  const total = WEIGHTS.reduce((sum, [, weight]) => sum + weight, 0);
  const s = new Sketch(pick(SPECIES_IDS), 0.8 + random() * 0.6);
  const carriers = ['0'];
  for (let tries = 0; s.size < count && tries < count * 20; tries++) {
    let at = random() * total;
    const kind = (WEIGHTS.find(([, weight]) => (at -= weight) < 0) ?? WEIGHTS[0])[0];
    const species = pick(SPECIES_IDS);
    const on = random() < 0.55 ? '0' : pick(carriers);
    const leg = kind === 'legFront' || kind === 'legHind';
    const dir: Vec3 = [random() * 2 - 1, leg ? -random() : random() * 2 - 1, random() * 2 - 1];
    const mirror = random() < 0.4 && s.size + 2 <= count;
    const scale = Math.round((0.6 + random() * 0.9) * 100) / 100;
    const id = s.add(on, kind, species, { from: [dir[0] * 0.3, dir[1] * 0.3, (random() * 2 - 1) * 0.7], dir }, { scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale)), ...(mirror ? { mirror: true as const } : {}), ...(random() < 0.1 ? { turn: Math.round(random() * 360) } : {}) });
    if (id && kind !== 'eye' && kind !== 'wing' && kind !== 'horns') carriers.push(id);
  }
  return s.plan;
}

/** Creatures that show what the mode can do and where it is difficult; tests and the picture tool go through all of them. */
export const CREATURES: Record<string, () => PotatoPlan> = {
  dog: () => rebuilt('dog'),
  eagle: () => rebuilt('eagle'),
  nineLegs,
  legChain,
  threeHeads,
  headOnTail,
  onlyBody: () => new Sketch('pig').plan,
  oneLeg,
  legWings,
  eyesEverywhere,
  bigHead,
  tentacles,
  flyer,
  centipede,
  potatoHead,
  parts25: () => randomPlan(5, 25),
  parts50: () => randomPlan(9, 50),
};

