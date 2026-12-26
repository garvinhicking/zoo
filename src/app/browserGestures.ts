/** Fields in which marking text, the loupe and the menu for pasting are needed. */
const WRITABLE = 'input, textarea, #build';

/**
 * Keeps gestures of the browser away from the game. Most of it is done by `touch-action` and `user-select` in style.css;
 * Safari asks for more, and pictures would still be dragged or open a menu.
 */
export function stopBrowserGestures(page: Document): void {
  const stop = (event: Event) => {
    if (!(event.target instanceof Element && event.target.closest(WRITABLE))) event.preventDefault();
  };
  // `gesturestart` and `gesturechange` only exist in Safari, where they zoom the page.
  for (const type of ['gesturestart', 'gesturechange']) page.addEventListener(type, (event) => event.preventDefault(), { passive: false });
  for (const type of ['dblclick', 'contextmenu', 'dragstart', 'selectstart']) page.addEventListener(type, stop);
}
