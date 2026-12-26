import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'mammoth', 'zebra', 'sheep', 'horse', 'lion', 'unicorn', 'giraffe', 'flamingo', 'fox', 'pegasus', 'polarBear', 'pig',
  'hedgehog', 'peacock', 'dog', 'triceratops', 'tiger', 'panda', 'shark', 'cow', 'duck', 'trex', 'wolf', 'mouse', 'bear',
  'goat', 'snake', 'deer', 'rabbit', 'wombat', 'penguin', 'dragon', 'chameleon', 'griffin', 'kangaroo', 'turtle', 'ostrich', 'frog',
  'crocodile', 'brachiosaurus', 'eagle', 'chicken', 'stegosaurus', 'cat', 'monkey', 'goldfish', 'butterfly', 'camel', 'owl', 'hippo', 'meerkat',
  'lobster', 'koala', 'dolphin', 'rhino', 'octopus', 'human',
];
