import { isFootSlot, isHairSlot, isLegSlot, type SlotId } from '../catalog';

export const SLOT_LABELS: Record<SlotId, string> = {
  legFrontLeft: 'Linkes Vorderbein',
  legFrontRight: 'Rechtes Vorderbein',
  legHindLeft: 'Linkes Hinterbein',
  legHindRight: 'Rechtes Hinterbein',
  footFrontLeft: 'Fuß/Hand vorn links',
  footFrontRight: 'Fuß/Hand vorn rechts',
  footHindLeft: 'Fuß/Hand hinten links',
  footHindRight: 'Fuß/Hand hinten rechts',
  tail: 'Schwanz',
  nose: 'Rüssel/Nase',
  mouth: 'Schnauze/Mund',
  eyes: 'Augen',
  earLeft: 'Linkes Ohr',
  earRight: 'Rechtes Ohr',
  chest: 'Brust',
  belly: 'Bauch',
  rump: 'Po',
  head: 'Kopf und Hals',
  horns: 'Hörner',
  wings: 'Flügel',
  hairHead: 'Kopfhaare',
  hairFace: 'Gesichtshaare',
  hairBrows: 'Augenbrauen',
  hairArms: 'Armhaare',
  hairLegs: 'Beinhaare',
  hairBelly: 'Bauchhaare',
  hairRump: 'Po-Haare',
  hairTail: 'Schwanzhaare',
  tongue: 'Zunge',
};

/** Joint at which the marker of a slot sits, first match wins. Those of feet, hair and tongue come from the skeleton. */
export const MARKER_BONES: Partial<Record<SlotId, readonly string[]>> = {
  legFrontLeft: ['lower'],
  legFrontRight: ['lower'],
  legHindLeft: ['lower'],
  legHindRight: ['lower'],
  tail: ['seg2'],
  nose: ['seg2', 'tip'],
  mouth: ['snout', 'jaw'],
  eyes: ['left', 'right'],
  earLeft: ['tip'],
  earRight: ['tip'],
  chest: ['chest'],
  belly: ['spine'],
  rump: ['pelvis'],
  head: ['nape'],
  horns: ['base'],
  wings: ['handL', 'handR'],
};

/** Short ways to places close by. More than three do not fit next to the name on a small screen. */
const RELATED: Partial<Record<SlotId, readonly SlotId[]>> = {
  head: ['hairHead', 'hairBrows', 'hairFace'],
  hairHead: ['head', 'hairBrows', 'hairFace'],
  hairBrows: ['head', 'hairHead', 'hairFace'],
  hairFace: ['head', 'mouth', 'tongue'],
  mouth: ['hairFace', 'tongue'],
  tongue: ['mouth', 'hairFace'],
  legFrontLeft: ['footFrontLeft', 'hairArms'],
  legFrontRight: ['footFrontRight', 'hairArms'],
  legHindLeft: ['footHindLeft', 'hairLegs'],
  legHindRight: ['footHindRight', 'hairLegs'],
  footFrontLeft: ['legFrontLeft', 'hairArms'],
  footFrontRight: ['legFrontRight', 'hairArms'],
  footHindLeft: ['legHindLeft', 'hairLegs'],
  footHindRight: ['legHindRight', 'hairLegs'],
  hairArms: ['legFrontLeft', 'legFrontRight'],
  hairLegs: ['legHindLeft', 'legHindRight'],
  belly: ['hairBelly'],
  hairBelly: ['belly'],
  rump: ['hairRump'],
  hairRump: ['rump'],
  tail: ['hairTail'],
  hairTail: ['tail'],
};
export const relatedTo = (slot: SlotId): readonly SlotId[] => RELATED[slot] ?? [];

/** Name of a place as a heading, which may break where there is little room. */
export const titleOf = (slot: SlotId): string => SLOT_LABELS[slot].replace('/', '/\u200b').replace(/(haare|brauen)$/, '\u00ad$1');

/** Name of a place on the short way from another one, where the side or the end is clear. Soft hyphens let it break. */
export function shortLabel(slot: SlotId, from: SlotId): string {
  if (isFootSlot(slot)) return 'Fuß/Hand';
  if (isLegSlot(slot)) return isFootSlot(from) ? 'Bein' : slot.endsWith('Left') ? 'Bein links' : 'Bein rechts';
  if (slot === 'head') return 'Kopf';
  if (slot === 'mouth') return 'Maul';
  return SLOT_LABELS[slot].replace(/(haare|brauen)$/, '\u00ad$1');
}

/** What the list says about a place that does not exist on this animal. */
export const missingPlace = (slot: SlotId, removed: readonly SlotId[]): string =>
  slot !== 'tongue' && slot !== 'hairFace' ? 'ohne Bein' : removed.includes('mouth') ? 'ohne Maul' : 'kein Platz';

/** Names of both sliders; null where a direction makes no sense. */
export function sizeLabels(slot: SlotId): { length: string | null; width: string } {
  if (slot === 'eyes') return { length: null, width: 'Größe' };
  if (slot === 'head') return { length: 'Hals', width: 'Kopfgröße' };
  if (isHairSlot(slot)) return { length: 'Länge', width: 'Fülle' };
  return { length: 'Länge', width: 'Breite' };
}
