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
    createBackground(this, resolveTheme('meadow'), GAME.WIDTH);
    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x07131c, 0.42).setOrigin(0);

    this.add.rectangle(GAME.WIDTH / 2, 42, 500, 66, 0x081724, 0.82)
      .setStrokeStyle(1, 0x7ef2d0, 0.48);
    this.add.text(GAME.WIDTH / 2, 31, 'CHOOSE YOUR ROUTE', {
      fontFamily: GAME.FONT, fontSize: '30px', fontStyle: 'bold',
      color: '#f5fbff', stroke: '#102535', strokeThickness: 6,
    }).setOrigin(0.5);
    this.add.text(GAME.WIDTH / 2, 57, 'THE LIVING ARCHIVE  /  SECTOR SELECT', {
      fontFamily: GAME.MONO, fontSize: '10px', color: '#9fc8c5', letterSpacing: 2,
    }).setOrigin(0.5);

    const accents = [0x7ef2d0, 0xc5a6ff, 0xff737d];
    const captions = ['THE OVERGROWN MEMORY GARDENS', 'THE POWER GRID BELOW', 'THE ARCHIVE AT THE EDGE'];
    WORLDS.forEach((world, worldIndex) => {
      const rowY = 170 + worldIndex * 126;
      const accent = accents[worldIndex] ?? 0x7ef2d0;
      this.add.rectangle(GAME.WIDTH / 2, rowY - 42, 890, 1, accent, 0.45);
      this.add.text(42, rowY - 57, `0${worldIndex + 1}`, {
        fontFamily: GAME.MONO, fontSize: '12px', color: `#${accent.toString(16).padStart(6, '0')}`,
      }).setOrigin(0, 0.5);
      this.add.text(78, rowY - 58, world.name.toUpperCase(), {
        fontFamily: GAME.FONT, fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      }).setOrigin(0, 0.5);
      this.add.text(GAME.WIDTH - 42, rowY - 58, captions[worldIndex] ?? 'ARCHIVE SECTOR', {
        fontFamily: GAME.MONO, fontSize: '9px', color: '#b8c8d7',
      }).setOrigin(1, 0.5);
      world.levels.forEach((level, localIndex) => this.createCard(world, level, localIndex, rowY, accent));
    });

    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 25, 900, 34, 0x081724, 0.78)
      .setStrokeStyle(1, 0x58718b, 0.45);
    this.add.text(GAME.WIDTH / 2, GAME.HEIGHT - 25,
      '←  →  NAVIGATE     ENTER  EXPLORE     1–8  QUICK SELECT     ESC  BACK',
      { fontFamily: GAME.MONO, fontSize: '10px', color: '#dbe7ff', letterSpacing: 1 },
    ).setOrigin(0.5);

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
      if (index < this.cards.length) { this.select(index); this.startSelected(); }
    });
  }
  private createCard(world: World, level: LevelDef, localIndex: number, y: number, accent: number): void {
    const unlocked = save.isUnlocked(level.id);
    const width = world.levels.length >= 4 ? 204 : 238;
    const height = 78;
    const gap = world.levels.length >= 4 ? 12 : 24;
    const total = world.levels.length * width + (world.levels.length - 1) * gap;
    const x = GAME.WIDTH / 2 - total / 2 + width / 2 + localIndex * (width + gap);

    const shadow = this.add.rectangle(0, 4, width, height, 0x030a12, 0.52).setOrigin(0.5);
    const frame = this.add.rectangle(0, 0, width, height, unlocked ? 0x14283a : 0x111b28, 0.96).setOrigin(0.5);
    frame.setStrokeStyle(1, unlocked ? accent : 0x536274, unlocked ? 0.55 : 0.3);
    const stripe = this.add.rectangle(-width / 2 + 3, 0, 4, height - 12, unlocked ? accent : 0x536274, 0.95);
    const number = this.add.text(-width / 2 + 14, -height / 2 + 9, level.id, {
      fontFamily: GAME.MONO, fontSize: '10px', color: '#9fb4cc',
    }).setOrigin(0, 0);
    const name = this.add.text(0, -3, level.name, {
      fontFamily: GAME.FONT, fontSize: world.levels.length >= 4 ? '15px' : '17px',
      fontStyle: 'bold', color: unlocked ? '#ffffff' : '#8492a2',
      align: 'center', wordWrap: { width: width - 24 },
    }).setOrigin(0.5);
    const best = save.bestFor(level.id);
    const status = best ? `CLEARED  ·  ${best.score} PTS  ·  ${best.fragments ?? 0}/3` : unlocked ? 'READY TO EXPLORE' : 'ROUTE SEALED';
    const stats = this.add.text(0, 24, status, {
      fontFamily: GAME.MONO, fontSize: '9px', color: best ? '#7ef2d0' : unlocked ? '#b8c8d7' : '#8290a0',
      align: 'center',
    }).setOrigin(0.5);
    const badge = this.add.text(width / 2 - 12, -height / 2 + 8, unlocked ? 'OPEN' : 'LOCKED', {
      fontFamily: GAME.MONO, fontSize: '8px', color: unlocked ? '#7ef2d0' : '#d18b8b',
    }).setOrigin(1, 0);
    const container = this.add.container(x, y, [shadow, frame, stripe, number, name, stats, badge]);
    container.setSize(width, height).setInteractive({ useHandCursor: true });
    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => { this.select(cardIndex); this.startSelected(); });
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
