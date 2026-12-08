import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/** Optional collectible memory shard. One shard is counted once per level run. */
export class MemoryFragment extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;
  collected = false;
  readonly pickupId: string;

  constructor(scene: GameScene, x: number, y: number, pickupId = `memory.fragment:${Math.round(x)}:${Math.round(y)}`) {
    super(scene, x, y, TEX.memoryFragment);
    this.pickupId = pickupId;
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items + 1);
    this.body.setSize(18, 22);
    this.body.setOffset(7, 5);
    scene.groups.fragments.add(this);
    scene.tweens.add({
      targets: this,
      y: y - 6,
      angle: { from: -8, to: 8 },
      duration: 1050,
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
      y: this.y - 22,
      alpha: 0,
      scale: 1.8,
      angle: 90,
      duration: 280,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
