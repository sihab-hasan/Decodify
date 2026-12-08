import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

type WardenState = 'guarded' | 'charging' | 'vulnerable' | 'staggered';

const CHARGE_INTERVAL = 2600;
const CHARGE_DURATION = 520;
const VULNERABLE_DURATION = 1200;
const STAGGER_DURATION = 360;

/** A guarded patrol that exposes its core after each charge. */
export class ArchiveWarden extends Enemy {
  private dir = -1;
  private state: WardenState = 'guarded';
  private nextChargeAt = CHARGE_INTERVAL;
  private stateUntil = 0;
  private health = 3;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.warden);
    this.body.setSize(44, 48);
    this.body.setOffset(10, 10);
    this.points = 1000;
    this.speed = 42;
    this.canDefeatFromStomp = false;
    this.canDefeatFromDash = false;
    scene.groups.enemies.add(this);
  }

  get isVulnerable(): boolean {
    return this.state === 'vulnerable';
  }

  get remainingHealth(): number {
    return this.health;
  }

  /** Applies a hit only during the exposed window and returns remaining health. */
  takeHit(time: number): number {
    if (!this.alive || !this.isVulnerable) return this.health;
    this.health -= 1;
    this.state = 'staggered';
    this.stateUntil = time + STAGGER_DURATION;
    this.setTint(0xffd166);
    this.setScale(0.92);
    this.body.setVelocity(0, 0);
    return this.health;
  }

  protected override tick(time: number, _delta: number): void {
    if (this.state === 'staggered') {
      if (time >= this.stateUntil) {
        this.state = 'guarded';
        this.nextChargeAt = time + CHARGE_INTERVAL;
        this.clearTint();
        this.setScale(1);
      } else {
        this.setVelocityX(0);
      }
      return;
    }

    if (this.state === 'charging') {
      if (time >= this.stateUntil) {
        this.state = 'vulnerable';
        this.stateUntil = time + VULNERABLE_DURATION;
        this.setVelocityX(0);
        this.setTint(0x7ef2d0);
        this.setScale(1.08);
      } else {
        this.setVelocityX(this.dir * this.speed * 4);
      }
      return;
    }

    if (this.state === 'vulnerable') {
      if (time >= this.stateUntil) {
        this.state = 'guarded';
        this.nextChargeAt = time + CHARGE_INTERVAL;
        this.clearTint();
        this.setScale(1);
      }
      this.setVelocityX(0);
      return;
    }

    if (time >= this.nextChargeAt) {
      const player = (this.scene as GameScene).player;
      this.dir = player.x < this.x ? -1 : 1;
      this.state = 'charging';
      this.stateUntil = time + CHARGE_DURATION;
      this.setTint(0xffb84d);
      this.setScale(1.12);
      return;
    }

    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    const level = (this.scene as GameScene).level;
    if (level) {
      const aheadX = this.x + this.dir * (this.body.halfWidth + 4);
      const footY = this.body.bottom + 4;
      if (!level.isSolidAt(aheadX, footY)) this.dir *= -1;
    }

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir > 0);
  }
}
