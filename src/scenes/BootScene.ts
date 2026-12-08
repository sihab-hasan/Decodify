import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { registerAnimations } from '@/core/animations';
import { createBackground } from '@/core/background';
import { createGameTextures } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { save } from '@/systems/SaveManager';
import { audio } from '@/systems/AudioManager';
import { Button } from '@/ui/Button';

/**
 * Boot: build the generated art and restore tuning, then move on.
 * Nothing is drawn here — this scene exists so the rest of the game can assume
 * textures already exist. Animations are registered at the end of preload, so
 * custom spritesheets have loaded by then.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create(): void {
    loadTuningOverrides();
    audio.apply(this);
    createGameTextures(this);
    this.scene.start(SCENES.PRELOAD);
  }
}

/**
 * Preload: load optional custom artwork before registering the player animations.
 * The shipped build uses procedural textures, so this scene can complete instantly.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  preload(): void {
    // Optional custom sprite sheets can be loaded here; see docs/CHARACTERS.md.
    // this.load.spritesheet('demo-hero', 'assets/demo-hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    // this.load.image('demo-npc', 'assets/demo-npc.png');
    // this.load.spritesheet('demo-enemy', 'assets/demo-enemy.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    //
    // Custom KIP artwork: an 11-frame strip, 32×32 per frame (352×32 total).
    // this.load.spritesheet('my-hero', 'assets/hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    //
    // NPC or single sprite: a 32×32 PNG with a transparent background.
    // this.load.image('npc-smith', 'assets/npc-smith.png');
    //
    // Then point `PLAYER_SPEC.texture` (src/content/player.ts) or the level
    // object's `"texture"` at the new key.
  }

  create(): void {
    // Animations are registered *after* preload, so a custom hero sheet is
    // guaranteed to exist when the animation frames are resolved.
    registerAnimations(this, PLAYER_SPEC);
    this.scene.start(SCENES.TITLE);
  }
}

export class TitleScene extends Phaser.Scene {
  private resetArmed = false;
  private footer!: Phaser.GameObjects.Text;
  private muteButton?: Button;
  private creditsPanel?: Phaser.GameObjects.Container;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    const theme = resolveTheme('meadow');
    createBackground(this, theme, GAME.WIDTH);

    const centerX = GAME.WIDTH / 2;

    this.add
      .rectangle(centerX, 72, 306, 56, 0x0b1220, 0.82)
      .setStrokeStyle(2, 0x7ef2d0, 0.72);

    const sigil = this.add.graphics();
    sigil.lineStyle(3, 0x7ef2d0, 0.9);
    sigil.strokeCircle(centerX - 145, 72, 17);
    sigil.strokeRect(centerX - 151, 66, 12, 12);
    sigil.lineStyle(2, 0xffd166, 0.9);
    sigil.strokeCircle(centerX + 145, 72, 17);
    sigil.lineBetween(centerX - 128, 72, centerX - 112, 72);
    sigil.lineBetween(centerX + 112, 72, centerX + 128, 72);

    this.add
      .text(centerX, 142, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '72px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#102535',
        strokeThickness: 12,
      })
      .setOrigin(0.5)
      .setShadow(0, 6, '#00000055', 12);

    this.add
      .text(centerX, 208, 'RESTORE THE LIVING ARCHIVE', {
        fontFamily: GAME.FONT,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#b7f0c8',
      })
      .setOrigin(0.5);

    this.add.ellipse(centerX, 350, 86, 14, 0x102535, 0.38);

    const hero = this.add.sprite(centerX, 300, PLAYER_SPEC.texture, 0).setScale(3);
    hero.play('player-run');
    this.tweens.add({
      targets: hero,
      y: 284,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(centerX, 392, 'ENTER THE ARCHIVE', {
        fontFamily: GAME.FONT,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffd166',
      })
      .setOrigin(0.5)
      .setShadow(0, 3, '#00000066', 6);

    new Button(this, centerX, 452, 'Play', {
      primary: true,
      width: 170,
      height: 42,
      onClick: () => this.play(),
    });
    new Button(this, 110, 54, 'Credits', {
      width: 150,
      height: 38,
      onClick: () => this.toggleCredits(),
    });
    new Button(this, GAME.WIDTH - 110, 54, 'Settings', {
      width: 150,
      height: 38,
      onClick: () => {
        this.scene.pause();
        this.scene.launch(SCENES.SETTINGS, { returnTo: SCENES.TITLE });
      },
    });

    this.muteButton = new Button(this, GAME.WIDTH - 110, 102, audio.settings.muted ? 'Sound: Off' : 'Sound: On', {
      width: 150,
      height: 34,
      onClick: () => {
        audio.setMuted(!audio.settings.muted, this);
        this.muteButton?.setLabel(audio.settings.muted ? 'Sound: Off' : 'Sound: On');
      },
    });

    this.add
      .text(
        centerX,
        490,
        'A / D  move   ·   SPACE  jump   ·   SHIFT / X  dash   ·   ESC  pause',
        {
          fontFamily: GAME.MONO,
          fontSize: '13px',
          color: '#dbe7ff',
        },
      )
      .setOrigin(0.5);

    this.footer = this.add
      .text(centerX, GAME.HEIGHT - 12, 'ARCHIVE BUILD 1.0   ·   R resets saved progress', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#c9d6e8',
      })
      .setOrigin(0.5);

    this.input.once('pointerdown', () => audio.startMusic(this, 'meadow'));
    this.input.keyboard?.once('keydown', () => audio.startMusic(this, 'meadow'));
    this.input.keyboard?.on('keydown-ENTER', () => this.play());
    this.input.keyboard?.on('keydown-SPACE', () => this.play());
    this.input.keyboard?.on('keydown-R', () => this.resetProgress());
  }


  private toggleCredits(): void {
    if (this.creditsPanel) {
      this.creditsPanel.destroy(true);
      this.creditsPanel = undefined;
      return;
    }

    const panel = this.add.container(GAME.WIDTH / 2, GAME.HEIGHT / 2).setDepth(DEPTH.overlay);
    const background = this.add.rectangle(0, 0, 520, 300, 0x101a28, 0.98).setStrokeStyle(2, 0x7ef2d0, 0.8);
    const heading = this.add.text(0, -105, 'ARCHIVE CREDITS', {
      fontFamily: GAME.FONT, fontSize: '28px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5);
    const copy = this.add.text(0, -24,
      'DECODIFY — RESTORE THE LIVING ARCHIVE\n\nOriginal characters, level layouts and procedural art.\nProcedural synth audio generated at runtime.\nBuilt with Phaser 3.90, TypeScript and Vite.', {
        fontFamily: GAME.MONO, fontSize: '13px', color: '#dbe7ff', align: 'center', lineSpacing: 8,
      }).setOrigin(0.5);
    panel.add([background, heading, copy]);
    this.creditsPanel = panel;
    const closeButton = new Button(this, 0, 108, 'Close credits', {
      width: 160, height: 36, onClick: () => {
        this.creditsPanel?.destroy(true);
        this.creditsPanel = undefined;
      },
    });
    closeButton.setDepth(DEPTH.overlay + 1);
    panel.add(closeButton);
  }

  private play(): void {
    this.scene.start(SCENES.LEVEL_SELECT);
  }

  private resetProgress(): void {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.footer.setText('Press R again to erase saved progress').setColor('#ffb4b4');
      this.time.delayedCall(2500, () => {
        this.resetArmed = false;
        this.footer.setText('ARCHIVE BUILD 1.0   ·   R resets saved progress').setColor('#c9d6e8');
      });
      return;
    }

    save.reset();
    this.resetArmed = false;
    this.footer.setText('Progress erased.').setColor('#b7f0c8');
  }
}
