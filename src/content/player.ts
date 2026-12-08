import { Player } from '@/entities/Player';
import type { GameScene } from '@/scenes/GameScene';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR CHARACTER LIVES HERE                                       │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * The generated hero sheet is 11 frames of 32×32:
 *
 *   0 idle | 1–4 run | 5 jump | 6 fall | 7 hurt | 8 dash | 9 land | 10 death
 *
 * To use your own art:
 *   1. draw/save a PNG with that exact layout (352×32)
 *   2. load it in PreloadScene:  this.load.spritesheet('my-hero', 'assets/hero.png', { frameWidth: 32, frameHeight: 32 })
 *   3. set `texture: 'my-hero'` below
 *
 * To change abilities, subclass Player and return it from `createPlayer`.
 * docs/EXTENDING.md walks through both.
 */
export interface PlayerSpec {
  texture: string;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
    dash: number[];
    land: number[];
    death: number[];
    respawn: number[];
  };
  runFrameRate: number;
}

export const PLAYER_SPEC: PlayerSpec = {
  // Replace this key only when a compatible 11-frame KIP sheet is loaded.
  texture: 'hero',
  body: { width: 16, height: 24, offsetX: 8, offsetY: 5 },
  anims: {
    idle: [0],
    run: [1, 2, 3, 4],
    jump: [5],
    fall: [6],
    hurt: [7],
    dash: [8],
    land: [9],
    death: [10],
    respawn: [0],
  },
  runFrameRate: 12,
};

/** Swap this for your own subclass to change how the hero moves. */
export function createPlayer(scene: GameScene, x: number, y: number): Player {
  // Return a Player subclass here only when adding a deliberate movement variant.
  return new Player(scene, x, y, PLAYER_SPEC);
}
