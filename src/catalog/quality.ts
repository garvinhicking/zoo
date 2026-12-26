import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'dog', 'shark', 'mammoth', 'hedgehog', 'peacock', 'zebra', 'fox', 'brachiosaurus', 'unicorn', 'giraffe', 'panda', 'deer',
  'trex', 'lion', 'flamingo', 'goat', 'triceratops', 'bear', 'horse', 'stegosaurus', 'goldfish', 'dragon', 'pegasus', 'cow', 'turtle',
  'ostrich', 'rabbit', 'mouse', 'rhino', 'griffin', 'crocodile', 'camel', 'kangaroo', 'frog', 'sheep', 'penguin', 'eagle', 'chicken',
  'human', 'owl', 'cat', 'monkey', 'pig', 'hippo', 'dolphin', 'chameleon', 'tiger', 'lobster', 'butterfly',
];
