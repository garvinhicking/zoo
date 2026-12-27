import { Vector3 } from 'three';
import { advanceMotion, motionState, type Motion, type MotionState } from '../animation/motion';
import type { Terrain } from '../scenery/terrain';
import type { PotatoActor } from './render';

/** Seconds in which a creature gets up from the pose in which it was put together. */
const RISING = 0.9;
/** Seconds within which the camera has caught up with most of a movement; a tumbling creature is followed more calmly. */
const FOLLOWING = 0.38;

const STILL = motionState('stand');

/**
 * What a finished creature does: its motion, whether it holds still, how it gets up and how a camera follows it. Belongs to the
 * creature and not to any mode: whoever shows one calls `advance` and `show` in every frame and hands `guestOf` to the stage.
 */
export class PotatoPerformer {
  motion: Motion = 'walk';
  /** Everything stops in the middle of its movement and can be looked at from all sides. */
  paused = false;
  /** Stands still whatever its motion is, as an animal does while somebody changes one of its parts. */
  resting = false;
  /** From 0, lying as it was built, to 1. */
  rising = 1;
  /** How far the camera has followed. */
  readonly follow = new Vector3();
  private own: MotionState | null = null;
  private seconds = 0;

  get state(): MotionState {
    return this.own ?? STILL;
  }

  get active(): boolean {
    return this.own !== null;
  }

  /** Begins to move. The ground stays where the creature has walked to before. */
  begin(calm = false): void {
    this.own ??= motionState('stand');
    this.own.calm = calm;
    this.paused = false;
    this.rising = 0;
    this.follow.set(0, 0, 0);
  }

  /** Lies down again as it was built. */
  end(): void {
    this.rising = 1;
    this.paused = false;
    this.follow.set(0, 0, 0);
  }

  forget(): void {
    this.end();
    this.own = null;
  }

  advance(dt: number, actor: PotatoActor | null): void {
    this.seconds = this.paused ? 0 : dt;
    if (!this.own || this.paused) return;
    const poser = actor?.poser;
    this.rising = Math.min(1, this.rising + dt / RISING);
    this.own = advanceMotion(this.own, dt, this.rising < 1 || this.resting ? 'stand' : this.motion, poser?.stride ?? 1, poser?.heft.tempo ?? 1);
  }

  /** Poses an actor on its ground. `lift` is the height at which it lay before it began to get up. */
  show(actor: PotatoActor, terrain: Terrain, lift: number): void {
    const { poser, group } = actor;
    poser.frozen = false;
    poser.rising = this.rising;
    poser.terrain = terrain;
    group.position.y = lift * (1 - this.rising);
    actor.update(this.state);
    const seconds = FOLLOWING + 0.9 * poser.figure.ball;
    if (this.seconds > 0) this.follow.lerp(poser.carry, 1 - Math.exp(-this.seconds / seconds));
  }
}
