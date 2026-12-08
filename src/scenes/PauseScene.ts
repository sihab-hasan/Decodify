import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { Button } from '@/ui/Button';
import { input } from '@/systems/InputManager';
import { audio } from '@/systems/AudioManager';
import type { GameScene } from '@/scenes/GameScene';
import { gameState } from '@/systems/GameState';

/** Pause overlay. Runs above the frozen game scene. */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? '1-1';
    input.clearTransient();
    audio.playCue(this, 'ui');

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x050b13, 0.84)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 1);

    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 500, 390, 0x0b1b29, 0.96)
      .setStrokeStyle(1, 0x7ef2d0, 0.72)
      .setDepth(DEPTH.overlay - 0.5);
    const frame = this.add.graphics().setDepth(DEPTH.overlay - 0.25);
    frame.lineStyle(2, 0xffd166, 0.8);
    frame.lineBetween(230, 92, 278, 92);
    frame.lineBetween(682, 92, 730, 92);
    frame.lineBetween(230, 448, 278, 448);
    frame.lineBetween(682, 448, 730, 448);
    this.add.text(GAME.WIDTH / 2, 75, 'DECODIFY  /  SYSTEM PAUSED', {
      fontFamily: GAME.MONO, fontSize: '10px', color: '#9fc8c5', letterSpacing: 2,
    }).setOrigin(0.5).setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 112, 'PAUSED', {
        fontFamily: GAME.FONT,
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    new Button(this, GAME.WIDTH / 2, 196, 'RESUME EXPLORATION', {
      primary: true,
      onClick: () => this.resume(),
    }).setDepth(DEPTH.overlay + 2);
    new Button(this, GAME.WIDTH / 2, 254, 'RESTART LEVEL', { onClick: () => this.restart() })
      .setDepth(DEPTH.overlay + 2);
    new Button(this, GAME.WIDTH / 2, 312, 'SETTINGS', {
      onClick: () => {
        this.scene.pause();
        this.scene.launch(SCENES.SETTINGS, { returnTo: SCENES.PAUSE });
      },
    }).setDepth(DEPTH.overlay + 2);
    new Button(this, GAME.WIDTH / 2, 370, 'QUIT TO ROUTE SELECT', { onClick: () => this.quit() })
      .setDepth(DEPTH.overlay + 2);

    this.add
      .text(GAME.WIDTH / 2, 442, 'ESC / P  RESUME     R  RESTART     Q  QUIT', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#c9d6e8',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ESC', () => this.resume());
    this.input.keyboard?.on('keydown-P', () => this.resume());
    this.input.keyboard?.on('keydown-R', () => this.restart());
    this.input.keyboard?.on('keydown-Q', () => this.quit());
  }

  private resume(): void {
    const game = this.scene.get(SCENES.GAME) as GameScene;
    audio.startMusic(game, game.levelDef?.theme ?? 'meadow');
    audio.playCue(this, 'ui');
    this.scene.resume(SCENES.GAME);
    this.scene.stop();
  }

  private restart(): void {
    gameState.restartLevel();
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.GAME, { levelId: this.levelId });
  }

  private quit(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.LEVEL_SELECT);
  }
}
