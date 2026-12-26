import type { Animal } from '../save/animal';
import { animalUrl, isLocalAddress } from '../share/animalLink';
import { drawQrCode, qrPath } from '../share/qr';
import { copyField } from './copy';

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** Dialog with the QR code and the link of one animal. */
export class SharePanel {
  private readonly link = element<HTMLTextAreaElement>('share-link');
  private title = '';
  /** Modules along one side of the code. */
  private modules = 1;
  private opener: Element | null = null;

  constructor(private readonly toggled: (open: boolean) => void) {
    this.link.addEventListener('focus', () => this.link.select());
    element('share-copy').addEventListener('click', () => void this.copy());
    element('share-send').addEventListener('click', () => void this.send());
    element('share-close').addEventListener('click', () => this.close());
    window.addEventListener('resize', () => this.fit());
  }

  get isOpen(): boolean {
    return !element('share').hidden;
  }

  open(animal: Animal, name: string | null): void {
    const [base, data] = animalUrl(location.href, animal, name);
    this.title = name ?? 'Ein Tier aus dem Zoo';
    this.opener = document.activeElement;
    element('share-title').textContent = name ? `„${name}“ teilen` : 'Tier teilen';
    this.link.value = base + data;
    element('share-send').hidden = typeof navigator.share !== 'function';
    let drawn = true;
    try {
      const code = qrPath(data, base);
      this.modules = code.size;
      drawQrCode(element('share-qr'), code, 'QR-Code mit dem Link zu diesem Tier');
    } catch {
      drawn = false;
    }
    element('share-qr').hidden = !drawn;
    this.say(
      !drawn
        ? 'Diese Adresse ist zu lang für einen QR-Code. Gib stattdessen den Link weiter.'
        : isLocalAddress(location.hostname)
          ? 'Achtung: Diese Adresse funktioniert nur auf diesem Gerät.'
          : 'Mit der Handykamera scannen oder den Link weitergeben.',
    );
    element('share').hidden = false;
    this.fit();
    this.toggled(true);
    element('share-close').focus();
  }

  close(): void {
    if (!this.isOpen) return;
    element('share').hidden = true;
    this.toggled(false);
    if (this.opener instanceof HTMLElement) this.opener.focus();
  }

  /** Every module gets the same whole number of pixels, which makes large codes much easier to read. */
  private fit(): void {
    const svg = element('share-qr').querySelector('svg');
    if (!svg || !this.isOpen) return;
    const pixels = Math.floor((element('share-qr').clientWidth * window.devicePixelRatio) / this.modules);
    svg.style.width = pixels > 0 ? `${(pixels * this.modules) / window.devicePixelRatio}px` : '';
  }

  private async copy(): Promise<void> {
    this.say((await copyField(this.link)) ? 'Der Link ist kopiert.' : 'Kopieren geht hier nicht von selbst. Der Link ist markiert, kopiere ihn von Hand.');
  }

  private async send(): Promise<void> {
    try {
      await navigator.share({ title: this.title, url: this.link.value });
    } catch (error) {
      // Closing the list of apps is no failure.
      if ((error as { name?: unknown } | null)?.name !== 'AbortError') this.say('Das Teilen hat nicht geklappt. Kopiere stattdessen den Link.');
    }
  }

  private say(text: string): void {
    element('share-text').textContent = text;
  }
}
