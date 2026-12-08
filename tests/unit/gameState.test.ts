import { beforeEach, describe, expect, it } from 'vitest';
import { bus } from '@/core/EventBus';
import { GameState } from '@/systems/GameState';

describe('GameState', () => {
  beforeEach(() => {
    bus.clear();
  });

  it('tracks coin and score totals separately per level', () => {
    const state = new GameState();
    state.startRun('1-1');
    state.addCoin();
    state.addScore(100);

    expect(state.coins).toBe(1);
    expect(state.levelCoins).toBe(1);
    expect(state.score).toBe(110);
    expect(state.levelScore).toBe(110);
  });

  it('clears level score and coins when a level starts', () => {
    const state = new GameState();
    state.startRun('1-1');
    state.addCoin();
    state.addScore(100);

    state.startLevel('1-2');

    expect(state.score).toBe(110);
    expect(state.levelCoins).toBe(0);
    expect(state.levelScore).toBe(0);
  });

  it('loses one life and never goes below zero', () => {
    const state = new GameState();
    state.startRun('1-1');

    expect(state.loseLife()).toBe(true);
    expect(state.loseLife()).toBe(true);
    expect(state.loseLife()).toBe(false);
    expect(state.lives).toBe(0);
  });
});
