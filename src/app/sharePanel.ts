import type { Animal } from '../save/animal';
import type { Family } from '../save/ancestry';
import { readText, writeText, type ReadText, type TextProblem } from '../save/animalText';
import { isLocalAddress } from '../share/animalLink';
import { clayNotice, sharedUrl } from '../share/clayLink';
import { drawQrCode, qrPath } from '../share/qr';
import { copyField } from './copy';

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const TEXT_PROBLEMS: Record<TextProblem, string> = {
  empty: 'Füge zuerst den Text eines Tieres ein.',
  long: 'Dieser Text ist zu lang für ein Tier.',
  json: 'Das ist kein vollständiger Tier-Text. Kopiere ihn noch einmal ganz, von der ersten bis zur letzten Klammer.',
  other: 'In diesem Text steckt kein Tier aus dem Zoo.',
  newer: 'Dieses Tier stammt aus einer neueren Version. Lade die Seite neu und versuche es noch einmal.',
  animal: 'Dem Tier in diesem Text fehlen seine Körperteile.',
  family: 'Der Stammbaum in diesem Text ist beschädigt.',
};

/** Dialog with the QR code, the link and the text of one animal; the text of another one can be read here. */
export class SharePanel {
  private readonly link = element<HTMLTextAreaElement>('share-link');
  private title = '';
  /** Modules along one side of the code. */
  private modules = 1;
  private opener: Element | null = null;
  private text = '';

  constructor(private readonly toggled: (open: boolean) => void, private readonly receive: (animal: Extract<ReadText, { ok: true }>) => void) {
    this.link.addEventListener('focus', () => this.link.select());
    element('share-copy').addEventListener('click', () => void this.copy());
    element('share-send').addEventListener('click', () => void this.send());
    element('share-close').addEventListener('click', () => this.close());
    element('share-to-text').addEventListener('click', () => this.turn(true));
    element('share-to-code').addEventListener('click', () => this.turn(false));
    element('share-text-copy').addEventListener('click', () => void this.copyText());
    element('share-text-load').addEventListener('click', () => this.load());
    element('share-text-close').addEventListener('click', () => this.close());
    const json = element<HTMLTextAreaElement>('share-json');
    json.addEventListener('focus', () => json.select());
    window.addEventListener('resize', () => this.fit());
  }

  get isOpen(): boolean {
    return !element('share').hidden;
  }

  open(animal: Animal, name: string | null, family: Family | null): void {
    const shared = sharedUrl(location.href, animal, name, family);
    const [base, data] = shared.url;
    this.text = writeText(animal, name, family);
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
          ? `Achtung: Diese Adresse funktioniert nur auf diesem Gerät.${clayNotice(shared)}`
          : `Mit der Handykamera scannen oder den Link weitergeben.${clayNotice(shared)}`,
    );
    element('share').hidden = false;
    this.turn(false);
    this.fit();
    this.toggled(true);
    element('share-close').focus();
  }

  close(): void {
    if (!this.isOpen) return;
    element('share').hidden = true;
    // The whole family may be a long text.
    this.text = element<HTMLTextAreaElement>('share-json').value = element<HTMLTextAreaElement>('share-import').value = '';
    this.toggled(false);
    if (this.opener instanceof HTMLElement) this.opener.focus();
  }

  /** Between the code and the text. */
  private turn(text: boolean): void {
    element('share-code').hidden = text;
    element('share-words').hidden = !text;
    if (!text) return;
    element<HTMLTextAreaElement>('share-json').value = this.text;
    element('share-text-say').textContent = 'In diesem Text steckt dein Tier mit seinem ganzen Stammbaum. Hebe ihn auf oder verschicke ihn.';
    element('share-text-copy').focus();
  }

  private async copyText(): Promise<void> {
    element('share-text-say').textContent = (await copyField(element<HTMLTextAreaElement>('share-json'))) ? 'Der Text ist kopiert.' : 'Kopieren geht hier nicht von selbst. Der Text ist markiert, kopiere ihn von Hand.';
  }

  private load(): void {
    const read = readText(element<HTMLTextAreaElement>('share-import').value);
    if (!read.ok) {
      element('share-text-say').textContent = TEXT_PROBLEMS[read.problem];
      return;
    }
    this.close();
    this.receive(read);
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
