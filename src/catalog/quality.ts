import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'zebra', 'mammoth', 'horse', 'unicorn', 'giraffe', 'flamingo', 'sheep', 'pegasus', 'peacock', 'fox', 'lion', 'deer', 'duck', 'octopus',
  'hedgehog', 'shark', 'brachiosaurus', 'penguin', 'mouse', 'dragon', 'crocodile', 'pig', 'meerkat', 'dog', 'goat', 'camel', 'butterfly', 'frog', 'wolf', 'polarBear',
  'panda', 'ostrich', 'trex', 'tiger', 'kangaroo', 'snake', 'cow', 'stegosaurus', 'bear', 'rhino', 'wombat', 'goldfish', 'chameleon', 'eagle', 'chicken', 'koala',
  'turtle', 'rabbit', 'lobster', 'triceratops', 'cat', 'monkey', 'hippo', 'griffin', 'human', 'owl', 'dolphin',
];
