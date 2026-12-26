import { Vector3 } from 'three';
import { smooth } from '../animation/motion';

export interface View {
  target: Vector3;
  distance: number;
  /** Angle around the vertical axis; 0 looks at the face, positive values at the left side. */
  azimuth: number;
  /** Angle from straight above. */
  polar: number;
}

/** Distance from a point to the surface of the animal, negative inside. */
export type Clearance = (x: number, y: number, z: number) => number;
/** Height of the ground or water at a place. */
export type Floor = (x: number, z: number) => number;

export const FIELD_OF_VIEW = 35;
export const FOCUS_SECONDS = 0.8;
const MIN_HEIGHT = 0.25;
const MIN_CLEARANCE = 0.45;
const MIN_DISTANCE = 0.8;
const MAX_DISTANCE = 22;
const MIN_POLAR = 0.25;

export function viewPosition({ target, distance, azimuth, polar }: View): Vector3 {
  return new Vector3(
    Math.sin(polar) * Math.sin(azimuth),
    Math.cos(polar),
    Math.sin(polar) * Math.cos(azimuth),
  ).multiplyScalar(distance).add(target);
}

/** Distance at which a sphere fits into the narrower side of the free screen area. */
export function fitDistance(radius: number, aspect: number): number {
  const half = (FIELD_OF_VIEW * Math.PI) / 360;
  const narrow = Math.min(half, Math.atan(Math.tan(half) * aspect));
  return radius / Math.sin(narrow);
}

/** Fingers cannot move the camera away any further; showing a whole tall animal on a narrow screen may take more. */
function limit(view: View): View {
  return { ...view, distance: Math.max(MIN_DISTANCE, view.distance) };
}

/** Camera that orbits a target and glides between views. */
export class CameraRig {
  private from: View;
  private to: View;
  private progress = 1;
  private clearance: Clearance = () => Infinity;
  private floor: Floor = () => 0;
  private free = false;

  constructor(view: View) {
    this.from = this.to = limit(view);
  }

  /** Current view, moved away from ground and animal where necessary. */
  get view(): View {
    if (this.progress >= 1) return this.constrain(this.to);
    const t = smooth(this.progress);
    const mix = (a: number, b: number) => a + (b - a) * t;
    return this.constrain({
      target: this.from.target.clone().lerp(this.to.target, t),
      distance: mix(this.from.distance, this.to.distance),
      azimuth: mix(this.from.azimuth, this.to.azimuth),
      polar: mix(this.from.polar, this.to.polar),
    });
  }

  setClearance(clearance: Clearance): void {
    this.clearance = clearance;
  }

  setFloor(floor: Floor): void {
    this.floor = floor;
  }

  /** Without limits by ground and animal, for the 2D mode, in which coming closer only enlarges the picture. */
  setFree(free: boolean): void {
    this.free = free;
  }

  glideTo(view: View): void {
    const from = this.view;
    const to = limit(view);
    // Take the short way around.
    const turn = Math.PI * 2;
    const azimuth = from.azimuth - Math.round((from.azimuth - to.azimuth) / turn) * turn;
    this.from = { ...from, azimuth };
    this.to = to;
    this.progress = 0;
  }

  jumpTo(view: View): void {
    this.from = this.to = limit(view);
    this.progress = 1;
  }

  /** View at which the camera will come to rest. */
  get goal(): View {
    return this.to;
  }

  get gliding(): boolean {
    return this.progress < 1;
  }

  update(dt: number): void {
    this.progress = Math.min(1, this.progress + dt / FOCUS_SECONDS);
  }

  orbit(azimuth: number, polar: number): void {
    // Keep the chosen distance: the body may only push the camera out temporarily.
    const { distance } = this.progress >= 1 ? this.to : this.view;
    const view = this.view;
    this.jumpTo({ ...view, distance, azimuth: view.azimuth + azimuth, polar: view.polar + polar });
  }

  zoom(factor: number): void {
    const view = this.view;
    this.jumpTo({ ...view, distance: Math.min(Math.max(MAX_DISTANCE, view.distance), view.distance * factor) });
  }

  /** The screen has got another format: moves closer or away without disturbing a glide. */
  refit(before: number, after: number): void {
    const factor = fitDistance(1, after) / fitDistance(1, before);
    const scale = (view: View) => ({ ...view, distance: view.distance * factor });
    [this.from, this.to] = [scale(this.from), scale(this.to)];
  }

  /** Keeps the camera above the ground and outside of the animal. */
  private constrain(view: View): View {
    if (this.free) return view;
    let { distance } = view;
    const polarFor = (d: number) => {
      // Uneven ground may be higher at the place to which the camera gives way.
      let polar = view.polar;
      for (let i = 0; i < 4; i++) {
        const at = viewPosition({ ...view, distance: d, polar });
        const floor = this.floor(at.x, at.z) + MIN_HEIGHT;
        if (at.y >= floor) break;
        polar = Math.min(polar, Math.acos(Math.max(-1, Math.min(1, (floor - view.target.y) / d))));
      }
      return Math.max(MIN_POLAR, polar);
    };
    let polar = polarFor(distance);
    for (let i = 0; i < 120 && distance < MAX_DISTANCE; i++) {
      const p = viewPosition({ ...view, distance, polar });
      if (this.clearance(p.x, p.y, p.z) >= MIN_CLEARANCE) break;
      distance += 0.1;
      polar = polarFor(distance);
    }
    return { target: view.target, azimuth: view.azimuth, distance, polar };
  }
}
