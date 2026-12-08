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
    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x05080d, 0.86).setOrigin(0);
    this.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 520, 500, 0x101a28, 0.98)
      .setStrokeStyle(2, 0x7ef2d0, 0.7);
    this.add
      .text(GAME.WIDTH / 2, 64, 'SETTINGS', {
        fontFamily: GAME.FONT,
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add.text(GAME.WIDTH / 2, 108, 'MOVE  A/D OR ARROWS    JUMP  SPACE    DASH  SHIFT/X    PAUSE  ESC/P', {
      fontFamily: GAME.MONO, fontSize: '10px', color: '#9fb4cc', align: 'center',
    }).setOrigin(0.5);

    this.values = {
      master: this.add.text(0, 0, '', this.valueStyle()).setOrigin(0.5),
      music: this.add.text(0, 0, '', this.valueStyle()).setOrigin(0.5),
      sfx: this.add.text(0, 0, '', this.valueStyle()).setOrigin(0.5),
    };
    const rows: Array<{ key: 'master' | AudioCategory; label: string; y: number }> = [
      { key: 'master', label: 'Master volume', y: 148 },
      { key: 'music', label: 'Music volume', y: 206 },
      { key: 'sfx', label: 'Sound effects', y: 264 },
    ];

    for (const row of rows) {
      this.add
        .text(300, row.y, row.label, {
          fontFamily: GAME.FONT,
          fontSize: '18px',
          color: '#dbe7ff',
        })
        .setOrigin(0, 0.5);
      this.values[row.key].setPosition(595, row.y);
      new Button(this, 660, row.y, '−', {
        width: 42,
        height: 38,
        onClick: () => this.adjust(row.key, -0.1),
      });
      new Button(this, 714, row.y, '+', {
        width: 42,
        height: 38,
        onClick: () => this.adjust(row.key, 0.1),
      });
    }

    this.muteLabel = this.add
      .text(GAME.WIDTH / 2, 318, '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#ffd166',
      })
      .setOrigin(0.5);
    this.effectsLabel = this.add
      .text(GAME.WIDTH / 2, 350, '', { fontFamily: GAME.FONT, fontSize: '14px', color: '#b7f0c8' })
      .setOrigin(0.5);
    new Button(this, GAME.WIDTH / 2, 384, 'Toggle reduced effects', {
      width: 220,
      height: 36,
      onClick: () => {
        setReducedEffects(!isReducedEffects());
        this.refresh();
      },
    });
    new Button(this, GAME.WIDTH / 2, 430, 'Toggle mute', {
      width: 180,
      height: 40,
      onClick: () => {
        audio.setMuted(!audio.settings.muted, this);
        this.refresh();
      },
    });
    new Button(this, GAME.WIDTH / 2, 480, 'Back', {
      width: 180,
      height: 40,
      primary: true,
      onClick: () => this.close(),
    });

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
