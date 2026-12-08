import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { TouchControls } from '@/ui/TouchControls';
import { ArchiveWarden } from '@/entities/enemies/ArchiveWarden';

/**
 * Heads-up display, running as a parallel scene above the game.
 *
 * It listens to the event bus rather than reaching into GameScene. That keeps
 * the HUD replaceable: delete this file and the game still runs.
 */
export class HudScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private dashText!: Phaser.GameObjects.Text;
  private fragmentsText!: Phaser.GameObjects.Text;
  private bossPanel!: Phaser.GameObjects.Rectangle;
  private bossFill!: Phaser.GameObjects.Rectangle;
  private bossLabel!: Phaser.GameObjects.Text;
  private toast!: Phaser.GameObjects.Text;
  private touch?: TouchControls;
  private unsubscribers: Array<() => void> = [];
  private levelId = '';

  constructor() {
    super(SCENES.HUD);
  }

  override update(time: number): void {
    const gameScene = this.scene.manager.getScene(SCENES.GAME) as
      | (Phaser.Scene & {
          player?: { dashReady: (now: number) => boolean };
          groups?: { enemies: Phaser.Physics.Arcade.Group };
        })
      | null;
    const player = gameScene?.player;
    if (!player) return;
    const ready = player.dashReady(time);
    this.dashText.setText(ready ? 'DASH READY' : 'DASH');
    this.dashText.setColor(ready ? '#7ef2d0' : '#7d8ea6');

    let boss: ArchiveWarden | undefined;
    for (const child of gameScene?.groups?.enemies.getChildren() ?? []) {
      if (child instanceof ArchiveWarden && child.active && child.alive) {
        boss = child;
        break;
      }
    }
    const visible = Boolean(boss);
    this.bossPanel.setVisible(visible);
    this.bossFill.setVisible(visible);
    this.bossLabel.setVisible(visible);
    if (boss) {
      this.bossFill.setDisplaySize(252 * Math.max(0, boss.remainingHealth) / 3, 8);
      this.bossLabel.setText(`ARCHIVE WARDEN  ·  ${boss.remainingHealth}/3`);
    }
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    const level = getLevel(this.levelId);

    // Top HUD shell: layered glass panel, fine outline and corner accents.
    this.add.rectangle(GAME.WIDTH / 2, 28, GAME.WIDTH - 28, 48, 0x07131c, 0.78)
      .setScrollFactor(0).setDepth(DEPTH.hud - 2);
    this.add.rectangle(GAME.WIDTH / 2, 28, GAME.WIDTH - 28, 48, 0x13283a, 0.72)
      .setStrokeStyle(1, 0x7ef2d0, 0.38)
      .setScrollFactor(0).setDepth(DEPTH.hud - 1);
    const edge = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.hud - 1);
    edge.lineStyle(2, 0xffd166, 0.8);
    edge.lineBetween(15, 13, 15, 43);
    edge.lineBetween(GAME.WIDTH - 15, 13, GAME.WIDTH - 15, 43);

    // Resource cells.
    this.add.rectangle(92, 28, 145, 34, 0x07131c, 0.52)
      .setStrokeStyle(1, 0x58718b, 0.38).setScrollFactor(0).setDepth(DEPTH.hud);
    this.add.image(38, 28, TEX.coin).setScale(0.9).setScrollFactor(0).setDepth(DEPTH.hud + 1);
    this.coinsText = this.add.text(57, 28, '', {
      fontFamily: GAME.FONT, fontSize: '17px', fontStyle: 'bold', color: '#ffe9a8',
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1);

    this.scoreText = this.add.text(174, 28, '', {
      fontFamily: GAME.MONO, fontSize: '12px', color: '#dbe7ff',
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1);

    const levelName = level?.name ?? '';
    this.add.text(GAME.WIDTH / 2, 19, levelName.toUpperCase(), {
      fontFamily: GAME.FONT, fontSize: '15px', fontStyle: 'bold', color: '#f5fbff',
      stroke: '#07131c', strokeThickness: 3,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(DEPTH.hud + 1);
    this.add.text(GAME.WIDTH / 2, 39, `SECTOR ${String(level?.world ?? 1).padStart(2, '0')}  /  MEMORY ARCHIVE`, {
      fontFamily: GAME.MONO, fontSize: '8px', color: '#9fc8c5', letterSpacing: 1,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(DEPTH.hud + 1);

    this.fragmentsText = this.add.text(GAME.WIDTH - 286, 28, '', {
      fontFamily: GAME.MONO, fontSize: '11px', color: '#7ef2d0',
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1);

    this.dashText = this.add.text(GAME.WIDTH - 174, 28, 'DASH READY', {
      fontFamily: GAME.MONO, fontSize: '10px', color: '#7ef2d0',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1);

    this.livesText = this.add.text(GAME.WIDTH - 75, 28, '', {
      fontFamily: GAME.FONT, fontSize: '18px', color: '#ff8ba5',
    }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1);

    this.add.circle(GAME.WIDTH - 34, 28, 15, 0x07131c, 0.95)
      .setStrokeStyle(1, 0x7ef2d0, 0.65).setScrollFactor(0).setDepth(DEPTH.hud + 1);
    this.add.text(GAME.WIDTH - 34, 28, 'Ⅱ', {
      fontFamily: GAME.MONO, fontSize: '14px', color: '#ffffff',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.hud + 2)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.pauseGame());

    this.bossPanel = this.add.rectangle(GAME.WIDTH / 2, 91, 300, 14, 0x07131c, 0.96)
      .setStrokeStyle(1, 0xff5964, 0.85).setScrollFactor(0).setDepth(DEPTH.hud).setVisible(false);
    this.bossFill = this.add.rectangle(GAME.WIDTH / 2 - 146, 91, 292, 7, 0xff5964, 1)
      .setOrigin(0, 0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1).setVisible(false);
    this.bossLabel = this.add.text(GAME.WIDTH / 2, 75, 'ARCHIVE WARDEN', {
      fontFamily: GAME.MONO, fontSize: '9px', color: '#ffd5d8',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.hud + 1).setVisible(false);

    this.toast = this.add.text(GAME.WIDTH / 2, GAME.HEIGHT - 70, '', {
      fontFamily: GAME.FONT, fontSize: '15px', fontStyle: 'bold', color: '#f5fbff',
      backgroundColor: '#07131cef', padding: { x: 18, y: 10 },
      align: 'center', wordWrap: { width: 620 },
    }).setOrigin(0.5).setDepth(DEPTH.hud + 2).setAlpha(0)
      .setStroke('#7ef2d0', 0.4);

    this.refreshStats();
    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => this.refreshStats()),
      bus.on('fragments:changed', () => this.refreshStats()),
      bus.on('toast', ({ text }) => this.showToast(text)),
    );

    if (level?.hint) this.time.delayedCall(400, () => this.showToast(level.hint ?? ''));
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      this.touch = new TouchControls(this);
    }
    this.events.once('shutdown', () => {
      this.unsubscribers.forEach((off) => off());
      this.unsubscribers = [];
      this.touch?.destroy();
      this.touch = undefined;
    });
  }

  private refreshStats(): void {
    this.coinsText.setText(`${gameState.coins}`);
    this.scoreText.setText(`SCORE ${gameState.score}`);
    this.fragmentsText.setText(`SHARDS ${gameState.levelFragments}`);
    const filled = '♥'.repeat(gameState.lives);
    const empty = '♡'.repeat(Math.max(0, 3 - gameState.lives));
    this.livesText.setText(filled + empty);
  }

  private showToast(text: string): void {
    this.tweens.killTweensOf(this.toast);
    this.toast.setText(text).setAlpha(0);

    this.tweens.add({
      targets: this.toast,
      alpha: 1,
      duration: 180,
      onComplete: () => {
        this.time.delayedCall(4200, () => {
          this.tweens.add({ targets: this.toast, alpha: 0, duration: 400 });
        });
      },
    });
  }

  private pauseGame(): void {
    if (this.scene.isPaused(SCENES.GAME)) return;
    this.scene.pause(SCENES.GAME);
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
  }
}
