/** Long lists of choices that are divided into groups of animals. Everything here works without a browser. */

export interface Section<G, T> {
  group: G;
  items: T[];
}

/** Items by group. Groups follow `order`, whichever of them are there, and within a group everything keeps its order, so that nothing moves when more is appended. */
export function sectionsOf<G, T>(items: readonly T[], groupOf: (item: T) => G, order: readonly G[]): Section<G, T>[] {
  const sections = new Map<G, T[]>();
  for (const item of items) {
    const group = groupOf(item);
    const section = sections.get(group);
    if (section) section.push(item);
    else sections.set(group, [item]);
  }
  return [...sections].map(([group, members]) => ({ group, items: members })).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
}

/** What a list shows, along its scrolling direction. */
export interface Window {
  /** Where the visible part begins, how long it is and how far one can scroll. */
  at: number;
  room: number;
  most: number;
}

/**
 * The section in which somebody looks right now, given where each one starts.
 * The point that decides wanders from the front edge at the beginning of the
 * list to the back edge at its end, so that even the last short group gets its turn.
 */
export function sectionAt(starts: readonly number[], { at, room, most }: Window): number {
  const point = at + (most > 0 ? Math.min(1, at / most) * room : 0);
  let found = 0;
  starts.forEach((start, i) => {
    if (start <= point + 1) found = i;
  });
  return found;
}

/** Where to scroll so that an entry stands in the middle. */
export const centred = (start: number, size: number, { room, most }: Window): number => Math.max(0, Math.min(most, start + size / 2 - room / 2));

/** Remembers how far somebody has scrolled in each list, as long as the same thing is chosen there. */
export class Places {
  private readonly places = new Map<string, { at: number; chosen: string | null }>();

  put(list: string, at: number, chosen: string | null): void {
    this.places.set(list, { at, chosen });
  }

  /** Null if the list is new or something else is chosen by now, which then has to be shown. */
  get(list: string, chosen: string | null): number | null {
    const place = this.places.get(list);
    return place && place.chosen === chosen ? place.at : null;
  }
}
