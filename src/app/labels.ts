import type { SlotId } from '../catalog';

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
};

/** Joint at which the marker of each slot sits, first match wins. */
export const MARKER_BONES: Record<SlotId, readonly string[]> = {
  legFrontLeft: ['lower'],
  legFrontRight: ['lower'],
  legHindLeft: ['lower'],
  legHindRight: ['lower'],
  footFrontLeft: ['foot'],
  footFrontRight: ['foot'],
  footHindLeft: ['foot'],
  footHindRight: ['foot'],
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

/** Names of both sliders; null where a direction makes no sense. */
export function sizeLabels(slot: SlotId): { length: string | null; width: string } {
  if (slot === 'eyes') return { length: null, width: 'Größe' };
  if (slot === 'head') return { length: 'Hals', width: 'Kopfgröße' };
  return { length: 'Länge', width: 'Breite' };
}
