import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export interface NeedlewingOptions {
  range?: number;
  speed?: number;
  phase?: number;
}

/** A telegraphed flying patrol that traces a fixed vertical route. */
export class Needlewing extends Enemy {
  private readonly homeY: number;
  private readonly range: number;
  private readonly verticalRate: number;
  private readonly phase: number;
  private elapsed = 0;
  private telegraphUntil = 0;
  private nextTelegraphAt = 1500;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    options: NeedlewingOptions = {},
  ) {
    super(scene, x, y, TEX.needlewing, 0);
    this.homeY = y;
    this.range = Math.max(24, options.range ?? 72);
    this.verticalRate = Math.max(0.001, options.speed ?? 1.8);
    this.phase = options.phase ?? 0;
    this.points = 150;
    this.body.setAllowGravity(false);
    this.body.setImmovable(false);
    this.body.setSize(24, 24);
    this.body.setOffset(4, 4);
    scene.groups.enemies.add(this);
  }

  protected override tick(time: number, delta: number): void {
    if (this.telegraphUntil > 0 && time < this.telegraphUntil) {
      this.body.setVelocity(0, 0);
      return;
    }
    if (this.telegraphUntil > 0) {
      this.telegraphUntil = 0;
      this.clearTint();
      this.setScale(1);
    }
    if (time >= this.nextTelegraphAt) {
      this.telegraphUntil = time + 280;
      this.nextTelegraphAt = time + 2200;
      this.setTint(0xffd166);
      this.setScale(1.16);
      this.body.setVelocity(0, 0);
      return;
    }
    this.elapsed += delta / 1000;
    const angle = this.elapsed * this.verticalRate + this.phase;
    const nextY = this.homeY + Math.sin(angle) * this.range;
    this.y = nextY;

    const velocity = Math.cos(angle) * this.range * this.verticalRate;
    this.body.setVelocityX(0);
    this.body.setVelocityY(velocity);
    this.setFlipY(velocity < 0);
  }
}
