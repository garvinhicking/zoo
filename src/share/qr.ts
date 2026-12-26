import qrcode from 'qrcode-generator';
import { encodeShareCode } from './code';

const QUIET_ZONE = 4;

/** Draws a code as an SVG path; one unit per module. The prefix may contain any ASCII characters. Throws if it is too long. */
export function qrPath(code: string, prefix = ''): { size: number; path: string } {
  // Type 0 picks the smallest size that fits; level M survives reflections on the screen.
  const qr = qrcode(0, 'M');
  if (prefix) qr.addData(prefix, 'Byte');
  qr.addData(code, 'Alphanumeric');
  qr.make();
  const count = qr.getModuleCount();
  let path = '';
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      if (qr.isDark(row, column)) path += `M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
    }
  }
  return { size: count + 2 * QUIET_ZONE, path };
}

/**
 * Largest code that a phone still reads easily from the screen of a tablet, measured with pictures as a camera takes them
 * (openspec: projektwissen, "QR-Codes prüfen"): version 16 with 81 modules along each side.
 */
export const EASY_VERSION = 16;
/** Bytes for data in a code of that version and of level M. */
const EASY_BYTES = 453;

/** Whether an address fits into such a code. Much quicker than drawing it. */
export function isEasyToScan(prefix: string, code: string): boolean {
  const letters = Math.floor(code.length / 2) * 11 + (code.length % 2) * 6;
  // Each half begins with its kind (4 bits) and its length (16 and 11 bits in codes of this size).
  return 20 + 8 * new TextEncoder().encode(prefix).length + 15 + letters <= EASY_BYTES * 8;
}

/** Fills the element with a QR code that contains the packed text. */
export async function showQrCode(host: Element, text: string): Promise<void> {
  drawQrCode(host, qrPath(await encodeShareCode(text)), 'QR-Code mit dem Ergebnis');
}

export function drawQrCode(host: Element, { size, path }: { size: number; path: string }, label: string): void {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  const background = document.createElementNS(namespace, 'rect');
  background.setAttribute('width', String(size));
  background.setAttribute('height', String(size));
  background.setAttribute('fill', '#fff');
  const modules = document.createElementNS(namespace, 'path');
  modules.setAttribute('d', path);
  modules.setAttribute('fill', '#000');
  svg.append(background, modules);
  host.replaceChildren(svg);
}
