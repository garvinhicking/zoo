import { Vector3 } from 'three';
import { squishVolume, type SquishBody, type SquishKind } from '../animation/squish';
import { endOf } from './handles';
import type { PotatoPoser } from './poser';
import { sub } from './math';
import { toWorld, type Piece, type PotatoSkeleton } from './skeleton';

const TORSO = ['pelvis', 'spine', 'chest'];
const NEXT: Record<string, string> = { neck: 'nape', nape: 'head', upper: 'lower', lower: 'foot', base: 'tip', armL: 'handL', handL: 'tipL', armR: 'handR', handR: 'tipR' };
/** What a part is that moves as one, by its kind; whatever is not named follows the part that carries it. */
const STIFF: Partial<Record<Piece['def']['kind'], SquishKind>> = { body: 'torso', head: 'head', skull: 'head', ear: 'ear', tail: 'tail', wing: 'wing', legFront: 'leg', legHind: 'leg', footFront: 'hand', footHind: 'hand' };

/**
 * A creature as the rubber body of the skeleton mode sees it (`Squish`): which of its bones are torso, neck, leg or
 * tail, where they end and what belongs together. Weights are told by the id of the piece. `poser` says which feet carry.
 */
export function potatoBody(skeleton: PotatoSkeleton, poser: Pick<PotatoPoser, 'legs'>): SquishBody {
  const { bones, pieces } = skeleton;
  const owner: (Piece | undefined)[] = bones.map(() => undefined);
  const donorOf = new Int16Array(bones.length).fill(-1);
  for (const piece of pieces) {
    if (bones[piece.core].name === `${piece.id}:core`) owner[piece.core] = piece;
    if (piece.rigid) continue;
    for (const donorBone of piece.def.bones) {
      owner[piece.bones[donorBone]] = piece;
      donorOf[piece.bones[donorBone]] = donorBone;
    }
  }
  const nameOf = (i: number) => bones[i].name.slice(bones[i].name.indexOf(':') + 1);
  const carrying = new Set(poser.legs.filter((leg) => leg.carries && !leg.holds).map((leg) => leg.foot));
  const kinds = bones.map((_, i): SquishKind | null => {
    const piece = owner[i];
    if (!piece) return null;
    const name = nameOf(i);
    if (name === 'core') return piece.index === 0 || piece.def.kind === 'body' ? 'torso' : piece.rigid ? STIFF[piece.def.kind] ?? null : null;
    if (TORSO.includes(name)) return 'torso';
    if (name === 'neck' || name === 'nape') return 'neck';
    if (name === 'head') return 'head';
    const [part, own] = name.split('.');
    if (!own) return null;
    if (part.startsWith('leg')) {
      if (!piece.def.leg) return own === 'upper' ? 'fin' : null;
      if (own === 'foot') return carrying.has(i) ? 'foot' : 'hand';
      return own === 'upper' || own === 'lower' ? 'leg' : null;
    }
    if (part === 'tail') return 'tail';
    if (part === 'nose') return /^seg\d+$/.test(own) ? 'trunk' : null;
    if (part === 'earLeft' || part === 'earRight') return own === 'base' || own === 'tip' ? 'ear' : null;
    if (part === 'wings') return 'wing';
    return null;
  });
  const volumes = bones.map(() => 0);
  for (const piece of pieces) {
    for (const shape of piece.def.view.shapes) volumes[piece.rigid ? piece.core : piece.bones[shape.bone]] += squishVolume([shape]) * piece.scale ** 3;
  }
  const at = (name: string) => bones.findIndex((bone) => bone.name === name);
  const pair = (a: number, b: number): [number, number] | null => (a >= 0 && b >= 0 && a !== b ? [a, b] : null);
  const first = pieces[0]?.id ?? '';
  const braces: SquishBody['braces'] = [[at(`${first}:pelvis`), at(`${first}:chest`), 'torso']];
  // Both copies of a mirrored leg belong together, or hips would fold up.
  for (const leg of poser.legs) {
    const twin = poser.legs.find((other) => other !== leg && other.piece.part === leg.piece.part && other.piece.parent === leg.piece.parent && other.piece.index > leg.piece.index);
    if (twin) braces.push([leg.upper, twin.upper, 'leg']);
  }
  return {
    bones, kinds, loose: true, volumes, braces, swims: false, feet: carrying.size,
    end: (i) => {
      const piece = owner[i];
      if (!piece) return new Vector3();
      if (donorOf[i] >= 0) return new Vector3(...endOf(piece, donorOf[i]));
      if (!piece.rigid || piece.index === 0) return new Vector3();
      return new Vector3(...sub(toWorld(piece, piece.def.center), bones[i].rest)).multiplyScalar(1.5);
    },
    child: (i, isNode) => {
      const piece = owner[i];
      if (!piece) return -1;
      const [part, own = part] = nameOf(i).split('.');
      const wanted = /^seg\d+$/.test(own) ? `seg${Number(own.slice(3)) + 1}` : NEXT[own];
      if (!wanted) return -1;
      const name = `${piece.id}:${nameOf(i).includes('.') ? `${part}.${wanted}` : wanted}`;
      return bones.findIndex((bone, k) => bone.parent === i && isNode(k) && bone.name === name);
    },
    lever: (i, node) => {
      if (owner[i] !== pieces[0]) return undefined;
      const name = nameOf(i);
      if (name !== 'core' && !TORSO.includes(name)) return undefined;
      const [root, pelvis, spine, chest] = ['core', 'pelvis', 'spine', 'chest'].map((other) => node(at(`${first}:${other}`)));
      const own = node(i);
      return name === 'core' ? pair(pelvis, chest) ?? pair(own, spine) :
        name === 'pelvis' ? pair(own, root) :
        name === 'spine' ? pair(own, chest) ?? pair(root, own) :
        pair(spine >= 0 ? spine : root, own) ?? pair(root, own);
    },
    slot: (i) => owner[i]?.id ?? null,
  };
}
