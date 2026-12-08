import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { audio, type AudioCategory } from '@/systems/AudioManager';
import { Button } from '@/ui/Button';
import { isReducedEffects, setReducedEffects } from '@/systems/Preferences';

export class SettingsScene extends Phaser.Scene {
  private values!: Record<'master' | AudioCategory, Phaser.GameObjects.Text>;
  private muteLabel!: Phaser.GameObjects.Text;
  private effectsLabel!: Phaser.GameObjects.Text;
  private returnTo?: string;

  constructor() {
    super(SCENES.SETTINGS);
  }

  create(data: { returnTo?: string } = {}): void {
    this.returnTo = data.returnTo;
    audio.apply(this);
    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x050b13, 0.9).setOrigin(0);
    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 640, 510, 0x0d1b29, 0.99)
      .setStrokeStyle(1, 0x7ef2d0, 0.7);
    this.add.rectangle(GAME.WIDTH / 2, 80, 640, 1, 0x7ef2d0, 0.45);
    const trim = this.add.graphics();
    trim.lineStyle(2, 0xffd166, 0.75);
    trim.lineBetween(168, 25, 218, 25);
    trim.lineBetween(742, 25, 792, 25);
    trim.lineBetween(168, 515, 218, 515);
    trim.lineBetween(742, 515, 792, 515);
    this.add.text(GAME.WIDTH / 2, 54, 'SYSTEM CONFIGURATION', {
      fontFamily: GAME.FONT, fontSize: '31px', fontStyle: 'bold', color: '#f5fbff',
    }).setOrigin(0.5);
    this.add.text(GAME.WIDTH / 2, 105, 'TUNE YOUR ARCHIVE EXPERIENCE', {
      fontFamily: GAME.MONO, fontSize: '10px', color: '#9fc8c5', letterSpacing: 2,
    }).setOrigin(0.5);

    this.values = {
      master: this.add.text(0, 0, '', this.valueStyle()).setOrigin(0.5),
      music: this.add.text(0, 0, '', this.valueStyle()).setOrigin(0.5),
      sfx: this.add.text(0, 0, '', this.valueStyle()).setOrigin(0.5),
    };
    const rows: Array<{ key: 'master' | AudioCategory; label: string; detail: string; y: number }> = [
      { key: 'master', label: 'Master volume', detail: 'Overall output level', y: 170 },
      { key: 'music', label: 'Music volume', detail: 'World ambience and score', y: 238 },
      { key: 'sfx', label: 'Sound effects', detail: 'Movement, pickups and feedback', y: 306 },
    ];
    for (const row of rows) {
      this.add.rectangle(GAME.WIDTH / 2, row.y, 520, 54, 0x14283a, 0.9)
        .setStrokeStyle(1, 0x456078, 0.5);
      this.add.text(265, row.y - 7, row.label, {
        fontFamily: GAME.FONT, fontSize: '16px', fontStyle: 'bold', color: '#f2f7ff',
      }).setOrigin(0, 0.5);
      this.add.text(265, row.y + 13, row.detail, {
        fontFamily: GAME.MONO, fontSize: '9px', color: '#9fb4cc',
      }).setOrigin(0, 0.5);
      this.values[row.key].setPosition(585, row.y);
      new Button(this, 650, row.y, '−', { width: 38, height: 36, onClick: () => this.adjust(row.key, -0.1) });
      new Button(this, 700, row.y, '+', { width: 38, height: 36, onClick: () => this.adjust(row.key, 0.1) });
    }

    this.muteLabel = this.add.text(GAME.WIDTH / 2, 365, '', {
      fontFamily: GAME.MONO, fontSize: '11px', color: '#ffd166',
    }).setOrigin(0.5);
    this.effectsLabel = this.add.text(GAME.WIDTH / 2, 389, '', {
      fontFamily: GAME.MONO, fontSize: '11px', color: '#7ef2d0',
    }).setOrigin(0.5);
    new Button(this, 360, 438, 'REDUCED EFFECTS', {
      width: 190, height: 42, onClick: () => { setReducedEffects(!isReducedEffects()); this.refresh(); },
    });
    new Button(this, 580, 438, 'TOGGLE MUTE', {
      width: 170, height: 42, onClick: () => { audio.setMuted(!audio.settings.muted, this); this.refresh(); },
    });
    new Button(this, GAME.WIDTH / 2, 496, 'SAVE & RETURN', {
      width: 220, height: 42, primary: true, onClick: () => this.close(),
    });
    this.add.text(GAME.WIDTH / 2, 526, 'ESC  BACK TO GAME', {
      fontFamily: GAME.MONO, fontSize: '9px', color: '#8fa4b8',
    }).setOrigin(0.5);
    this.refresh();
    this.input.keyboard?.on('keydown-ESC', () => this.close());
  }

  private valueStyle(): Phaser.Types.GameObjects.Text.TextStyle {
    return { fontFamily: GAME.MONO, fontSize: '16px', color: '#b7f0c8' };
  }

  private adjust(category: 'master' | AudioCategory, amount: number): void {
    audio.setVolume(category, audio.settings[category] + amount, this);
    this.refresh();
  }

  private refresh(): void {
    const settings = audio.settings;
    for (const key of ['master', 'music', 'sfx'] as const) {
      this.values[key].setText(`${Math.round(settings[key] * 100)}%`);
    }
    this.muteLabel.setText(`Audio is ${settings.muted ? 'muted' : 'on'}`);
    this.effectsLabel.setText(`Reduced visual effects: ${isReducedEffects() ? 'ON' : 'OFF'}`);
  }

  private close(): void {
    if (this.returnTo) this.scene.resume(this.returnTo);
    this.scene.stop();
  }
}
