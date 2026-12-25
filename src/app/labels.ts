import type { SlotId } from '../catalog';

export const SLOT_LABELS: Record<SlotId, string> = {
  legFrontLeft: 'Linkes Vorderbein',
  legFrontRight: 'Rechtes Vorderbein',
  legHindLeft: 'Linkes Hinterbein',
  legHindRight: 'Rechtes Hinterbein',
  tail: 'Schwanz',
  nose: 'Rüssel/Nase',
  mouth: 'Schnauze/Mund',
  eyes: 'Augen',
  earLeft: 'Linkes Ohr',
  earRight: 'Rechtes Ohr',
};

/** Joint at which the marker of each slot sits, first match wins. */
export const MARKER_BONES: Record<SlotId, readonly string[]> = {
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
};
