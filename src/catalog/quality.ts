import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'flamingo', 'giraffe', 'mammoth', 'unicorn', 'lion', 'hedgehog', 'peacock', 'fox', 'zebra', 'pegasus', 'dog', 'triceratops',
  'sheep', 'brachiosaurus', 'frog', 'dragon', 'kangaroo', 'horse', 'pig', 'goat', 'camel', 'trex', 'deer', 'shark', 'tiger',
  'rabbit', 'cow', 'goldfish', 'ostrich', 'cat', 'griffin', 'bear', 'penguin', 'crocodile', 'panda', 'chameleon', 'monkey', 'turtle',
  'chicken', 'stegosaurus', 'human', 'dolphin', 'eagle', 'lobster', 'hippo', 'mouse', 'rhino', 'butterfly', 'owl',
];
