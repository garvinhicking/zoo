import type { TongueDef, TongueHabit } from '../catalog';
import { smooth } from './motion';

/** What a tongue does at one moment. */
export interface TongueMove {
  /** Share of its reach by which it is out. */
  out: number;
  /** Degrees by which the jaw opens for it. */
  open: number;
  /** Share by which the tip hangs down. */
  hang: number;
  /** Turns the tip up, in degrees. */
  curl: number;
}

/** Seconds that a visit outside takes, how far the jaw opens for it and how the tip turns up. */
const VISITS: Record<TongueHabit, { seconds: number; open: number; curl: number }> = {
  pant: { seconds: 3.4, open: 15, curl: 0 },
  lick: { seconds: 1.7, open: 13, curl: 62 },
  flick: { seconds: 1.1, open: 7, curl: 0 },
  shoot: { seconds: 0.6, open: 17, curl: 8 },
  curl: { seconds: 2.8, open: 11, curl: 75 },
};
/** Angle at which a selected tongue is shown. */
const SHOWN_OPEN = 19;

/**
 * Most of the time a tongue rests. Every few seconds it comes out in the way of
 * its species, which opens the mouth. `mouth` is how far that is
 * open anyway and how it pants, `shown` holds the tongue out while somebody looks at it.
 */
export function tongueAt(time: number, { habit, every }: TongueDef, { angle, pant, pants }: { angle: number; pant: number; pants: boolean }, shown: number, move: TongueMove): TongueMove {
  const { seconds, open, curl } = VISITS[habit];
  const p = ((time + 0.55 * every) % every) / seconds;
  // Frogs are out at once, all others take their time.
  const edge = habit === 'shoot' ? 0.3 : habit === 'flick' ? 0.2 : 0.3;
  const visit = p < 1 ? smooth(Math.min(1, p / edge, (1 - p) / edge)) : 0;
  const panting = habit === 'pant';
  // A mouth that pants anyway needs no extra visits.
  const own = panting && pants ? 0 : visit;
  move.out = Math.max(own, panting ? pant : 0, 0.8 * shown);
  move.open = Math.max(own * (open + (panting ? 3 * Math.sin(time * 11) : 0)), shown * Math.max(0, SHOWN_OPEN - angle));
  move.hang = Math.max(panting ? move.out : 0, 0.7 * shown * (1 - own));
  const waving = habit === 'flick' ? 26 * Math.sin(time * 30) * move.out : 0;
  move.curl = curl * own * smooth(Math.min(1, Math.max(0, 1.6 * p - 0.3))) + waving;
  return move;
}
