import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export type ShieldMiteState = 'guarded' | 'staggered';

export class ShieldMite extends Enemy {
  private dir = -1;
  private state: ShieldMiteState = 'guarded';
  private staggerUntil = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.shieldMite, 0);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    this.points = 200;
    this.speed = 48;
    this.canDefeatFromStomp = false;
    this.canDefeatFromDash = false;
    scene.groups.enemies.add(this);
  }

  get isGuarded(): boolean {
    return this.state === 'guarded';
  }

  get isStaggered(): boolean {
    return this.state === 'staggered';
  }

  stagger(time: number, durationMs = 1100): void {
    if (!this.alive) return;
    this.state = 'staggered';
    this.staggerUntil = time + durationMs;
    this.setTint(0xffd166);
    this.body.setVelocityX(0);
  }

  protected override tick(time: number, _delta: number): void {
    if (this.state === 'staggered') {
      if (time >= this.staggerUntil) {
        this.state = 'guarded';
        this.clearTint();
      } else {
        this.setVelocityX(0);
        return;
      }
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

  hitFromFront(playerX: number): boolean {
    if (!this.alive) return false;
    const playerIsBehind = playerX < this.x;
    const shieldFacesLeft = this.dir < 0;
    return playerIsBehind === shieldFacesLeft;
  }
}
