import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS, type World } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { audio } from '@/systems/AudioManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

/**
 * Level select. Shows every level in the world, greys out locked ones, and
 * starts the chosen level. Progression is read from the save file.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.cards = [];
    this.selected = 0;
    audio.startMusic(this, 'meadow');
    const theme = resolveTheme('meadow');
    createBackground(this, theme, GAME.WIDTH);

    this.add
      .text(GAME.WIDTH / 2, 48, 'Archive Routes', {
        fontFamily: GAME.FONT,
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b2430',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME.WIDTH / 2, 82, 'Restore a sector to open the next route', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#e6f0ff',
      })
      .setOrigin(0.5);

    WORLDS.forEach((world, worldIndex) => {
      const rowY = 174 + worldIndex * 132;
      this.add
        .text(GAME.WIDTH / 2, rowY - 62, world.name.toUpperCase(), {
          fontFamily: GAME.MONO,
          fontSize: '14px',
          color: worldIndex === 0 ? '#c9f5d4' : worldIndex === 1 ? '#e3c8ff' : '#ffb5b5',
        })
        .setOrigin(0.5);
      world.levels.forEach((level, localIndex) => {
        this.createCard(world, level, localIndex, rowY);
      });
    });

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 22,
        '← → SELECT     ENTER PLAY     1–8 QUICK PLAY     U UNLOCK ALL     ESC BACK',
        { fontFamily: GAME.MONO, fontSize: '11px', color: '#dbe7ff' },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private createCard(world: World, level: LevelDef, localIndex: number, y: number): void {
    const unlocked = save.isUnlocked(level.id);
    const width = world.levels.length >= 4 ? 204 : 238;
    const height = 94;
    const gap = world.levels.length >= 4 ? 12 : 24;
    const total = world.levels.length * width + (world.levels.length - 1) * gap;
    const x = GAME.WIDTH / 2 - total / 2 + width / 2 + localIndex * (width + gap);

    const frame = this.add.rectangle(0, 0, width, height, 0x16202e, 0.92).setOrigin(0.5);
    frame.setStrokeStyle(2, 0xffffff, 0.2);
    const number = this.add
      .text(-width / 2 + 12, -height / 2 + 8, level.id, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#9fb4cc',
      })
      .setOrigin(0, 0);
    const name = this.add
      .text(0, -5, level.name, {
        fontFamily: GAME.FONT,
        fontSize: world.levels.length >= 4 ? '17px' : '19px',
        color: unlocked ? '#ffffff' : '#7d8ea6',
        align: 'center',
        wordWrap: { width: width - 20 },
      })
      .setOrigin(0.5);
    const best = save.bestFor(level.id);
    const stats = this.add
      .text(0, 24, best ? `CLEARED  ·  ${best.score} pts  ·  ${best.fragments ?? 0}/3 SHARDS` : unlocked ? 'AVAILABLE' : 'NOT REACHED', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#b9c9dd',
        align: 'center',
      })
      .setOrigin(0.5);
    const badge = this.add
      .text(width / 2 - 12, -height / 2 + 8, unlocked ? 'OPEN' : 'LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '10px',
        fontStyle: 'bold',
        color: unlocked ? '#7ef2d0' : '#c98a8a',
      })
      .setOrigin(1, 0);
    const container = this.add.container(x, y, [frame, number, name, stats, badge]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });
    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });
    this.cards.push({ level, container, frame, locked: !unlocked });
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(active ? 3 : 2, active ? 0xffd166 : 0xffffff, active ? 0.95 : 0.2);
      card.frame.setFillStyle(active ? 0x1f2d40 : 0x16202e, 0.94);
    });
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      this.cameras.main.shake(120, 0.004);
      return;
    }

    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
