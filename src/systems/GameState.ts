import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 */
export class GameState {
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  /** Points earned in the current level (saved as the level best). */
  levelScore = 0;
  fragments = 0;
  levelFragments = 0;
  currentLevelId = '';
  private collectedPickupIds = new Set<string>();

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.fragments = 0;
    this.currentLevelId = '';
    this.collectedPickupIds.clear();
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string): void {
    if (this.currentLevelId === levelId) return;
    this.currentLevelId = levelId;
    this.collectedPickupIds.clear();
    this.levelCoins = 0;
    this.levelScore = 0;
    this.levelFragments = 0;
  }

  isPickupCollected(id: string): boolean {
    return this.collectedPickupIds.has(id);
  }

  collectPickup(id: string): boolean {
    if (this.collectedPickupIds.has(id)) return false;
    this.collectedPickupIds.add(id);
    return true;
  }

  /** Reset this level's score and pickups without resetting lives or other levels in the run. */
  restartLevel(): void {
    this.coins = Math.max(0, this.coins - this.levelCoins);
    this.score = Math.max(0, this.score - this.levelScore);
    this.fragments = Math.max(0, this.fragments - this.levelFragments);
    this.levelCoins = 0;
    this.levelScore = 0;
    this.levelFragments = 0;
    this.collectedPickupIds.clear();
    bus.emit('coins:changed', { coins: this.coins });
    bus.emit('score:changed', { score: this.score });
    bus.emit('fragments:changed', { fragments: 0 });
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addFragment(): void {
    this.fragments += 1;
    this.levelFragments += 1;
    this.addScore(250);
    bus.emit('fragments:changed', { fragments: this.levelFragments });
  }

  addScore(points: number): void {
    this.score += points;
    this.levelScore += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.levelScore = 0;
    this.fragments = 0;
    this.levelFragments = 0;
    this.currentLevelId = '';
    this.collectedPickupIds.clear();
  }
}

export const gameState = new GameState();
