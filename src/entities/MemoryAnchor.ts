import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/** A safe respawn point that activates once per level run. */
export class MemoryAnchor extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  activated = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.memoryAnchor);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    scene.groups.anchors.add(this);
  }

  restore(): void {
    this.activated = true;
    this.setTint(0xffd166);
    this.setScale(1.12);
  }

  activate(): boolean {
    if (this.activated) return false;
    this.activated = true;
    this.setTint(0xffd166);
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 0.65, to: 1 },
      scale: { from: 0.9, to: 1.18 },
      duration: 260,
      yoyo: true,
      repeat: 1,
    });
    this.scene.tweens.add({
      targets: this,
      y: this.y - 5,
      scale: 1.12,
      duration: 180,
      yoyo: true,
      onComplete: () => this.setScale(1),
    });
    return true;
  }
}
