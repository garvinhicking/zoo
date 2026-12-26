import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'mammoth', 'deer', 'fox', 'dog', 'giraffe', 'camel', 'horse', 'trex', 'bear', 'brachiosaurus', 'triceratops', 'zebra', 'unicorn',
  'shark', 'frog', 'dragon', 'stegosaurus', 'crocodile', 'goldfish', 'rhino', 'cat', 'mouse', 'chicken', 'pegasus', 'lion', 'eagle', 'goat',
  'turtle', 'griffin', 'panda', 'tiger', 'cow', 'human', 'dolphin', 'hippo', 'ostrich', 'penguin', 'monkey', 'rabbit', 'sheep', 'pig',
];
