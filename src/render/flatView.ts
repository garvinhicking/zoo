import type { Selection } from '../catalog';
import { FIELD_OF_VIEW, type View } from '../view/camera';
import type { MeshSuccess } from '../worker/meshJob';
import { drawProfile, type Profile } from './profile';

const SKY = '#d4e8f1';
const FAR_HILL = '#bcd3a0';
const GRASS = '#a9c176';
const BLADE = '#86a559';
const SHADOW = '#8ca65d';
/** Limits the effort on large screens. */
const MAX_PIXELS = 1_300_000;

/** Two-dimensional picture that replaces the 3D view during a pause. */
export class FlatView {
  private picture: { data: MeshSuccess; scale: number; profile: Profile; layer: HTMLCanvasElement } | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  /** Uses the scale of the given side view, so that nothing jumps when the pictures change. */
  draw(data: MeshSuccess, selection: Selection, view: View, width: number, height: number, inset: number): void {
    const context = this.canvas.getContext('2d');
    if (!context) return;
    const free = height - inset;
    const metre = free / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * view.distance);
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * density);
    this.canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    const across = (z: number) => width / 2 + (view.target.z - z) * metre;
    const down = (y: number) => free / 2 + (view.target.y - y) * metre;
    const ground = down(0);

    context.fillStyle = SKY;
    context.fillRect(0, 0, width, height);
    context.fillStyle = FAR_HILL;
    context.beginPath();
    context.ellipse(width * 0.22, ground - metre * 0.3, width * 0.55, metre * 1.1, 0, 0, Math.PI * 2);
    context.ellipse(width * 0.95, ground - metre * 0.3, width * 0.5, metre * 0.75, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = GRASS;
    context.fillRect(0, ground - metre * 0.35, width, height);
    context.fillStyle = SHADOW;
    context.beginPath();
    context.ellipse(across(0.1), ground + metre * 0.04, metre * 2.3, metre * 0.2, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = BLADE;
    for (let i = 0; i < 16; i++) {
      const x = ((i * 0.618034) % 1) * width;
      const y = ground + metre * (i % 3 === 0 ? -0.18 : 0.35 + ((i * 7) % 10) / 9);
      const size = metre * (0.1 + (i % 4) * 0.02);
      context.beginPath();
      context.moveTo(x - size * 0.45, y);
      context.lineTo(x - size * 0.2, y - size * 1.5);
      context.lineTo(x, y - size * 0.4);
      context.lineTo(x + size * 0.25, y - size * 1.9);
      context.lineTo(x + size * 0.5, y);
      context.fill();
    }

    // Up to twice the needed resolution gives smooth edges after scaling down.
    const scale = Math.min(metre * density * 2, Math.sqrt(MAX_PIXELS / (5.4 * 3.5)));
    const { profile, layer } = this.render(data, selection, scale);
    context.imageSmoothingQuality = 'high';
    context.drawImage(layer, across(profile.front), down(profile.top), (profile.width * metre) / scale, (profile.height * metre) / scale);
  }

  /** Frees the memory of both pictures. */
  release(): void {
    this.picture = null;
    this.canvas.width = this.canvas.height = 0;
  }

  /** Drawing takes a moment on tablets, so a similar picture is used again. */
  private render(data: MeshSuccess, selection: Selection, scale: number) {
    if (this.picture?.data === data && this.picture.scale === scale) return this.picture;
    const profile = drawProfile(data, selection, scale);
    const layer = document.createElement('canvas');
    layer.width = profile.width;
    layer.height = profile.height;
    layer.getContext('2d')!.putImageData(new ImageData(profile.pixels, profile.width, profile.height), 0, 0);
    this.picture = { data, scale, profile, layer };
    return this.picture;
  }
}
