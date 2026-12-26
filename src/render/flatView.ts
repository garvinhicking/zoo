import type { Motion } from '../animation/motion';
import type { Scenery } from '../scenery/scenery';
import { hullAt, waterline } from '../scenery/terrain';
import { FIELD_OF_VIEW, type View } from '../view/camera';
import type { MeshSuccess } from '../worker/meshJob';
import { FlatScenery, type FlatFrame } from './flatScenery';
import { drawProfile, isPosed, pausedView, type Profile, type Standpoint } from './profile';

/** Limits the effort on large screens. */
const MAX_PIXELS = 1_300_000;

export interface FlatScreen {
  width: number;
  height: number;
  /** Height at the bottom that is covered by controls. */
  inset: number;
}

/** A stretched pose may need more room than a standing animal. */
function fitted(view: View, { front, top, width: across, height: tall }: Profile, scale: number, metre: number, width: number, free: number): View {
  const [halfLength, halfHeight] = [across / scale / 2, tall / scale / 2];
  const largest = 0.46 * Math.min(width / halfLength, free / halfHeight);
  const distance = view.distance * Math.max(1, metre / largest);
  const shown = Math.min(metre, largest);
  const keep = (at: number, middle: number, half: number, room: number) => {
    const play = Math.max(0, (0.47 * room) / shown - half);
    return Math.min(middle + play, Math.max(middle - play, at));
  };
  const target = view.target.clone();
  target.z = keep(target.z, front - halfLength, halfLength, width);
  target.y = keep(target.y, top - halfHeight, halfHeight, free);
  return { ...view, distance, target };
}

/** Two-dimensional picture that replaces the 3D view during a pause. */
export class FlatView {
  private picture: { data: MeshSuccess; scale: number; at: Standpoint; profile: Profile; layer: HTMLCanvasElement } | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  /** Uses the scale of the given side view, so that nothing jumps when the pictures change. */
  draw(data: MeshSuccess, scenery: Scenery, still: View, { width, height, inset }: FlatScreen, { ground: travel, time }: { ground: number; time: number }, motion: Motion): void {
    const context = this.canvas.getContext('2d');
    if (!context) return;
    const surroundings = new FlatScenery(scenery);
    const at: Standpoint = { terrain: surroundings.terrain, travel, motion };
    let view = pausedView(data.skeleton, at, still);
    const wet = Math.abs(view.target.y - still.target.y) < 0.9;
    const free = height - inset;
    const metreAt = (distance: number) => free / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * distance);
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * density);
    this.canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);

    // Up to twice the needed resolution gives smooth edges after scaling down.
    const scale = Math.min(metreAt(view.distance) * density * 2, Math.sqrt(MAX_PIXELS / (5.4 * 3.5)));
    const { profile, layer } = this.render(data, scale, at);
    if (isPosed(motion)) view = fitted(view, profile, scale, metreAt(view.distance), width, free);
    const metre = metreAt(view.distance);

    const { shapes, swims } = data.skeleton;
    const level = waterline(shapes, swims);
    const frame: FlatFrame = { width, free, height, metre, distance: view.distance, center: [view.target.z, view.target.y], travel, time, level, hull: hullAt(shapes, level), wet };
    surroundings.drawBehind(context, frame);

    context.imageSmoothingQuality = 'high';
    context.drawImage(layer, width / 2 + (view.target.z - profile.front) * metre, free / 2 + (view.target.y - profile.top) * metre, (profile.width * metre) / scale, (profile.height * metre) / scale);
    surroundings.drawBefore(context, frame);
  }

  /** Frees the memory of both pictures. */
  release(): void {
    this.picture = null;
    this.canvas.width = this.canvas.height = 0;
  }

  /** Drawing takes a moment on tablets, so a similar picture is used again. */
  private render(data: MeshSuccess, scale: number, at: Standpoint) {
    const last = this.picture;
    if (last?.data === data && last.scale === scale && last.at.terrain === at.terrain && last.at.travel === at.travel && last.at.motion === at.motion) return last;
    const profile = drawProfile(data, scale, at);
    const layer = document.createElement('canvas');
    layer.width = profile.width;
    layer.height = profile.height;
    layer.getContext('2d')!.putImageData(new ImageData(profile.pixels, profile.width, profile.height), 0, 0);
    return (this.picture = { data, scale, at, profile, layer });
  }
}
