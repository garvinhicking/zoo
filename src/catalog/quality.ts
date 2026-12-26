import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'mammoth', 'flamingo', 'butterfly', 'brachiosaurus', 'peacock', 'dog', 'hedgehog', 'deer', 'lobster', 'fox', 'chameleon', 'ostrich',
  'trex', 'kangaroo', 'triceratops', 'horse', 'giraffe', 'zebra', 'owl', 'dragon', 'camel', 'unicorn', 'penguin', 'bear', 'lion',
  'griffin', 'goat', 'goldfish', 'panda', 'eagle', 'human', 'mouse', 'pegasus', 'chicken', 'shark', 'rhino', 'frog', 'turtle',
  'stegosaurus', 'cow', 'crocodile', 'dolphin', 'hippo', 'monkey', 'tiger', 'sheep', 'rabbit', 'pig', 'cat',
];
