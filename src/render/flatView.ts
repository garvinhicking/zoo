import type { Scenery } from '../scenery/scenery';
import { hullAt, waterline } from '../scenery/terrain';
import { FIELD_OF_VIEW, type View } from '../view/camera';
import type { MeshSuccess } from '../worker/meshJob';
import { FlatScenery, type FlatFrame } from './flatScenery';
import { drawProfile, type Profile } from './profile';

/** Limits the effort on large screens. */
const MAX_PIXELS = 1_300_000;

export interface FlatScreen {
  width: number;
  height: number;
  /** Height at the bottom that is covered by controls. */
  inset: number;
}

/** Two-dimensional picture that replaces the 3D view during a pause. */
export class FlatView {
  private picture: { data: MeshSuccess; scale: number; terrain: FlatScenery['terrain']; travel: number; profile: Profile; layer: HTMLCanvasElement } | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  /** Uses the scale of the given side view, so that nothing jumps when the pictures change. */
  draw(data: MeshSuccess, scenery: Scenery, view: View, { width, height, inset }: FlatScreen, { ground: travel, time }: { ground: number; time: number }): void {
    const context = this.canvas.getContext('2d');
    if (!context) return;
    const free = height - inset;
    const metre = free / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * view.distance);
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * density);
    this.canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);

    const { shapes, swims } = data.skeleton;
    const level = waterline(shapes, swims);
    const frame: FlatFrame = { width, free, height, metre, distance: view.distance, center: [view.target.z, view.target.y], travel, time, level, hull: hullAt(shapes, level) };
    const surroundings = new FlatScenery(scenery);
    surroundings.drawBehind(context, frame);

    // Up to twice the needed resolution gives smooth edges after scaling down.
    const scale = Math.min(metre * density * 2, Math.sqrt(MAX_PIXELS / (5.4 * 3.5)));
    const { profile, layer } = this.render(data, scale, surroundings.terrain, travel);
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
  private render(data: MeshSuccess, scale: number, terrain: FlatScenery['terrain'], travel: number) {
    const last = this.picture;
    if (last?.data === data && last.scale === scale && last.terrain === terrain && last.travel === travel) return last;
    const profile = drawProfile(data, scale, { terrain, travel });
    const layer = document.createElement('canvas');
    layer.width = profile.width;
    layer.height = profile.height;
    layer.getContext('2d')!.putImageData(new ImageData(profile.pixels, profile.width, profile.height), 0, 0);
    return (this.picture = { data, scale, terrain, travel, profile, layer });
  }
}
