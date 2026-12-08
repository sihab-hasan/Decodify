import Phaser from 'phaser';
import { GAME } from '@/config/game';
import { audio } from '@/systems/AudioManager';

export interface ButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  onClick: () => void;
}

/** Reusable archive-style button with clear hover, focus and press feedback. */
export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private accent: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private normal: number;
  private hover: number;
  private pressed = false;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: ButtonOptions) {
    super(scene, x, y);
    const width = options.width ?? 240;
    const height = options.height ?? 48;
    this.normal = options.primary ? 0x176b59 : 0x172638;
    this.hover = options.primary ? 0x218b70 : 0x263d54;

    const shadow = scene.add.rectangle(0, 4, width, height, 0x050a12, 0.58).setOrigin(0.5);
    this.bg = scene.add.rectangle(0, 0, width, height, this.normal, 1).setOrigin(0.5);
    this.bg.setStrokeStyle(1, options.primary ? 0x7ef2d0 : 0x58718b, 0.9);
    this.accent = scene.add.rectangle(-width / 2 + 3, 0, 4, height - 10, options.primary ? 0xffd166 : 0x7ef2d0, 0.95).setOrigin(0.5);
    this.labelText = scene.add.text(0, 0, label, {
      fontFamily: GAME.FONT,
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#f4f8ff',
      align: 'center',
    }).setOrigin(0.5);
    this.add([shadow, this.bg, this.accent, this.labelText]);
    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerover', () => {
      this.bg.setFillStyle(this.hover);
      this.labelText.setColor('#ffffff');
      this.scene.tweens.add({ targets: this, scaleX: 1.025, scaleY: 1.025, duration: 90 });
    });
    this.on('pointerout', () => {
      this.bg.setFillStyle(this.normal);
      this.scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 90 });
      this.pressed = false;
    });
    this.on('pointerdown', () => {
      if (this.pressed) return;
      this.pressed = true;
      audio.playCue(scene, 'ui');
      this.bg.setFillStyle(this.normal);
      this.scene.tweens.add({ targets: this, scaleX: 0.985, scaleY: 0.985, duration: 55, yoyo: true });
      options.onClick();
    });
    // Reset after every completed click/tap, even when the pointer remains
    // over the button. pointerupoutside covers drags released elsewhere.
    this.on('pointerup', () => { this.pressed = false; });
    this.on('pointerupoutside', () => { this.pressed = false; });
    scene.add.existing(this);
  }

  setLabel(label: string): void { this.labelText.setText(label); }

  setSelected(selected: boolean): void {
    this.bg.setFillStyle(selected ? this.hover : this.normal);
    this.bg.setStrokeStyle(selected ? 2 : 1, selected ? 0xffd166 : 0x58718b, selected ? 1 : 0.9);
    this.accent.setFillStyle(selected ? 0xffd166 : 0x7ef2d0);
  }
}
