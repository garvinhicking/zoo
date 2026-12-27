import type { SpeciesGroup, SpeciesId } from '../catalog';

/** The animal that stands for each group on its button. Children who cannot read yet know it by this picture, so its shape and colour have to be clear at 38 pixels. */
export const GROUP_FACES: Record<SpeciesGroup, SpeciesId> = {
  Raubtiere: 'lion',
  'Kleine Säugetiere': 'rabbit',
  'Andere Säugetiere': 'elephant',
  Huftiere: 'cow',
  'Menschen und Affen': 'monkey',
  Vögel: 'duck',
  'Reptilien und Frösche': 'frog',
  Wassertiere: 'goldfish',
  Dinosaurier: 'trex',
  Fabelwesen: 'dragon',
  'Insekten und Krebse': 'lobster',
};

/** Groups in the order in which every list shows them. */
export const GROUPS = Object.keys(GROUP_FACES) as SpeciesGroup[];
