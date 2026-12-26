import { catalog } from '../catalog';
import { speciesOf, suggestName, type Animal, type Lineage, type ReadAnimal } from '../save/animal';
import { encodeAnimal, isSameAnimal } from '../share/animalLink';
import { iconOf, setButton, type IconName } from './icons';
import { AnimalLibrary, MAX_NAME, cleanName, readCurrent, sameName, type CurrentAnimal, type AnimalStorage, type Outcome, type ReadProblem, type SavedAnimal, type Undo, type WriteProblem } from '../save/library';

const WRITE_PROBLEMS: Record<WriteProblem, string> = {
  full: 'Der Speicher des Browsers ist voll. Lösche ein Tier und versuche es noch einmal.',
  blocked: 'Der Browser erlaubt kein Speichern, zum Beispiel in einem privaten Fenster.',
  newer: 'Diese Tiere stammen aus einer neueren Version. Bitte lade die Seite neu.',
  taken: 'Diesen Namen hat schon ein anderes Tier.',
  missing: 'Dieses Tier gibt es nicht mehr.',
};
const READ_PROBLEMS: Record<ReadProblem, string> = {
  damaged: 'Einige gespeicherte Tiere sind beschädigt und fehlen hier.',
  newer: WRITE_PROBLEMS.newer,
  blocked: WRITE_PROBLEMS.blocked,
};

export interface SavedPanelHost {
  /** The animal as it is being built, and the name it was saved or loaded with. */
  current(): CurrentAnimal;
  show(animal: ReadAnimal, name: string, parents?: Lineage): void;
  /** Stores the ancestors of an animal that is about to be saved. */
  secure(parents: Lineage | undefined): WriteProblem | null;
  showTree(): void;
  setName(name: string | null): void;
  /** Animals that were replaced, overwritten or deleted, the newest first. */
  kept(): CurrentAnimal[];
  fetch(animal: CurrentAnimal): void;
  /** An animal has left the list. */
  removed(animal: CurrentAnimal): void;
  share(animal: Animal, name: string | null, parents?: Lineage): void;
  close(): void;
  /** Small picture of an animal. */
  picture(animal: Animal): HTMLElement;
}

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** Panel "Meine Tiere": saves the current animal and manages the list. */
export class SavedPanel {
  private readonly library: AnimalLibrary;
  private readonly input = element<HTMLInputElement>('saved-name');
  private animals: SavedAnimal[] = [];
  private renaming: string | null = null;
  private undo: Undo | null = null;

  constructor(storage: AnimalStorage, private readonly host: SavedPanelHost) {
    this.library = new AnimalLibrary(storage);
    this.input.maxLength = MAX_NAME;
    this.input.addEventListener('input', () => this.syncSaveButton());
    element('saved-form').addEventListener('submit', (event) => {
      event.preventDefault();
      this.save();
    });
    element('saved-share').addEventListener('click', () => {
      const { animal, name, parents } = this.host.current();
      this.host.share(animal, name, parents);
    });
    element('saved-tree').addEventListener('click', () => {
      this.host.close();
      this.host.showTree();
    });
    element('saved-undo').addEventListener('click', () => {
      if (!this.undo) return;
      const { name } = this.undo.entry;
      this.report(this.library.restore(this.undo), `„${name}“ ist wieder da.`);
    });
  }

  /** Called whenever the panel is opened. */
  open(): void {
    this.renaming = null;
    const problem = this.refresh();
    this.say(problem ? READ_PROBLEMS[problem] : '');
    const { animal, name, parents } = this.host.current();
    element('saved-tree').hidden = !parents;
    this.input.value = name ?? suggestName(animal, (other) => this.isTaken(other));
    this.syncSaveButton();
  }

  /** Replaced or deleted animals that are neither in the list nor on the stage, the newest first. */
  missing(animals = this.library.list().animals): CurrentAnimal[] {
    const others = new Set([this.host.current().animal, ...animals.flatMap(({ animal }) => animal ?? [])].map((animal) => encodeAnimal(animal)));
    return this.host.kept().filter(({ animal }) => !others.has(encodeAnimal(animal)));
  }

  private refreshKept(): void {
    const kept = this.missing(this.animals);
    element('kept').hidden = kept.length === 0;
    element('kept-list').replaceChildren(...kept.map((own) => {
      const row = document.createElement('li');
      const button = loadButton(titleOf(own), describe(own.animal), this.host.picture(own.animal));
      button.addEventListener('click', () => {
        this.host.close();
        this.host.fetch(own);
      });
      row.append(button);
      return row;
    }));
  }

  /** Whether the list already keeps exactly this animal. */
  holds(own: Animal): boolean {
    return this.library.list().animals.some(({ animal }) => animal && isSameAnimal(animal, own));
  }

  /** The name, with a number if another animal already has it. */
  freeName(wanted: string, own: Animal): string {
    const { animals } = this.library.list();
    const taken = (name: string) => animals.some((saved) => sameName(saved.name, name) && !(saved.animal && isSameAnimal(saved.animal, own)));
    let name = wanted;
    for (let i = 2; taken(name); i++) name = `${[...wanted].slice(0, MAX_NAME - 1 - String(i).length).join('')} ${i}`;
    return name;
  }

  private isTaken(name: string): boolean {
    return this.animals.some((saved) => sameName(saved.name, name));
  }

  list(): SavedAnimal[] {
    return this.library.list().animals;
  }

  /** Saves the current animal without this panel and says what came of it. Never overwrites another animal. */
  saveAs(wanted: string): string {
    const name = this.freeName(wanted, this.host.current().animal);
    const outcome = this.store(name);
    if (!outcome.ok) return WRITE_PROBLEMS[outcome.problem];
    this.host.setName(name);
    return `„${name}“ ist gespeichert.`;
  }

  private store(name: string): Outcome {
    const { animal, parents } = this.host.current();
    const problem = parents ? this.host.secure(parents) : null;
    return problem ? { ok: false, problem } : this.library.save(name, animal, new Date(), parents);
  }

  private save(): void {
    const { animal } = this.host.current();
    const name = cleanName(this.input.value) || suggestName(animal, (other) => this.isTaken(other));
    const outcome = this.store(name);
    if (outcome.ok) {
      this.host.setName(name);
      this.input.value = name;
      // Hides the keyboard, which covers the list on a tablet.
      this.input.blur();
    }
    this.report(outcome, outcome.ok && outcome.undo ? `„${name}“ ist überschrieben.` : `„${name}“ ist gespeichert.`);
  }

  private load({ name, animal, parents }: SavedAnimal): void {
    if (!animal) return;
    this.host.show(animal, name, parents);
    element('saved-tree').hidden = !parents;
    this.input.value = name;
    this.refresh();
    if (animal.replaced.length > 0) this.say('Einige Teile dieses Tieres sind hier unbekannt und wurden ersetzt.');
    else this.host.close();
  }

  private rename(from: string, to: string): void {
    const name = cleanName(to);
    if (!name) {
      this.say('Bitte gib einen Namen ein.');
      return;
    }
    const outcome = this.library.rename(from, name);
    if (outcome.ok) {
      this.renaming = null;
      const current = this.host.current().name;
      if (current !== null && sameName(current, from)) {
        this.host.setName(name);
        this.input.value = name;
      }
    }
    this.report(outcome, `Der neue Name ist „${name}“.`);
    if (outcome.ok) this.focusEntry(name);
  }

  private remove(name: string): void {
    this.renaming = null;
    this.report(this.library.remove(name), `„${name}“ ist gelöscht.`);
    if (this.undo) element('saved-undo').focus();
  }

  /** Shows what a change has led to. While a rejected name is edited, the row stays as it is. */
  private report(outcome: Outcome, success: string): void {
    if (outcome.ok) {
      const gone = outcome.undo && readCurrent(outcome.undo.entry);
      if (gone && !this.holds(gone.animal)) this.host.removed(gone);
      this.refresh();
      this.say(success, outcome.undo);
    } else {
      this.say(WRITE_PROBLEMS[outcome.problem]);
    }
  }

  private say(text: string, undo: Undo | null = null): void {
    this.undo = undo;
    element('saved-message').hidden = text === '';
    element('saved-text').textContent = text;
    element('saved-undo').hidden = undo === null;
    // The message sits above the list and may be scrolled out of sight.
    if (text) element('saved').scrollTop = 0;
  }

  private syncSaveButton(): void {
    const taken = this.isTaken(cleanName(this.input.value));
    setButton(element('saved-save'), taken ? 'heartArrow' : 'heartPlus', taken ? 'Überschreiben' : 'Speichern');
  }

  private refresh(): ReadProblem | null {
    const { animals, problem } = this.library.list();
    this.animals = animals;
    const { name } = this.host.current();
    element('saved-empty').hidden = animals.length > 0;
    element('saved-list').replaceChildren(...animals.map((saved) => (saved.name === this.renaming ? this.renameRow(saved.name) : this.row(saved, name !== null && sameName(name, saved.name)))));
    this.refreshKept();
    this.syncSaveButton();
    return problem;
  }

  private row(saved: SavedAnimal, current: boolean): HTMLElement {
    const row = document.createElement('li');
    row.dataset.name = saved.name;
    const date = saved.savedAt?.toLocaleDateString('de', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'numeric', year: 'numeric' });
    const load = loadButton(saved.name, saved.animal ? `${describe(saved.animal)}${date ? ` · ${date}` : ''}${saved.parents ? ' · mit Stammbaum' : ''}` : 'Nicht lesbar in dieser Version', saved.animal && this.host.picture(saved.animal));
    load.disabled = saved.animal === null;
    if (current) load.setAttribute('aria-current', 'true');
    load.addEventListener('click', () => this.load(saved));
    const share = iconButton('plane', `„${saved.name}“ teilen`);
    share.disabled = saved.animal === null;
    share.addEventListener('click', () => saved.animal && this.host.share(saved.animal, saved.name, saved.parents));
    const rename = iconButton('rename', `„${saved.name}“ umbenennen`);
    rename.addEventListener('click', () => {
      this.renaming = saved.name;
      this.say('');
      this.refresh();
      const input = element('saved-list').querySelector('input')!;
      input.focus();
      input.select();
    });
    const remove = iconButton('remove', `„${saved.name}“ löschen`);
    remove.addEventListener('click', () => this.remove(saved.name));
    row.append(load, share, rename, remove);
    return row;
  }

  private renameRow(name: string): HTMLElement {
    const row = document.createElement('li');
    const form = document.createElement('form');
    const input = document.createElement('input');
    const submit = document.createElement('button');
    const cancel = document.createElement('button');
    input.value = name;
    input.maxLength = MAX_NAME;
    input.autocomplete = 'off';
    input.enterKeyHint = 'done';
    input.setAttribute('aria-label', 'Neuer Name');
    setButton(submit, 'thumbUp', 'OK');
    submit.className = 'ok thumb';
    cancel.type = 'button';
    setButton(cancel, 'close', 'Abbrechen');
    const stop = () => {
      this.renaming = null;
      this.say('');
      this.refresh();
      this.focusEntry(name);
    };
    cancel.addEventListener('click', stop);
    form.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      // Otherwise the whole panel would close.
      event.stopPropagation();
      stop();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.rename(name, input.value);
      // Still there if the name was rejected.
      if (this.renaming !== null) input.focus();
    });
    form.append(input, submit, cancel);
    row.append(form);
    return row;
  }

  private focusEntry(name: string): void {
    const row = [...element('saved-list').children].find((child) => (child as HTMLElement).dataset.name === name);
    row?.querySelector<HTMLElement>('button:enabled')?.focus();
  }
}

/** What a replaced animal is called in the menus. */
export const titleOf = ({ animal, name }: CurrentAnimal): string => name ?? suggestName(animal, () => false);

function loadButton(name: string, about: string, picture: HTMLElement | null): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'load';
  const text = document.createElement('span');
  text.append(Object.assign(document.createElement('strong'), { textContent: name }), Object.assign(document.createElement('small'), { textContent: about }));
  button.append(picture ?? '', text);
  return button;
}

/** The species of which an animal consists. */
export function describe(animal: Animal): string {
  const species = speciesOf(animal).map((id) => catalog[id].label);
  const more = species.length > 3 ? ` und ${species.length - 3} mehr` : '';
  return `${species.slice(0, 3).join(', ')}${more}`;
}

function iconButton(icon: IconName, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'icon';
  button.setAttribute('aria-label', label);
  button.append(iconOf(icon));
  return button;
}
