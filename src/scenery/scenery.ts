/** Everything the user can choose about the surroundings, free of any browser API. */
export const BACKDROPS = [
  ['meadow', 'Wiese'], ['steppe', 'Steppe'], ['desert', 'Wüste'], ['stones', 'Auf Steinen'], ['mountains', 'Auf den Bergen'],
  ['water', 'Auf dem Wasser'], ['underwater', 'Unter Wasser'], ['city', 'Stadt'], ['stable', 'Stall'], ['apartment', 'Wohnung'], ['plain', 'Einfarbig'],
] as const;
export const TIMES = [['dawn', 'Morgendämmerung'], ['day', 'Tag'], ['dusk', 'Abenddämmerung'], ['night', 'Nacht']] as const;
export const CLOUDS = [['none', 'Keine'], ['few', 'Wenige'], ['many', 'Viele']] as const;
export const WEATHERS = [['none', 'Trocken'], ['leaves', 'Blätter'], ['rain', 'Regen'], ['snow', 'Schnee']] as const;
/** `auto` is the sun, at night the moon. */
export const BODIES = [['auto', 'Je nach Zeit'], ['sun', 'Sonne'], ['moon', 'Mond'], ['mars', 'Mars'], ['mushroom', 'Atompilz'], ['none', 'Nichts']] as const;

type IdOf<T extends readonly (readonly [string, string])[]> = T[number][0];
export type Backdrop = IdOf<typeof BACKDROPS>;
export type Time = IdOf<typeof TIMES>;
export type Clouds = IdOf<typeof CLOUDS>;
export type Weather = IdOf<typeof WEATHERS>;
export type Body = IdOf<typeof BODIES>;

export interface Scenery {
  backdrop: Backdrop;
  /** Colour of the plain backdrop as #rrggbb. */
  color: string;
  time: Time;
  clouds: Clouds;
  weather: Weather;
  body: Body;
}

export const DEFAULT_SCENERY: Scenery = { backdrop: 'meadow', color: '#8fc7d8', time: 'day', clouds: 'few', weather: 'none', body: 'auto' };

/** Neither a studio wall nor the bottom of the sea shows the sky. */
export const showsSky = ({ backdrop }: Pick<Scenery, 'backdrop'>): boolean => backdrop !== 'plain' && backdrop !== 'underwater';
export const isIndoors = ({ backdrop }: Pick<Scenery, 'backdrop'>): boolean => backdrop === 'stable' || backdrop === 'apartment';

/** What really hangs in the sky. */
export const bodyOf = ({ body, time }: Pick<Scenery, 'body' | 'time'>): Exclude<Body, 'auto'> => (body === 'auto' ? (time === 'night' ? 'moon' : 'sun') : body);

/** Accepts anything and replaces whatever is missing or unknown. */
export function readScenery(data: unknown): Scenery {
  const given = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>;
  const pick = <T extends string>(options: readonly (readonly [T, string])[], key: keyof Scenery): T =>
    options.find(([id]) => id === given[key])?.[0] ?? (DEFAULT_SCENERY[key] as T);
  return {
    backdrop: pick(BACKDROPS, 'backdrop'),
    color: typeof given.color === 'string' && /^#[0-9a-f]{6}$/i.test(given.color) ? given.color.toLowerCase() : DEFAULT_SCENERY.color,
    time: pick(TIMES, 'time'),
    clouds: pick(CLOUDS, 'clouds'),
    weather: pick(WEATHERS, 'weather'),
    body: pick(BODIES, 'body'),
  };
}

const KEY = 'zoo.scenery';

export function loadScenery(storage: Pick<Storage, 'getItem'>): Scenery {
  try {
    return readScenery(JSON.parse(storage.getItem(KEY) ?? 'null'));
  } catch {
    return DEFAULT_SCENERY;
  }
}

export function saveScenery(storage: Pick<Storage, 'setItem'>, scenery: Scenery): void {
  try {
    storage.setItem(KEY, JSON.stringify(scenery));
  } catch {
    // Without storage the choice lasts until the page is reloaded.
  }
}
