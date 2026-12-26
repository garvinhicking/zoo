/**
 * Packs a text into upper-case letters and digits. QR codes store these
 * characters most compactly, and nothing can get lost when copying them.
 *
 * ZOO1: zlib-compressed, includes a checksum. ZOO0: uncompressed fallback.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export async function encodeShareCode(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  if (typeof CompressionStream === 'undefined') return `ZOO0${toBase32(bytes)}`;
  return `ZOO1${toBase32(await pipe(bytes, new CompressionStream('deflate')))}`;
}

/** Throws if the code is incomplete or damaged. Whitespace is ignored. */
export async function decodeShareCode(code: string): Promise<string> {
  const match = /^ZOO([01])([A-Z2-7]+)$/.exec(code.replace(/\s/g, '').toUpperCase());
  if (!match) throw new Error('Not a Zoo code');
  const bytes = fromBase32(match[2]);
  const plain = match[1] === '1' ? await pipe(bytes, new DecompressionStream('deflate')) : bytes;
  return new TextDecoder('utf-8', { fatal: true }).decode(plain);
}

async function pipe(bytes: Uint8Array<ArrayBuffer>, transform: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer());
}

export function toBase32(bytes: Uint8Array): string {
  let result = '';
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      result += ALPHABET[(buffer >> bits) & 31];
    }
    buffer &= (1 << bits) - 1;
  }
  return bits > 0 ? result + ALPHABET[(buffer << (5 - bits)) & 31] : result;
}

/** Expects letters of the alphabet only. */
export function fromBase32(text: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(Math.floor((text.length * 5) / 8));
  let buffer = 0;
  let bits = 0;
  let at = 0;
  for (const letter of text) {
    buffer = (buffer << 5) | ALPHABET.indexOf(letter);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes[at++] = (buffer >> bits) & 255;
    }
    buffer &= (1 << bits) - 1;
  }
  return bytes;
}
