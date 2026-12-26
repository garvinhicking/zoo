export interface Particle {
  /** Glow veils the part, sparks fly around it. */
  kind: 'glow' | 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  hue: number;
  spin: number;
}

/** Screen position on the part and the size of one metre there, in pixels. */
export interface DustSource {
  x: number;
  y: number;
  metre: number;
}

/** What is covered: one part, the whole animal or two animals that melt into one. */
export type DustScope = 'part' | 'animal' | 'couple';
const LIMIT = { part: 150, animal: 240, couple: 400 };
const PER_SECOND = { part: 230, animal: 340, couple: 620 };
const BURST = 34;

/** Moves the particles; drawing happens elsewhere. */
export class DustParticles {
  readonly list: Particle[] = [];
  covering = false;
  private scope: DustScope = 'part';
  private due = 0;
  private burst = false;

  constructor(
    private readonly random: () => number,
    private readonly calm: boolean,
  ) {}

  cover(scope: DustScope): void {
    this.covering = true;
    this.scope = scope;
    // A first handful appears at once, so that even quick changes sparkle.
    this.due = Math.max(this.due, 26);
  }

  reveal(): void {
    if (!this.covering) return;
    this.covering = false;
    this.due = 0;
    this.burst = !this.calm;
  }

  update(dt: number, source: () => DustSource | null): void {
    const { scope } = this;
    if (this.covering) this.due += PER_SECOND[scope] * dt;
    let count = Math.floor(this.due);
    this.due -= count;
    if (this.burst) count += BURST;
    for (let i = 0; i < count && this.list.length < LIMIT[scope]; i++) {
      const at = source();
      if (at) this.list.push(this.create(at, this.burst));
    }
    this.burst = false;

    for (const p of this.list) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - 1.6 * dt;
      p.vy = p.vy * (1 - 1.6 * dt) + (p.kind === 'spark' ? 26 * dt : 0);
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      if (this.list[i].age >= this.list[i].life) this.list.splice(i, 1);
    }
  }

  private create({ x, y, metre }: DustSource, burst: boolean): Particle {
    const { random } = this;
    const spark = !this.calm && (burst || random() < 0.6);
    const speed = burst ? 60 + 170 * random() : 12 + 34 * random();
    const direction = random() * Math.PI * 2;
    return {
      kind: spark ? 'spark' : 'glow',
      x, y,
      vx: spark ? Math.cos(direction) * speed : 0,
      vy: spark ? Math.sin(direction) * speed - 24 : 0,
      size: spark ? 9 + 21 * random() : Math.min(150, Math.max(26, metre * (0.3 + 0.2 * random()))),
      age: 0,
      life: spark ? 0.5 + 0.7 * random() : 0.45 + 0.4 * random(),
      hue: Math.floor(random() * 3),
      spin: random() * Math.PI,
    };
  }
}
