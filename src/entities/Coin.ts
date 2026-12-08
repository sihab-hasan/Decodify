import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A collectible coin. Bobs gently, pops when collected.
 *
 * Coins live in `scene.groups.coins`, which the game scene overlaps against
 * the player. Add new collectibles the same way.
 */
export class Coin extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  collected = false;
  readonly pickupId: string;

  constructor(scene: GameScene, x: number, y: number, pickupId = `coin:${Math.round(x)}:${Math.round(y)}`) {
    super(scene, x, y, TEX.coin);
    this.pickupId = pickupId;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(18, 18);
    this.body.setOffset(3, 3);

    scene.groups.coins.add(this);

    // Deterministic per-coordinate timing keeps repeated restarts visually stable.
    const stagger = (Math.abs(Math.round(x) * 7 + Math.round(y) * 11) % 400);
    scene.tweens.add({
      targets: this,
      y: y - 4,
      duration: 700,
      delay: stagger,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      y: this.y - 18,
      alpha: 0,
      scale: 1.7,
      duration: 220,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
