import { beforeEach, describe, expect, it } from 'vitest';
import { bus } from '@/core/EventBus';
import { GameState } from '@/systems/GameState';

describe('GameState', () => {
  beforeEach(() => bus.clear());

  it('tracks run and level score separately', () => {
    const state = new GameState();
    state.startRun('1-1');
    state.addCoin();
    state.addScore(100);

    expect(state.score).toBe(110);
    expect(state.levelScore).toBe(110);
    expect(state.coins).toBe(1);
    expect(state.levelCoins).toBe(1);

    state.startLevel('1-2');
    expect(state.score).toBe(110);
    expect(state.levelScore).toBe(0);
    expect(state.levelCoins).toBe(0);
  });

  it('resets every run counter', () => {
    const state = new GameState();
    state.startRun('1-1');
    state.addCoin();
    state.addScore(100);
    state.loseLife();
    state.reset();

    expect(state.lives).toBe(3);
    expect(state.coins).toBe(0);
    expect(state.score).toBe(0);
    expect(state.levelCoins).toBe(0);
    expect(state.levelScore).toBe(0);
  });
});
