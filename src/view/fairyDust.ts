import { DustParticles, type DustScope, type DustSource } from './dustParticles';

/** Warm gold, white and a hint of pink. */
const COLORS = ['255, 206, 92', '255, 250, 225', '255, 176, 214'];
const SPRITE = 64;

/** Flat layer above the 3D view that covers a part while it is rebuilt. */
export class FairyDust {
  private readonly dust: DustParticles;
  private readonly context: CanvasRenderingContext2D | null;
  private readonly glows = COLORS.map((color) => sprite((c) => drawGlow(c, color)));
  private readonly sparks = COLORS.map((color) => sprite((c) => drawSpark(c, color)));

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.context = canvas.getContext('2d');
    this.dust = new DustParticles(Math.random, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  get covering(): boolean {
    return this.dust.covering;
  }

  get particles(): number {
    return this.dust.list.length;
  }

  cover(scope: DustScope): void {
    this.dust.cover(scope);
  }

  reveal(): void {
    this.dust.reveal();
  }

  clear(): void {
    this.dust.reveal();
    this.dust.list.length = 0;
    this.canvas.hidden = true;
  }

  frame(dt: number, width: number, height: number, source: () => DustSource | null): void {
    const { canvas, context, dust } = this;
    if (!context) return;
    dust.update(dt, source);
    const idle = dust.list.length === 0;
    if (idle && canvas.hidden) return;
    canvas.hidden = idle;
    // Full display resolution would cost a lot and soft dust does not need it.
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);
    for (const p of dust.list) {
      const t = p.age / p.life;
      const fade = Math.min(1, t * 6) * (1 - t * t);
      if (p.kind === 'glow') {
        context.setTransform(1, 0, 0, 1, p.x, p.y);
        context.globalAlpha = 0.5 * fade;
        context.drawImage(this.glows[p.hue], -p.size, -p.size, p.size * 2, p.size * 2);
      } else {
        const twinkle = 0.65 + 0.35 * Math.sin(p.age * 22 + p.spin * 4);
        const size = p.size * twinkle;
        const c = Math.cos(p.spin + p.age);
        const s = Math.sin(p.spin + p.age);
        context.setTransform(c, s, -s, c, p.x, p.y);
        context.globalAlpha = fade;
        context.drawImage(this.sparks[p.hue], -size, -size, size * 2, size * 2);
      }
    }
  }
}

function sprite(draw: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SPRITE;
  const context = canvas.getContext('2d');
  if (context) draw(context);
  return canvas;
}

function drawGlow(context: CanvasRenderingContext2D, color: string): void {
  const half = SPRITE / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, `rgba(${color}, 0.95)`);
  gradient.addColorStop(0.45, `rgba(${color}, 0.55)`);
  gradient.addColorStop(1, `rgba(${color}, 0)`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, SPRITE, SPRITE);
}

function drawSpark(context: CanvasRenderingContext2D, color: string): void {
  const half = SPRITE / 2;
  context.translate(half, half);
  // A darker outline keeps light sparks visible in front of the bright sky.
  context.fillStyle = `rgb(${color})`;
  context.strokeStyle = 'rgba(176, 108, 20, 0.75)';
  context.lineWidth = 2.5;
  context.beginPath();
  for (let i = 0; i < 8; i++) {
    const radius = i % 2 ? half * 0.3 : half * 0.92;
    const angle = (i * Math.PI) / 4;
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  context.closePath();
  context.stroke();
  context.fill();
}
