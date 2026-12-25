import type { ModeResult } from '../bench/run';
import { ANIMAL_COUNTS } from '../bench/stats';

const number = (value: number, digits = 0) => value.toFixed(digits).replace('.', ',');

export function reportRows(results: readonly ModeResult[]): [string, ...string[]][] {
  const row = (label: string, value: (r: ModeResult) => string): [string, ...string[]] => [label, ...results.map(value)];
  const most = ANIMAL_COUNTS[ANIMAL_COUNTS.length - 1];
  return [
    row('Mittlere Bildrate (FPS)', (r) => number(r.single.averageFps, 1)),
    row('Bildzeit, 95 % (ms)', (r) => number(r.single.p95, 1)),
    row('Dreiecke pro Tier', (r) => number(r.triangles)),
    row('Umbaudauer (ms)', (r) => number(r.buildMs)),
    row('Tiere mit mind. 30 FPS', (r) => (r.maxAnimals === most ? `${most} oder mehr` : String(r.maxAnimals))),
  ];
}

export function reportText(results: readonly ModeResult[], device: string): string {
  const lines = reportRows(results).map(([label, performance, high]) => `${label}: Performance ${performance} | High Quality ${high}`);
  return ['Zoo Geschwindigkeitstest', ...lines, device].join('\n');
}
