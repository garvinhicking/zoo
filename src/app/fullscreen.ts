/** Older Safari versions only know the prefixed names. */
interface PrefixedDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
}
interface PrefixedElement extends HTMLElement {
  webkitRequestFullscreen?: () => void;
}

const HINT =
  'Dieser Browser kann Webseiten nicht im Vollbild zeigen. Lege Zoo stattdessen über „Teilen“ und „Zum Home-Bildschirm“ ab und starte es von dort.';

export function bindFullscreen(button: HTMLElement, hint: HTMLElement): void {
  const page = document as PrefixedDocument;
  const root = document.documentElement as PrefixedElement;
  // Started from the home screen, the game already fills the screen.
  if (window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) {
    button.hidden = true;
    return;
  }

  const active = () => Boolean(page.fullscreenElement ?? page.webkitFullscreenElement);
  const sync = () => {
    button.setAttribute('aria-pressed', String(active()));
    button.setAttribute('aria-label', active() ? 'Vollbild beenden' : 'Vollbild');
  };
  let timer = 0;
  const explain = () => {
    hint.textContent = HINT;
    hint.hidden = !hint.hidden;
    clearTimeout(timer);
    timer = window.setTimeout(() => (hint.hidden = true), 9000);
  };

  button.addEventListener('click', async () => {
    try {
      if (active()) await (page.exitFullscreen ? page.exitFullscreen() : page.webkitExitFullscreen?.());
      else if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      else explain();
    } catch {
      explain();
    }
  });
  hint.addEventListener('click', () => (hint.hidden = true));
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
}
