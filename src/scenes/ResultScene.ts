import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import { audio } from '@/systems/AudioManager';
import type { RunResult } from '@/types';

/** End-of-level / game-over screen. */
export class ResultScene extends Phaser.Scene {
  private result!: RunResult;

  constructor() {
    super(SCENES.RESULT);
  }

  create(data: RunResult): void {
    this.result = data;
    audio.startMusic(this, data.outcome === 'complete' ? 'victory' : 'core');
    const complete = data.outcome === 'complete';
    const level = getLevel(data.levelId);
    const next = nextLevel(data.levelId);
    const best = save.bestFor(data.levelId);
    const fragmentRatio = data.fragmentTotal > 0 ? data.fragments / data.fragmentTotal : 1;
    const rank = fragmentRatio >= 1 ? 'S' : fragmentRatio >= 0.66 ? 'A' : fragmentRatio >= 0.33 ? 'B' : 'C';

    this.cameras.main.fadeIn(220, complete ? 14 : 38, complete ? 28 : 20, complete ? 24 : 26);

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, complete ? 0x0d2826 : 0x281923, 0.92)
      .setOrigin(0)
      .setDepth(DEPTH.background);

    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 650, 450, 0x07131c, 0.62)
      .setStrokeStyle(1, complete ? 0x7ef2d0 : 0xff737d, 0.72)
      .setDepth(DEPTH.overlay - 1);
    const ornament = this.add.graphics().setDepth(DEPTH.overlay - 0.5);
    ornament.lineStyle(2, complete ? 0xffd166 : 0xff737d, 0.72);
    ornament.lineBetween(160, 68, 240, 68);
    ornament.lineBetween(720, 68, 800, 68);
    ornament.lineBetween(160, 472, 240, 472);
    ornament.lineBetween(720, 472, 800, 472);
    this.add.text(GAME.WIDTH / 2, 75, complete ? 'MISSION REPORT  /  ARCHIVE LOGGED' : 'MISSION REPORT  /  SIGNAL LOST', {
      fontFamily: GAME.MONO, fontSize: '10px', color: complete ? '#9fc8c5' : '#ffb4b4', letterSpacing: 2,
    }).setOrigin(0.5).setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 118, complete ? 'ARCHIVE RESTORED' : 'RUN INTERRUPTED', {
        fontFamily: GAME.FONT,
        fontSize: '48px',
        fontStyle: 'bold',
        color: complete ? '#b7f0c8' : '#ffb4b4',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 172, level?.name ?? data.levelId, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#eaf3ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const lines = complete
      ? [
          `Coins collected   ${data.coins}`,
          `Score             ${data.score}`,
          `Lives remaining   ${data.lives}`,
          `Memory shards     ${data.fragments}/${data.fragmentTotal}`,
          `Archive rank      ${rank}`,
        ]
      : [`Coins collected   ${data.coins}`, `Score             ${data.score}`, `Memory shards     ${data.fragments}/${data.fragmentTotal}`];

    this.add
      .text(GAME.WIDTH / 2, 236, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '17px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    if (complete && best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          316,
          `best on this level   ${best.coins} coins  ·  ${best.score} pts  ·  ${best.fragments ?? 0}/3 shards`,
          {
            fontFamily: GAME.MONO,
            fontSize: '13px',
            color: '#9fb4cc',
          },
        )
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    if (complete && next) {
      new Button(this, GAME.WIDTH / 2, 392, `Next: ${next.name}`, {
        primary: true,
        onClick: () => this.startNext(next.id),
      }).setDepth(DEPTH.overlay + 2);
      new Button(this, GAME.WIDTH / 2, 452, 'Retry this level', { onClick: () => this.retry() })
        .setDepth(DEPTH.overlay + 2);
    } else {
      new Button(this, GAME.WIDTH / 2, 392, complete ? 'Back to level select' : 'Try again', {
        primary: !complete,
        onClick: () => (complete ? this.toSelect() : this.retry()),
      }).setDepth(DEPTH.overlay + 2);
      new Button(this, GAME.WIDTH / 2, 452, 'Level select', { onClick: () => this.toSelect() })
        .setDepth(DEPTH.overlay + 2);
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 26,
        complete && next
          ? 'ENTER  next      R  retry      ESC  level select'
          : 'ENTER / ESC  level select      R  retry',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#c9d6e8' },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (complete && next) this.startNext(next.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
  }

  private startNext(levelId: string): void {
    gameState.startLevel(levelId);
    this.scene.start(SCENES.GAME, { levelId });
  }

  private retry(): void {
    gameState.startRun(this.result.levelId);
    this.scene.start(SCENES.GAME, { levelId: this.result.levelId });
  }

  private toSelect(): void {
    bus.emit('toast', { text: '' });
    gameState.reset();
    this.scene.start(SCENES.LEVEL_SELECT);
  }
}
