import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'mammoth', 'zebra', 'sheep', 'horse', 'lion', 'unicorn', 'giraffe', 'flamingo', 'fox', 'pegasus', 'polarBear', 'donkey', 'llama', 'pig',
  'hedgehog', 'snail', 'peacock', 'dog', 'triceratops', 'tiger', 'seal', 'panda', 'ladybug', 'seahorse', 'shark', 'orca', 'cow', 'duck', 'trex', 'wolf', 'cheetah', 'leopard', 'redPanda', 'mouse', 'guineaPig', 'bear', 'gorilla',
  'goat', 'swan', 'snake', 'deer', 'whale', 'rabbit', 'bat', 'bee', 'spider', 'raccoon', 'blackPanther', 'otter', 'wombat', 'hamster', 'penguin', 'dragon', 'chameleon', 'griffin', 'kangaroo', 'squirrel', 'turtle', 'ostrich', 'frog',
  'crocodile', 'brachiosaurus', 'eagle', 'parrot', 'chicken', 'stegosaurus', 'cat', 'monkey', 'goldfish', 'butterfly', 'camel', 'owl', 'hippo', 'meerkat', 'sloth',
  'lobster', 'koala', 'dolphin', 'rhino', 'octopus', 'human',
];
