import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'mammoth', 'triceratops', 'flamingo', 'brachiosaurus', 'dog', 'rhino', 'trex', 'bear', 'peacock', 'hedgehog', 'giraffe', 'rabbit',
  'fox', 'shark', 'sheep', 'deer', 'dolphin', 'turtle', 'dragon', 'frog', 'camel', 'kangaroo', 'pig', 'goat', 'crocodile',
  'goldfish', 'stegosaurus', 'chameleon', 'hippo', 'chicken', 'mouse', 'ostrich', 'unicorn', 'lobster', 'cow', 'griffin', 'eagle', 'zebra',
  'human', 'horse', 'owl', 'tiger', 'penguin', 'lion', 'cat', 'pegasus', 'monkey', 'panda', 'butterfly',
];
