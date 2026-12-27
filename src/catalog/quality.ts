import type { SpeciesId } from './types';

/**
 * All species from the one that looks most like its model to the one that
 * looks least like it. The order is a judgement from pictures in side view,
 * obliquely from the front and at the head; a review writes it anew.
 */
export const QUALITY_ORDER: readonly SpeciesId[] = [
  'elephant', 'mammoth', 'zebra', 'sheep', 'horse', 'lion', 'unicorn', 'giraffe', 'flamingo', 'fox', 'pegasus', 'polarBear', 'donkey', 'llama', 'pig',
  'hedgehog', 'snail', 'peacock', 'dog', 'triceratops', 'tiger', 'seal', 'walrus', 'panda', 'ladybug', 'seahorse', 'wildBoar', 'shark', 'orca', 'cow', 'duck', 'trex', 'wolf', 'cheetah', 'beaver', 'skunk', 'leopard', 'axolotl', 'redPanda', 'mouse', 'guineaPig', 'bear', 'gorilla', 'moose', 'anteater',
  'goat', 'platypus', 'swan', 'snake', 'deer', 'whale', 'rabbit', 'bat', 'armadillo', 'velociraptor', 'bee', 'spider', 'clownfish', 'toucan', 'raccoon', 'blackPanther', 'otter', 'wombat', 'hamster', 'penguin', 'turkey', 'dragon', 'chameleon', 'griffin', 'kangaroo', 'squirrel', 'crab', 'turtle', 'ostrich', 'frog',
  'crocodile', 'pterosaur', 'brachiosaurus', 'eagle', 'parrot', 'chicken', 'stegosaurus', 'cat', 'chimpanzee', 'monkey', 'goldfish', 'butterfly', 'camel', 'owl', 'hippo', 'meerkat', 'sloth',
  'lobster', 'koala', 'dolphin', 'rhino', 'octopus', 'human',
];
