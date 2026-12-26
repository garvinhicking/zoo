import { cleanName } from '../save/library';

const VOWELS = /[aeiouyäöü]+/gi;
/** Without these a merry name could turn into a rude one. */
const RUDE = /^kac|^nig|^pis|^pup|niger|bums|dumm|arsch|fick|fotz|hure|kack|kotz|muschi|nutt|penis|piss|scheis|scheiß|schwanz|sex|titt|wichs/i;

/** The word of a name that is easiest to recognise, without numbers and signs. */
function wordOf(name: string, last: boolean): string {
  const words = name.match(/\p{L}{2,}/gu) ?? [];
  return (last ? words[words.length - 1] : words[0]) ?? '';
}

/** Places behind each group of vowels, at which a word can be cut so that both halves can be spoken. */
const cuts = (word: string): { from: number; to: number }[] => [...word.matchAll(VOWELS)].map((match) => ({ from: match.index, to: match.index + match[0].length }));

/** "Elefant" and "Giraffe" become "Elefaffe" or "Eleraffe": the beginning of one name and the end of the other. */
export function blendNames(a: string, b: string, random: () => number = Math.random): string {
  const [first, second] = [wordOf(a, false), wordOf(b, true)];
  if (!first || !second) return cleanName(first || second || `${a} ${b}`) || 'Junges';
  const names = new Set<string>();
  for (const { to } of cuts(first)) {
    for (const { from, to: end } of cuts(second)) {
      // The end begins with the consonants behind a vowel, or with the vowel after the consonants of the beginning.
      const rest = second.slice(end);
      if (rest.length >= 2) names.add(first.slice(0, to) + rest);
      if (from > 0) {
        const head = first.slice(0, to).replace(VOWELS, (match, at: number) => (at + match.length === to ? '' : match));
        if (head.length >= 2) names.add(head + second.slice(from));
      }
    }
  }
  const good = [...names].filter((name) => {
    const plain = name.toLowerCase();
    return name.length >= 4 && name.length <= Math.max(8, first.length + second.length - 2) && plain !== first.toLowerCase() && plain !== second.toLowerCase()
      && !/(.)\1\1/i.test(name) && !RUDE.test(name) && /[aeiouyäöü]/i.test(name.slice(0, 6));
  });
  if (good.length === 0) return cleanName(`${first}-${second}`);
  // The best ones keep about half of each.
  const middle = (first.length + second.length) / 2;
  good.sort((x, y) => Math.abs(x.length - middle) - Math.abs(y.length - middle));
  const name = good[Math.floor(random() * Math.min(5, good.length))].toLowerCase();
  return cleanName(name[0].toUpperCase() + name.slice(1));
}
