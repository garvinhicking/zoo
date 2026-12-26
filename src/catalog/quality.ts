import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'zebra', 'mammoth', 'horse', 'unicorn', 'giraffe', 'flamingo', 'sheep', 'pegasus', 'peacock', 'fox', 'lion', 'deer',
  'hedgehog', 'shark', 'brachiosaurus', 'penguin', 'mouse', 'dragon', 'crocodile', 'pig', 'dog', 'goat', 'camel', 'butterfly', 'frog',
  'panda', 'ostrich', 'trex', 'tiger', 'kangaroo', 'cow', 'stegosaurus', 'bear', 'rhino', 'goldfish', 'chameleon', 'eagle', 'chicken',
  'turtle', 'rabbit', 'lobster', 'triceratops', 'cat', 'monkey', 'hippo', 'griffin', 'human', 'owl', 'dolphin',
];
