import { Kind, type LandMesh } from './builder';
import { wrap } from './terrain';

/** Where the camera and the animal are, for everything that passes by. */
export interface Passing {
  /** Distance the animal has walked. */
  travel: number;
  time: number;
  period: number;
  /** Added to all heights: the slope below the animal or the level of the water. */
  lift: number;
  /** Camera position on the ground. */
  eye: readonly [x: number, z: number];
  /** Height of the waves that carry boats and buoys. */
  swell: number;
}

/** Metres at both ends of the path over which things grow and shrink. */
export const EDGE = 3;
export const SWIM_SPEED = 0.55;

/** 1 for everything visible, 0 for things between camera and animal. The shader below does the same. */
export function visibility(x: number, z: number, block: number, [ex, ez]: Passing['eye']): number {
  const square = ex * ex + ez * ez;
  if (block === 0 || square < 0.01) return 1;
  const t = (x * ex + z * ez) / square;
  if (t < 0.12) return 1;
  const beside = Math.hypot(x - ex * t, z - ez * t);
  return smoothstep(block + 1, block + 2.4, beside);
}

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** World position of vertex `v`, as in `PLACEMENT_SHADER`. */
export function placeVertex({ position, place, trait }: LandMesh, v: number, view: Passing): [number, number, number] {
  let [x, y, z] = [position[v * 3], position[v * 3 + 1], position[v * 3 + 2]];
  const [ax, az, ground, kind] = place.subarray(v * 4, v * 4 + 4);
  const [sway, , block] = trait.subarray(v * 3, v * 3 + 3);
  let along = az;
  if (kind > Kind.Still) along = wrap(az - view.travel + (kind === Kind.Swimmer ? view.time * SWIM_SPEED : 0), view.period);
  if (kind >= Kind.Prop) {
    const size = Math.min(1, (view.period / 2 - Math.abs(along)) / EDGE) * visibility(ax, along, block, view.eye);
    x = x * size + Math.sin(view.time * 1.4 + ax + az) * sway * y * size;
    y *= size;
    z = z * size + Math.cos(view.time * 1.1 + ax * 2) * sway * 0.6 * y;
    y += view.swell * Math.sin(view.time * 1.2 + ax * 0.7 + az);
  }
  return [ax + x, y + ground + view.lift, along + z];
}

export const PLACEMENT_SHADER = /* glsl */ `
attribute vec4 place;
attribute vec3 trait;
uniform float travel, time, period, lift, swell;
uniform vec2 eye;
vec3 passingBy(vec3 p) {
  float along = place.y;
  if (place.w > 0.5) {
    float moved = place.y - travel + (place.w > 2.5 ? time * ${SWIM_SPEED} : 0.0);
    along = mod(moved + period * 0.5, period) - period * 0.5;
  }
  if (place.w > 1.5) {
    float size = min(1.0, (period * 0.5 - abs(along)) / ${EDGE.toFixed(1)});
    float square = dot(eye, eye);
    vec2 at = vec2(place.x, along);
    float t = dot(at, eye) / max(square, 0.01);
    if (trait.z > 0.0 && square > 0.01 && t >= 0.12) size *= smoothstep(trait.z + 1.0, trait.z + 2.4, distance(at, eye * t));
    p *= size;
    p.x += sin(time * 1.4 + place.x + place.y) * trait.x * p.y;
    p.z += cos(time * 1.1 + place.x * 2.0) * trait.x * 0.6 * p.y;
    p.y += swell * sin(time * 1.2 + place.x * 0.7 + place.y);
  }
  return vec3(place.x + p.x, p.y + place.z + lift, along + p.z);
}`;
