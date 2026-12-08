import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface FrayBulbOptions {
  inactiveMs?: number;
  warningMs?: number;
  activeMs?: number;
  phaseMs?: number;
}

/** A stationary rhythm hazard with separate inactive, warning, and active states. */
export class FrayBulb extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private readonly inactiveMs: number;
  private readonly warningMs: number;
  private readonly activeMs: number;
  private readonly phaseMs: number;
  private period: number;

  constructor(scene: GameScene, x: number, y: number, options: FrayBulbOptions = {}) {
    super(scene, x, y, TEX.frayBulb);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.hazards);

    this.inactiveMs = Math.max(300, options.inactiveMs ?? 900);
    this.warningMs = Math.max(200, options.warningMs ?? 500);
    this.activeMs = Math.max(300, options.activeMs ?? 900);
    this.phaseMs = Math.max(0, options.phaseMs ?? 0);
    this.period = this.inactiveMs + this.warningMs + this.activeMs;

    this.body.setSize(22, 24);
    this.body.setOffset(5, 7);
    scene.groups.hazards.add(this);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    const cycle = (time + this.phaseMs) % this.period;
    const warning = cycle >= this.inactiveMs && cycle < this.inactiveMs + this.warningMs;
    const active = cycle >= this.inactiveMs + this.warningMs;

    this.body.enable = active;
    this.setAlpha(active ? 1 : warning ? 0.72 : 0.38);

    if (warning) {
      const pulse = 1 + Math.sin(time / 45) * 0.06;
      this.setScale(pulse);
      this.setTint(0xffc857);
    } else if (active) {
      this.setScale(1.05);
      this.setTint(0xef476f);
    } else {
      this.setScale(1);
      this.clearTint();
    }
  }
}
