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
