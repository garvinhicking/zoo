import type { Motion } from '../animation/motion';
import { isFootSlot, isLegSlot, type SlotId } from '../catalog';

/**
 * Every drawing on a button. A new one is an entry here and `<button data-icon="name">Word</button>`
 * in index.html, or `setButton` and `iconOf` in the code. They are drawn in a field of 24 × 24 with round lines
 * in the colour of the text. Only the modes keep theirs in modes.ts, and lists of parts show pictures.
 */
interface Icon {
  /** Size in pixels at which it is shown, unless the style sheet says something else. */
  size: number;
  /** Width of the lines; 0 for a mere area. */
  width: number;
  filled?: true;
  body: string;
}

/**
 * Small animals for the ways to move, drawn in a field of 24 × 24. They look to the left like the
 * animal in the pause and in the 2D mode. Each has a broad body, a head with its neck and thin
 * lines for everything else.
 */
export const FIGURES: Record<Motion, readonly [body: string, head: string, limbs: string]> = {
  stand: ['M9.500 11.500h7', 'M8.300 10.500L6.800 6.700 4 7.700', 'M7.200 5.500L8.500 3.300M18.500 11l1.700 3.500M8 13v7.300M11 13v7.300M15 13v7.300M18 13v7.300'],
  slow: ['M9.500 11h7', 'M8 11L5.500 9.700 3.300 12', 'M6 8.700l1.700-2M18.500 10.500l1.500 4M8.300 13l-1 7M10.700 13l1 7M15.300 13l-1 7M17.700 12.500l1 7.500'],
  walk: ['M9.500 10.500h7', 'M8.300 9.500L6.800 5.900 4 6.900', 'M7.200 4.700L8.500 2.500M18.500 9.500l2.800-1.500M8.500 12.500l-2.700 3.300-.8 4.200M10 12.500l1.700 3.500-.4 4M15.700 12.500L14 16l-.5 4M17.300 12.500l1.700 3.200 2 4'],
  trot: ['M9.500 10l7-.5', 'M8.300 9L6.600 5.400 3.800 6.400', 'M7 4.300L8.300 2.200M18.300 8.700l3.200-2M8.500 12L5 13.500l.8 3.800M10 12l2.300 3.300L14 19.500M15.500 11.500l-3 3.300M17.300 11.500l2.200 3.200 3-.2'],
  gallop: ['M9 10.500l7.500-1', 'M8 9.500L5.800 6.400 3 7.200', 'M6.500 5.400L8.200 3.500M18.300 9l3.700-1.500M8.300 12.300L4.500 13l-2.500 3.200M9.800 12.500L6.800 15.500l-1.300 3.700M16 12l2.700 3-.2 4.200M17.500 11.500l3.200 2 1.500 3.700'],
  race: ['M8.500 12.500l7.500-1', 'M7.500 11.500L4.900 9.300 2.700 10.100', 'M5.500 8.200l2.200-1.500M17.800 10.700l4-.7M7.800 14.300L3.800 15.300l-2.300.7M9.300 14.700l-3.500 3.500-2.500.6M15.500 14l3 3 3 .5M17 13.500l3.300.5 2 1M12.500 4.500h6.500M14.500 7.500h7'],
  jump: ['M9 9.500l6.500 3', 'M8 8.500L6.800 4.800 4 5.300', 'M7.500 3.500L9.300 1.800M17.500 13l2.700-2M9 11.500l-4 .7-1.500 2.600M10.500 12.500L7.700 14.700l-.5 2.800M15 14.500l2 2.700 3.500.5M4 21.500h16'],
  stumble: ['M10.500 12.500l6-3.500', 'M9 13L6 12.300 3.800 14.300', 'M6.500 11.200l.8-2.400M18 7.700L19.500 4M10 14.500L7 17.500l-3.500.5M11.500 14.500l-.5 3.500L8.500 20.300M16 11.500l1 4-1 4.500M17.500 10.500l2.700 3.500.8 4.500M3.300 9V6.500M6 5.500L4.900 3.500'],
  roll: ['M9 16h6', 'M7.800 17.300L6 19.700 3.500 18.700', 'M16.800 17l2.700 1.500M8.500 14L6.800 11.800 8 9.800M11 14l-.3-3.500M14 14l.5-3.500M16 14l1.800-2.200L16.500 9.800M3.500 9A9.300 9.300 0 0 1 19.800 6.500M20.500 2.500V7H16'],
  fall: ['M9 14.500h7', 'M7.800 15.700L6 19 3.200 18', 'M18.300 15.500l2.700 2M8.300 12.500L6.300 9.700 7 6.500M10.700 12.500l.5-3-1.200-3M15 12.500l-.5-3 1.500-3M17 12.500l2-2.700-.5-3.300M12.500 2v2.500M4 2.500V5M20.500 2v2.500'],
  fly: ['M8.500 13.500l7-1', 'M7 12.700L5.300 10.500 2.800 11.500', 'M17.500 12l4-1.500M10.500 12C10 7.500 12 4 16.500 2.500c.9 3.800-.3 7.200-3.500 9M9 15.500L7 18.300M11 15.500l-1 3M15 14.500l2 2.700M13.300 15l1.200 3.200'],
  hover: ['M9 12.500h6.500', 'M7.700 11.700L6.200 8.800 3.700 9.700', 'M17.500 12l2.500 1.500M9.500 10.500C8.500 7 9.500 4 12 2c2 2.300 2.300 5.500 1 8.500M14 10.500c.5-2.700 2.500-5 6-6 .2 3-1.200 5.500-3.700 6.700M9.500 14.500v3M15 14.500v3M7.500 21.500h2M11.500 21.500h2M15.500 21.500h2'],
  swim: ['M9.500 10.700h7', 'M8.300 9.700L6.800 6 4 7', 'M7.200 4.800L8.500 2.700M18.500 9.500l2.700-2.500M2 16.300c1.700-1.700 3.300-1.700 5 0s3.300 1.700 5 0 3.300-1.700 5 0 3.300 1.700 5 0M4 20.700c1.300-1.200 2.700-1.200 4 0s2.700 1.200 4 0 2.700-1.200 4 0 2.700 1.200 4 0'],
  dive: ['M9.700 15.300l4.800-4.800', 'M8.500 16.500L6.500 19.300 3.700 18.500', 'M7.500 20.300l2 1.500M16 9l3.200-1M11.700 16.500l.8 3 2.500.5M8.500 13L5.500 12M16 12l2.500 1.500 2.500-.5M2 4.500c1.700-1.700 3.300-1.700 5 0s3.300 1.700 5 0 3.300-1.700 5 0 3.300 1.700 5 0M3.500 14.500h.01M2.500 9.700h.01'],
};
const WIDTHS = [5, 3, 1.8];


const figure = (motion: Motion): string => FIGURES[motion].map((path, i) => `<path d="${path}" stroke-width="${WIDTHS[i]}" />`).join('');

const ICONS = {
  /** Potato with a face and legs, as in the menu of the modes. */
  potato: { size: 22, width: 1.8, body: '<path d="M7.500 4.500c2.300-2.700 7.500-2.700 9.800.500 2.300 3.200 1.400 8.300-1.900 10.600s-7.400 1.800-9.300-1.400S5.200 7.300 7.500 4.500zM9.800 7.800v.900M14 7.200v.900M9.500 11.300c1.500 1.500 3.700 1.300 5-.400M9.300 17.200l-.8 4.300H6.300M14.300 17.300l.8 4.200h2.200" />' },
  fold: { size: 20, width: 2.4, body: '<path d="M6 15l6-6 6 6" />' },
  settings: { size: 26, width: 2, body: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" />' },
  parts: { size: 26, width: 1.9, body: '<path d="M7 5.500C8.300 4 10.200 3.500 12.300 3.700c5.500-.4 9.200 2.600 9.200 7.800V20h-4v-4.500h-4.700V20h-4v-6C6 14 5.300 12 5.300 9.500c-1.500.8-1.800 2.200-1.800 4.300v3c0 1.900-2 1.700-2 .2M5.300 9.500C5.300 7.700 6 6.300 7 5.500M12.800 6.300c1.400 2.800.3 5.400-2 5.300-1.200 0-2-.8-2.200-2" /><circle cx="17.300" cy="10" r="1.700" fill="currentColor" stroke="none" />' },
  flat: { size: 28, width: 1.8, body: '<defs><radialGradient id="globe-shade" cx=".33" cy=".28" r=".8"><stop offset=".25" stop-color="currentColor" stop-opacity="0" /><stop offset="1" stop-color="currentColor" stop-opacity=".62" /></radialGradient></defs><g class="globe"><circle cx="12" cy="12" r="9.800" fill="url(#globe-shade)" /><path fill="currentColor" stroke="none" d="M7.200 4.200C9 3 11 2.700 12.600 3c.4 1.500-1.200 2-1.700 3.200S9 7.700 8.700 9.200 5.700 10.700 4.500 9.200c.3-1.900 1.200-3.900 2.700-5zM8.800 11.300c2-.3 4.200 1 4 2.700s-1.800 2.300-2 4-1.300 1.500-1.800 0-.3-2.200-1.200-3.300-.6-3.200 1-3.400zM15.800 5.800c1.700-.7 3.400.5 4.300 2.400s1.200 4.500.2 5-1.500-1-2.500-1.500-2.700-.5-2.700-2-.5-3.200.7-3.900z" /></g><g class="disc"><ellipse cx="12" cy="12" rx="10.800" ry="6.300" /><path fill="currentColor" stroke="none" d="M5 9.700c1.500-1.700 3.500-1.900 5-1.300.5.800-.8 1-1.200 1.700s-1.300.8-1.500 1.500S4.700 12 4 11.200c0-.6.4-1.100 1-1.500zM8 12.700c1.600-.1 2.600.5 2.500 1.300s-1.200 1.400-1.800 2.200-1.200.2-1.200-.7S6.700 12.800 8 12.700zM13.700 9.200c1.500-.9 4.500-.6 5.800.4s1 2.500 0 2.600-1.400-.2-2 .4-.5 2.300-1.300 2.500-1-1.500-1.300-2.400-1.700-.6-1.800-1.600.2-1.600.6-1.900z" /></g>' },
  fullscreen: { size: 26, width: 2, body: '<path class="enter" d="M14 10l6-6M14 4h6v6M10 14l-6 6M10 20H4v-6" /><path class="leave" d="M20.500 3.500L14 10M14 4v6h6M3.500 20.500L10 14M10 20v-6H4" />' },
  animals: { size: 28, width: 0, filled: true, body: '<ellipse cx="6" cy="11" rx="2" ry="2.7" /><ellipse cx="10" cy="6.5" rx="2" ry="2.8" /><ellipse cx="14.6" cy="6.5" rx="2" ry="2.8" /><ellipse cx="18.4" cy="11" rx="2" ry="2.7" /><path d="M12.2 11.2c-3 0-5.6 3.4-5.6 5.8 0 1.700 1.300 2.500 2.800 2.500 1.100 0 1.800-.5 2.800-.5s1.700.5 2.800.5c1.500 0 2.800-.8 2.800-2.500 0-2.400-2.600-5.800-5.600-5.800z" />' },
  saved: { size: 26, width: 2, body: '<path d="M12 19.5C7 15.8 3.5 12.7 3.5 9A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 20.5 9c0 3.7-3.5 6.8-8.5 10.5z" />' },
  scenery: { size: 26, width: 2, body: '<path d="M2.5 19.5L9 9l4.5 7.2M11.5 13.2l3.5-4.7 6.5 11z" /><circle cx="17.5" cy="5" r="1.8" />' },
  modes: { size: 28, width: 2, body: '<path d="M4 20L14.500 9.500M14.500 4.500l1.300 3.700 3.700 1.300-3.700 1.300-1.300 3.700-1.300-3.700L9.500 9.500l3.700-1.300zM19.500 15.500v4M17.500 17.500h4M6 4v3M4.500 5.500h3" />' },
  pause: { size: 24, width: 4, body: '<path d="M8.300 6.500v11M15.700 6.500v11" />' },
  resume: { size: 24, width: 2, filled: true, body: '<path d="M8 6l10 6-10 6z" />' },
  skeleton: { size: 28, width: 2.2, body: '<circle cx="12" cy="4.6" r="2.8" /><path d="M12 7.400v7.600M5 10.500h14M7 21.500l5-6.500 5 6.500" />' },
  markers: { size: 28, width: 2.2, body: '<circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" /><path class="off" d="M4 20L20 4" />' },
  swap: { size: 24, width: 2, body: '<path d="M4 8.500h14.500M15 5l3.500 3.500L15 12M20 15.500H5.500M9 12l-3.500 3.500L9 19" />' },
  heart: { size: 22, width: 0, filled: true, body: '<path d="M12 19.500C7 15.800 3.500 12.700 3.500 9A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 20.500 9c0 3.700-3.500 6.800-8.500 10.500z" />' },
  close: { size: 22, width: 2, body: '<path d="M6 6l12 12M18 6L6 18" />' },
  thumbUp: { size: 24, width: 2, body: '<path d="M7.500 11v9.500H3.500V11zM7.500 11l4-7.500c1.700 0 2.700 1.300 2.300 3L13.200 9.500h5c1.600 0 2.600 1.300 2.300 2.800l-1.300 6c-.3 1.300-1.200 2.200-2.500 2.200H7.500" />' },
  thumbDown: { size: 24, width: 2, body: '<g transform="matrix(1 0 0 -1 0 24)"><path d="M7.500 11v9.500H3.500V11zM7.500 11l4-7.500c1.700 0 2.700 1.300 2.300 3L13.200 9.500h5c1.600 0 2.600 1.300 2.300 2.800l-1.300 6c-.3 1.300-1.200 2.200-2.500 2.200H7.500" /></g>' },
  rename: { size: 24, width: 1.8, body: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500" />' },
  remove: { size: 24, width: 1.8, body: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 10.500v5.500M13.500 10.500v5.500" />' },
  warning: { size: 34, width: 1.8, body: '<path d="M12 4L2.500 20h19zM12 10v4.500M12 17.300v.01" />' },
  'body.head': { size: 24, width: 1.8, body: '<path d="M20.500 20.500c.3-6-1.500-10.500-5-13.500L14.300 3l-2.500 3C8 6.700 5.300 9.500 3 12.800c-1 1.700.3 3.700 2.300 3.300l5-1.300c2 1 2.500 3 2.500 5.700" /><circle cx="11" cy="10.3" r="1.3" fill="currentColor" stroke="none" />' },
  'body.hairHead': { size: 24, width: 1.8, body: '<circle cx="12" cy="15.2" r="6.300" /><circle cx="9.7" cy="15.2" r="1.2" fill="currentColor" stroke="none" /><circle cx="14.3" cy="15.2" r="1.2" fill="currentColor" stroke="none" /><path d="M6 12.500L2.800 9.500M7.700 10L5.500 5M10.300 8.800L9.700 2.800M13.700 8.800l.6-6M16.300 10L18.500 5M18 12.500l3.200-3" />' },
  'body.hairFace': { size: 24, width: 1.8, body: '<circle cx="12" cy="8.500" r="6.300" /><circle cx="9.7" cy="7.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="14.3" cy="7.5" r="1.2" fill="currentColor" stroke="none" /><path d="M9.500 11c1.500 1.200 3.500 1.200 5 0M8.700 14.500L8 18.500M12 15v6.500M15.300 14.500l.7 4M4.500 9.500L1 8.500M5 12l-3.500 1.500M19.500 9.500L23 8.500M19 12l3.500 1.500" />' },
  'body.hairBrows': { size: 24, width: 1.8, body: '<circle cx="6.800" cy="16" r="3.500" /><circle cx="17.200" cy="16" r="3.500" /><circle cx="6.8" cy="16" r="1.3" fill="currentColor" stroke="none" /><circle cx="17.2" cy="16" r="1.3" fill="currentColor" stroke="none" /><path d="M2.500 9.500c2-2 6-2.300 8 .3M13.500 9.800c2-2.600 6-2.300 8-.3M3.500 8.500L2.500 5M6 7.300V3.800M8.700 7.800l1-3.300M15.300 7.800l-1-3.300M18 7.300V3.800M20.500 8.500l1-3.500" />' },
  'body.leg': { size: 24, width: 1.8, body: '<path d="M8.500 3c-.3 5 .3 7.500-1 11-.8 2-4 2.700-4 5.500v1H14.500c.2-6 1.500-9.500 1.300-17.500" />' },
  'body.hairLegs': { size: 24, width: 1.8, body: '<path d="M6.500 3c-.3 5 .3 7.500-1 11-.8 2-3 2.700-3 5.500v1h9.500c.2-6 1.300-9.500 1.300-17.500M13.300 6l4.700 2.700M13.200 10l5 3M12.700 14l5.300 3.200M12.300 18l4 2.500" />' },
  'body.hairArms': { size: 24, width: 1.8, body: '<path d="M22 5.500H10.500M22 11H10.500M10.500 5.500c-1-1.700-4-1.700-5 0s-1 4 0 5.500 4 1.700 5 0M5 6.500L2 4.500M4.700 8.300H1M5 10l-3 2M12 11l-1 6M15.300 11l-.5 8M18.700 11l.3 8M22 11l1 6" />' },
  'body.foot': { size: 24, width: 1.8, body: '<path d="M7 14c0-2 2-3 5-3s5 1 5 3.500c0 3.500-2 6-5 6s-5-2.500-5-6.500zM7.500 11.500L5.300 7M10.300 10.500L9.800 4M13.700 10.500l.5-6.500M16.500 11.500L18.700 7" />' },
  'body.mouth': { size: 24, width: 1.8, body: '<path d="M2.500 9c5 1.500 14 1.500 19 0-.7 6.500-4.500 10-9.500 10s-8.800-3.500-9.500-10zM8 10v3h8v-3" />' },
  'body.tongue': { size: 24, width: 1.8, body: '<path d="M2.500 7.500c5 2 14 2 19 0M7.500 9v6.500a4.500 4.500 0 0 0 9 0V9M12 9.500v6" />' },
  'body.belly': { size: 24, width: 1.8, body: '<path d="M2.500 5.500h19M3 5.500c0 7.500 3.300 12 9 12s9-4.500 9-12" /><circle cx="12" cy="12.5" r="1.3" fill="currentColor" stroke="none" />' },
  'body.hairBelly': { size: 24, width: 1.8, body: '<path d="M2.500 4h19M3 4c0 6 3.300 9.500 9 9.500S21 10 21 4M5 11l-1.500 5M8 13.300L7 19.500M12 14v7.500M16 13.300l1 6.200M19 11l1.500 5" />' },
  'body.rump': { size: 24, width: 1.8, body: '<path d="M12 7.500C10 4 3.500 4.500 3.500 11S8 19.500 12 16.500c4 3 8.500 1 8.500-5.500S14 4 12 7.500zM12 7.500v5" />' },
  'body.hairRump': { size: 24, width: 1.8, body: '<path d="M12 5.500C10 2.500 4.500 3 4.500 8.500s4 7.500 7.500 5c3.500 2.500 7.500.5 7.500-5S14 2.500 12 5.500zM12 5.500v4M4.500 12L2 15.500M6.500 15l-1.500 5M10 16l-.5 5.500M14 16l.5 5.500M17.500 15l1.500 5M19.500 12l2.500 3.500" />' },
  'body.tail': { size: 24, width: 2.6, body: '<path d="M3 5c6-1.500 9 1 9 6s2.500 8.500 8.500 7.500" />' },
  'body.hairTail': { size: 24, width: 1.8, body: '<path d="M3 3.500c6-1 8.500 1 9 5.500" /><path d="M12 9L8.500 14.500 7.500 20.500M12 9L11 21.500M12 9l2.500 6 .3 6M12 9l5 5 2 6" />' },
  twoLegs: { size: 24, width: 1.8, body: '<path d="M12.500 14.500l1-5.500" stroke-width="5" /><path d="M12.500 7.500L11.500 4.500 8.500 5" stroke-width="3" /><path d="M12 3.300l1-1.800M11 10L7.500 9 5.500 6.500M11.500 11.500L8 12.500 6 11M12 17l-2 4.300H8M14 17l1.500 4.500H13.500M15 15.500l4 1.500 1.500-2" />' },
  fourLegs: { size: 24, width: 1.8, body: figure('stand') },
  eraser: { size: 24, width: 1.8, body: '<path d="M9 20L3.800 14.800a1.800 1.800 0 0 1 0-2.500l8.500-8.500a1.800 1.800 0 0 1 2.500 0l5.200 5.200a1.800 1.800 0 0 1 0 2.500L11.500 20zM8 8l8 8M9 20.500h12" />' },
  puzzle: { size: 24, width: 1.8, body: '<path d="M9.500 4.500a2.300 2.300 0 0 1 4.600 0V7h4.400v4.300a2.300 2.300 0 0 1 0 4.700V20.500H5.500V16a2.300 2.300 0 0 0 0-4.700V7h4z" />' },
  length: { size: 24, width: 1.8, body: '<path d="M13.500 15h3.500" stroke-width="5" /><path d="M12.500 14L10 4.800 6.500 6" stroke-width="3" /><path d="M10.500 3.500L11.500 1.500M19 14.500l1.500 3.500M12 17v5M14.300 17v5M17 17v5M19 16.500V22" />' },
  width: { size: 24, width: 1.8, body: '<path d="M8 9.500c1-1.700 2.500-2.500 5-2.500 4.500 0 7.500 3 7.500 6.500S17.500 20 13 20s-7-3-7-6.500c0-1.500.7-3 2-4zM8 9.500C6.500 10 3 9.700 2.500 8S5 5.500 6.500 5.500 9.500 6.500 9.700 7.700M6.800 5.300L7.500 3M9 19.500V22M17 19.500V22M20.500 12l2-2" />' },
  undo: { size: 24, width: 2.2, body: '<path d="M8.500 4.500L4 9l4.500 4.500M4.500 9H14a5.500 5.500 0 0 1 0 11H9" />' },
  resetPoint: { size: 24, width: 1.8, body: '<g transform="translate(-3.500 2)"><path d="M8.300 13.200l5-5c-.7-2 .3-3.700 2-3.700 1.200 0 2 .8 2.100 1.900 1.100.1 1.900.9 1.900 2.100 0 1.700-1.700 2.700-3.700 2l-5 5c.7 2-.3 3.700-2 3.700-1.200 0-2-.8-2.100-1.900-1.100-.1-1.900-.9-1.900-2.100 0-1.700 1.700-2.700 3.700-2z" /></g><path d="M21.500 12c0 4-2.500 7.500-6.500 8M17.500 17L14.500 20l3 2.500" />' },
  resetAll: { size: 24, width: 1.8, body: '<circle cx="8" cy="4.500" r="2.500" /><path d="M8 7v7.500M3 10h10M4 20.500l4-6 4 6M20.500 9c1.500 5-.5 10.500-5 11.500M18 17.500l-3 3 3 2.500" />' },
  tryOut: { size: 24, width: 1.8, body: figure('jump') },
  rubber: { size: 24, width: 1.8, body: '<path d="M5.500 8.500c4.300 2 8.700 2 13 0a3.500 3.500 0 1 1 0 7c-4.300-2-8.700-2-13 0a3.500 3.500 0 1 1 0-7z" /><circle cx="5.500" cy="12" r="1.200" fill="currentColor" stroke="none" /><circle cx="18.500" cy="12" r="1.200" fill="currentColor" stroke="none" /><path d="M10 5.500c1.300-1 2.700-1 4 0M10 18.500c1.300 1 2.700 1 4 0" />' },
  takeOver: { size: 24, width: 2, body: '<path d="M10.500 3.500H4v17h6.500M9 12h11.500M16 7.500l4.500 4.500-4.500 4.500" />' },
  wrench: { size: 24, width: 1.8, body: '<path d="M20.500 7.500a5 5 0 0 1-6.700 5L7 19.500a2 2 0 0 1-2.800-2.800l7-6.800a5 5 0 0 1 6-6.500L14.300 6.500l.5 2.700 2.700.5z" />' },
  light: { size: 20, width: 1.8, body: '<path d="M4 20.500L14 10.500M6.500 18C4.500 11.500 10 4.500 20.500 3.500c0 9.500-6 15.500-12.500 14M10 14.500h5.500M12.700 11.800h5.500" />' },
  heavy: { size: 20, width: 1.8, body: '<path d="M7 6.500h14c0 3-2 4.500-5 4.800v3.700l3 3.500H8l3-3.500v-3.700C8 11 6.800 9.500 7 8.500 4.500 8.500 2.500 8 2.500 6.500z" fill="currentColor" />' },
  heartPlus: { size: 24, width: 2, body: '<path d="M12 19.500C7 15.800 3.500 12.700 3.500 9A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 20.500 9c0 .7-.1 1.400-.4 2M18 14v7M14.500 17.500h7" />' },
  heartArrow: { size: 24, width: 1.9, body: '<path d="M12 19.500C7 15.800 3.500 12.700 3.500 9A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 20.500 9M14 14a4 4 0 0 1 7 1.500M21.500 12.500v3.300h-3.300M21 18.500a4 4 0 0 1-7 0M13.500 21.500v-3.200h3" />' },
  plane: { size: 24, width: 1.8, body: '<path d="M21 3L2.500 10.500l6.500 3L21 3l-5 17.500-7-7v7l3.500-3.500" />' },
  familyTree: { size: 26, width: 1.8, body: '<path d="M12 22v-5M8.500 22h7M12 17c-5.500 0-9.500-2.500-9.500-6.500 0-2.700 1.500-4.500 4-5C7.500 3 9.500 1.700 12 1.700S16.500 3 17.500 5.500c2.500.5 4 2.300 4 5 0 4-4 6.500-9.500 6.500z" /><g transform="translate(12 5.8) scale(0.95)" fill="currentColor" stroke="none"><ellipse cy="1.700" rx="2" ry="1.600" /><circle cx="-2.300" cy="-.4" r=".95" /><circle cx="-.8" cy="-1.700" r=".95" /><circle cx=".8" cy="-1.700" r=".95" /><circle cx="2.300" cy="-.4" r=".95" /></g><g transform="translate(7.3 11.5) scale(0.95)" fill="currentColor" stroke="none"><ellipse cy="1.700" rx="2" ry="1.600" /><circle cx="-2.300" cy="-.4" r=".95" /><circle cx="-.8" cy="-1.700" r=".95" /><circle cx=".8" cy="-1.700" r=".95" /><circle cx="2.300" cy="-.4" r=".95" /></g><g transform="translate(16.7 11.5) scale(0.95)" fill="currentColor" stroke="none"><ellipse cy="1.700" rx="2" ry="1.600" /><circle cx="-2.300" cy="-.4" r=".95" /><circle cx="-.8" cy="-1.700" r=".95" /><circle cx=".8" cy="-1.700" r=".95" /><circle cx="2.300" cy="-.4" r=".95" /></g>' },
  link: { size: 24, width: 2, body: '<path d="M10 13.500a4.500 4.500 0 0 0 6.700.4l3-3a4.500 4.500 0 0 0-6.400-6.400L12 5.800M14 10.500a4.500 4.500 0 0 0-6.700-.4l-3 3a4.500 4.500 0 0 0 6.400 6.400L12 18.200" />' },
  copy: { size: 24, width: 2, body: '<path d="M8.500 8.500h12v12.500h-12zM15.500 8.500V3h-12v12.500h5" />' },
  note: { size: 24, width: 1.8, body: '<path d="M5 2.500h9.500L19.500 7.500v14H5zM14 2.500v5.500h5.500M8.500 12h7.500M8.500 16h5" />' },
  qr: { size: 24, width: 1.8, body: '<path d="M3 3h6.500v6.500H3zM14.500 3H21v6.500h-6.500zM3 14.500h6.500V21H3z" /><path d="M6.250 6.250h.01M17.750 6.250h.01M6.250 17.750h.01M14.500 14.500h.01M20.700 14.500h.01M17.600 17.600h.01M14.500 20.700h.01M20.700 20.700h.01" stroke-width="2.6" />' },
  unpack: { size: 24, width: 1.8, body: '<path d="M10.500 9l4.500 1.500" stroke-width="5" /><path d="M9.300 8L8 4.800 5.500 5.500" stroke-width="3" /><path d="M8.500 3.500L10 1.800M9.500 10.500L5.500 11M16.500 10L19.500 7.500" /><path d="M3 14l2 7.500h14l2-7.500zM3 14L1 11.500M21 14l2-2.500" />' },
  egg: { size: 24, width: 1.8, body: '<path d="M12 2.500c4 0 7.500 6.500 7.500 11.300 0 4.700-3.300 7.700-7.500 7.700s-7.500-3-7.500-7.700C4.500 9 8 2.500 12 2.500zM4.800 13l3 2 2.700-3 3 3 2.700-3 3 1.800" />' },
  hearts: { size: 24, width: 1.8, body: '<path d="M8.300 13.500C4.800 10.900 2.500 9 2.500 6.500A3 3 0 0 1 8.300 5.300 3 3 0 0 1 14.100 6.500c0 2.500-2.300 4.400-5.800 7zM16.700 20.500c-2.700-2-4.500-3.500-4.500-5.400a2.350 2.350 0 0 1 4.500-.900 2.350 2.350 0 0 1 4.500.900c0 1.900-1.800 3.400-4.500 5.400z" />' },
  couple: { size: 26, width: 1.8, body: '<path d="M3 13h3.500" stroke-width="4" /><path d="M7.500 12L8.800 9 10.300 9.500" stroke-width="2.5" /><path d="M2 15v5M4.300 15.500V20M7.500 15v5M1.500 12L.8 9.500M8.300 8l-.8-1.700" stroke-width="1.6" /><g transform="matrix(-1 0 0 1 24 0)"><path d="M3 13h3.500" stroke-width="4" /><path d="M7.500 12L8.800 9 10.300 9.500" stroke-width="2.5" /><path d="M2 15v5M4.300 15.500V20M7.500 15v5M1.500 12L.8 9.500M8.300 8l-.8-1.700" stroke-width="1.6" /></g><path d="M12 6.500c-1.700-1.300-2.500-2-2.500-3a1.300 1.300 0 0 1 2.500-.5 1.300 1.300 0 0 1 2.500.5c0 1-.8 1.700-2.500 3z" fill="currentColor" stroke-width="1" />' },
  back: { size: 24, width: 2.2, body: '<path d="M20 12H4.500M11 5l-7 7 7 7" />' },
  redo: { size: 24, width: 2.2, body: '<path d="M15.500 4.500L20 9l-4.500 4.500M19.500 9H10a5.500 5.500 0 0 0 0 11h5" />' },
  clay: { size: 24, width: 1.9, body: '<path d="M3.500 14.500c-1-4.500 2.500-8.500 7-9 5-.600 10 2 10 6.500 0 4.500-3.500 7.500-9 7.500-4 0-7.200-2-8-5z" /><path d="M9 14a3.500 3.500 0 0 1 6-.500M7.500 11.500a5.500 5.500 0 0 1 9-.500M10.800 15.800a1.600 1.600 0 0 1 2.400-.200" stroke-width="1.400" />' },
  clayPull: { size: 26, width: 2, body: '<path d="M2 20h2.500c3.500 0 4-3.500 6-7l3-5.500c1-1.500 3.500 0 2.500 1.500l-2.500 5c-1.500 3.500 0 6 3.500 6h5" /><path d="M16 2.500h5.500V8M21.500 2.500l-4 4" />' },
  clayDent: { size: 26, width: 2, body: '<path d="M2 12.500h3.500c2.500 0 2.500 6.500 6.500 6.500s4-6.500 6.500-6.500H22" /><path d="M12 2.500v9M8.500 8l3.500 3.500L15.500 8" />' },
  clayBulge: { size: 26, width: 2, body: '<path d="M2 19.500h3.500c2.500 0 2.500-7 6.500-7s4 7 6.500 7H22" /><path d="M12 9.500v-7M8.500 6L12 2.500 15.500 6" />' },
  claySmooth: { size: 26, width: 2, body: '<path d="M2 6.500c1.500-3 3.500-3 5 0s3.500 3 5 0 3.500-3 5 0 3.500 3 5 0" /><path d="M12 10.500v5M9.500 13.500l2.500 2.500 2.500-2.500M3 20.500h18" />' },
  clayFlat: { size: 24, width: 1.9, body: '<path d="M8.300 10.800L13.800 5.300a2.500 2.500 0 0 1 3.500 0l1.400 1.400a2.500 2.500 0 0 1 0 3.500l-5.500 5.500a2.500 2.500 0 0 1-3.500 0l-1.400-1.400a2.500 2.500 0 0 1 0-3.500zM18.500 5.500l3-3M5.500 18.500l-3 3M3 9.500h.01M6 5h.01M18.500 19.500h.01M15 21.500h.01" />' },
  brushSmall: { size: 26, width: 1.400, body: '<circle cx="12" cy="12" r="10" stroke-dasharray="1.500 3" /><circle cx="12" cy="12" r="2.800" fill="currentColor" stroke="none" />' },
  brushMiddle: { size: 26, width: 1.400, body: '<circle cx="12" cy="12" r="10" stroke-dasharray="1.500 3" /><circle cx="12" cy="12" r="5.200" fill="currentColor" stroke="none" />' },
  brushLarge: { size: 26, width: 1.400, body: '<circle cx="12" cy="12" r="10" stroke-dasharray="1.500 3" /><circle cx="12" cy="12" r="8" fill="currentColor" stroke="none" />' },
  next: { size: 24, width: 2.2, body: '<path d="M4 12h15.500M13 5l7 7-7 7" />' },
  hole: { size: 24, width: 2, body: '<circle cx="12" cy="12" r="8.500" /><circle cx="12" cy="12" r="3.500" fill="currentColor" />' },
  bothSides: { size: 24, width: 1.9, body: '<path d="M12 2.500v19" stroke-dasharray="2.500 3" /><path d="M8.500 7.500C5 7.500 3 9.500 3 12s2 4.500 5.500 4.500zM15.500 7.500c3.500 0 5.500 2 5.500 4.500s-2 4.500-5.500 4.500z" />' },
  smaller: { size: 24, width: 2, body: '<circle cx="12" cy="12" r="5.500" /><path d="M9.500 12h5M3 3l3.500 3.500M3.500 7H7V3.500M21 21l-3.500-3.500M17 20.500V17h3.500" />' },
  larger: { size: 24, width: 2, body: '<circle cx="12" cy="12" r="5.500" /><path d="M9.500 12h5M12 9.500v5M6.500 6.500L3 3M3 6.500V3h3.500M17.500 17.500L21 21M21 17.500V21h-3.500" />' },
  turnLeft: { size: 24, width: 2.1, body: '<path d="M4.500 4v5.500H10M5 9.500a8 8 0 1 1-.800 6.500" />' },
  turnRight: { size: 24, width: 2.1, body: '<path d="M19.500 4v5.500H14M19 9.500a8 8 0 1 0 .800 6.500" />' },
  startOver: { size: 24, width: 1.9, body: '<path d="M20 3.500l-7.500 7.500M12.500 11l-2-2-6.500 6 6 6 6-6.500zM6.500 17.500l2.500-2.500M9.500 20.500l2.500-2.500M18.500 14v4M16.500 16h4" />' },
  heads: { size: 26, width: 1.5, body: '<g transform="translate(6.5 7)"><circle r="3.200" /><path d="M-2.700-1.800L-3-4.300-.9-3M2.700-1.800L3-4.300 .9-3" /><circle cx="-1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /><circle cx="1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /></g><g transform="translate(17.5 7)"><circle r="3.200" /><path d="M-1.800-2.700L-2.300-5.500M1.800-2.700l.5-2.800" /><circle cx="-1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /><circle cx="1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /></g><g transform="translate(6.5 18)"><circle r="3.200" /><path d="M-3.200-.5a1.700 1.700 0 1 1 1-2.500M3.200-.5a1.700 1.700 0 1 0-1-2.500" /><circle cx="-1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /><circle cx="1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /></g><g transform="translate(17.5 18)"><circle r="3.200" /><path d="M-3-1L-5 .5l1 2 1-.8M3-1l2 1.500-1 2-1-.8" /><circle cx="-1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /><circle cx="1.1" cy="-0.2" r="0.6" fill="currentColor" stroke="none" /></g>' },
  speed: { size: 24, width: 1.8, body: '<path d="M4.500 18.500a9.500 9.500 0 1 1 15 0M12 14l4.500-5M4.500 13h1.700M6.700 7.700l1.200 1.200M12 5.500v1.700M19.500 13h-1.700" /><circle cx="12" cy="14" r="1.7" fill="currentColor" stroke="none" />' },
  hare: { size: 24, width: 1.8, body: '<path d="M12.500 12.500h5" stroke-width="6" /><path d="M9.500 10.500L6.500 8.500 4 9.500" stroke-width="3.2" /><path d="M7.500 7.500L10 2.500M9 8l4.300-4M20.500 11l1.500-1M11 15.500L6.500 17.500 3.500 17M12.500 16l-3.500 3.500M18 15.500l2.500 1.500-2 2.500h3.500M16.500 15.500l1 3.500" />' },
  diamond: { size: 24, width: 1.8, body: '<path d="M7 3.500h10l4.500 5.500L12 21 2.500 9zM2.500 9h19M7 3.500L9 9l3 12L15 9l2-5.500M9 9l3-5.500L15 9" />' },
  'time.day': { size: 24, width: 1.8, body: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19" />' },
  'time.dawn': { size: 24, width: 1.8, body: '<path d="M2 18.500h20M7 18.500a5 5 0 0 1 10 0M3 13l1.700 1M21 13l-1.700 1M12 10.500V2.500M8.700 5.500L12 2.300l3.300 3.200M6 22h12" />' },
  'time.dusk': { size: 24, width: 1.8, body: '<path d="M2 18.500h20M7 18.500a5 5 0 0 1 10 0M3 13l1.700 1M21 13l-1.700 1M12 2.300v8M8.700 7.300L12 10.500l3.300-3.200M6 22h12" />' },
  'time.night': { size: 24, width: 1.8, body: '<path d="M17 16.500A8 8 0 1 1 8.500 5a6.500 6.500 0 0 0 8.500 11.500zM18 2.500v5M15.500 5h5M20.500 10.500v.01" />' },
  'clouds.none': { size: 24, width: 1.8, body: '<path d="M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700-1A4.500 4.500 0 0 1 17 18.500z" /><path d="M3.500 21.500L20.500 3.500" />' },
  'clouds.few': { size: 24, width: 1.8, body: '<path d="M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700-1A4.500 4.500 0 0 1 17 18.500z" />' },
  'clouds.many': { size: 24, width: 1.8, body: '<path d="M6 20.500a3.300 3.300 0 0 1-.4-6.500 4.500 4.500 0 0 1 8.700-.8 3.700 3.700 0 0 1 .2 7.300zM8.500 7.300a4 4 0 0 1 7.600-1.500 3.300 3.300 0 0 1 4.700 3.900 3 3 0 0 1-1 5.500" />' },
  'weather.none': { size: 24, width: 1.8, body: '<path d="M12 3c3.500 4.300 5.700 7.300 5.700 10.500a5.700 5.700 0 0 1-11.400 0C6.300 10.300 8.500 7.300 12 3zM3.500 20.500L20.500 5" />' },
  'weather.leaves': { size: 24, width: 1.8, body: '<path d="M4 20.500c1-3 3-6.500 7.500-9.500M6 17.500C3.500 10 9 4 20 3.500c.5 10-5 16.500-14 14zM17.500 20.500h.01M21 16h.01" />' },
  'weather.rain': { size: 24, width: 1.8, body: '<path d="M7 14.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700-1 4.500 4.500 0 0 1-.2 9zM8 17.500l-1.500 3.500M12.500 17.500L11 21M17 17.500L15.500 21" />' },
  'weather.snow': { size: 24, width: 1.6, body: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500M3 10.700l3.400-.9-.9-3.400M21 13.300l-3.400.9.9 3.400M21 10.700l-3.400-.9.9-3.400M3 13.300l3.400.9-.9 3.400" />' },
  'sky.auto': { size: 24, width: 1.8, body: '<circle cx="12" cy="12" r="5" /><path d="M12 7a5 5 0 0 1 0 10z" fill="currentColor" /><path d="M12 2v1.700M5 5l1.200 1.200M2 12h1.700M5 19l1.200-1.200M12 20.300V22M18.500 5.500h.01M21.500 12h.01M18.500 18.500h.01" />' },
  'sky.sun': { size: 24, width: 1.8, body: '<circle cx="12" cy="12" r="5" /><path d="M12 2v1.700M12 20.300V22M2 12h1.700M20.300 12H22M5 5l1.200 1.200M17.800 17.800L19 19M19 5l-1.200 1.200M6.200 17.800L5 19" />' },
  'sky.moon': { size: 24, width: 1.8, body: '<path d="M19.500 15.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 9.500 12z" />' },
  'sky.mars': { size: 24, width: 1.8, body: '<circle cx="12" cy="12" r="8.800" /><path d="M4 9c3 1.500 5-.5 8 .7s5 .8 7.700-.7M5 16.500c2.500-1.500 4.500 0 7.500-.5s4-1.500 7.500 0M9 5.500h.01M15 13h.01" />' },
  'sky.mushroom': { size: 24, width: 1.8, body: '<path d="M4 10.500C3 6.500 6.500 5.500 7 5c1-2 3-2.500 5-2.500s4 .5 5 2.500c.5.500 4 1.500 3 5.500-.7 2.200-4.500 2-5.500.700-1 1.300-4 1.300-5 0-1 1.300-4.800 1.500-5.500-.7zM10 13c0 3-.5 5-2 7M14 13c0 3 .5 5 2 7M4 21h16M7.500 15.500c2.500 1.300 6.500 1.300 9 0" />' },
  'sky.none': { size: 24, width: 1.8, body: '<circle cx="12" cy="12" r="7.500" stroke-dasharray="2.500 3.700" />' },
} satisfies Record<string, Icon>;
export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

function draw(svg: SVGSVGElement, { size, width, filled, body }: Icon): SVGSVGElement {
  const attributes = { viewBox: '0 0 24 24', width: size, height: size, fill: filled ? 'currentColor' : 'none', stroke: width ? 'currentColor' : 'none', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
  for (const [name, value] of Object.entries(attributes)) svg.setAttribute(name, String(value));
  svg.innerHTML = body;
  return svg;
}

const blank = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg');

export const iconOf = (name: IconName): SVGSVGElement => draw(blank(), ICONS[name]);

/** Puts the drawings into the page: into every `svg` that names one, and in front of the word of every button that does. */
export function fillIcons(root: ParentNode): void {
  for (const svg of root.querySelectorAll<SVGSVGElement>('svg[data-icon]')) draw(svg, ICONS[svg.dataset.icon as IconName]);
  for (const button of root.querySelectorAll<HTMLElement>('button[data-icon]')) setButton(button, button.dataset.icon as IconName, button.textContent);
}

/** Drawing and word of a button. The style sheet may hide the word where there is no room, so it is the name as well. */
export function setButton(button: HTMLElement, name: IconName, text: string): void {
  button.classList.add('labelled');
  button.setAttribute('aria-label', text.replace(/\u00ad/g, ''));
  button.replaceChildren(iconOf(name), Object.assign(document.createElement('span'), { textContent: text }));
}

/** Drawing of a place at the animal, for the short ways to its neighbours. Null if there is none. */
export function placeIcon(slot: SlotId): IconName | null {
  const name = `body.${isLegSlot(slot) ? 'leg' : isFootSlot(slot) ? 'foot' : slot}`;
  return name in ICONS ? (name as IconName) : null;
}

export function motionIcon(motion: Motion): SVGSVGElement {
  return draw(blank(), { size: 26, width: WIDTHS[2], body: figure(motion) });
}
