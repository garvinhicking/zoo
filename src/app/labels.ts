import { isHairSlot, type SlotId } from '../catalog';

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

/** Places that lie close together; each offers a short way to the others. */
const GROUPS: readonly (readonly SlotId[])[] = [
  ['head', 'hairHead', 'hairBrows', 'hairFace'],
  ['mouth', 'hairFace', 'tongue'],
  ['legFrontLeft', 'footFrontLeft', 'hairArms'],
  ['legFrontRight', 'footFrontRight', 'hairArms'],
  ['legHindLeft', 'footHindLeft', 'hairLegs'],
  ['legHindRight', 'footHindRight', 'hairLegs'],
  ['belly', 'hairBelly'],
  ['rump', 'hairRump'],
  ['tail', 'hairTail'],
];
export const relatedTo = (slot: SlotId): SlotId[] => [...new Set(GROUPS.filter((group) => group.includes(slot)).flat())].filter((other) => other !== slot);

/** What the list says about a place that does not exist on this animal. */
export const missingPlace = (slot: SlotId): string => (slot === 'tongue' || slot === 'hairFace' ? 'ohne Maul' : 'ohne Bein');

/** Names of both sliders; null where a direction makes no sense. */
export function sizeLabels(slot: SlotId): { length: string | null; width: string } {
  if (slot === 'eyes') return { length: null, width: 'Größe' };
  if (slot === 'head') return { length: 'Hals', width: 'Kopfgröße' };
  if (isHairSlot(slot)) return { length: 'Länge', width: 'Fülle' };
  return { length: 'Länge', width: 'Breite' };
}
