import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

/**
 * Theme-aware parallax environment. Everything is drawn procedurally so the
 * game keeps its zero-external-asset boot path.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  const worldWidth = Math.max(widthPx, GAME.WIDTH);
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Camera-fixed atmospheric vignette and celestial light.
  const atmosphere = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.background);
  atmosphere.fillStyle(0x07131c, 0.12);
  atmosphere.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);
  atmosphere.fillStyle(0xffffff, 0.08);
  atmosphere.fillCircle(GAME.WIDTH - 145, 105, 100);
  atmosphere.fillStyle(theme.cloud, 0.18);
  atmosphere.fillCircle(GAME.WIDTH - 145, 105, 66);
  atmosphere.fillStyle(theme.cloud, 0.82);
  atmosphere.fillCircle(GAME.WIDTH - 145, 105, 34);

  // Fine atmospheric particles / stars.
  const motes = scene.add.graphics().setScrollFactor(0.08).setDepth(DEPTH.background + 1);
  for (let i = 0; i < 72; i++) {
    const x = (i * 137.5) % (worldWidth + GAME.WIDTH);
    const y = 24 + ((i * 71) % 300);
    const radius = i % 9 === 0 ? 2 : 1;
    motes.fillStyle(theme.cloud, i % 4 === 0 ? 0.52 : 0.22);
    motes.fillCircle(x, y, radius);
  }

  // Distant silhouettes with architectural details.
  const farWidth = worldWidth * 0.35 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.2).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 0.92);
  for (let x = -120, i = 0; x < farWidth + 240; x += 190, i++) {
    const base = GAME.HEIGHT - 16;
    far.fillEllipse(x + 60, base, 330, 190 + (i % 3) * 18);
    if (i % 2 === 0) {
      far.fillStyle(theme.accent, 0.18);
      far.fillRect(x + 42, base - 112, 3, 58);
      far.fillCircle(x + 43, base - 115, 5);
      far.fillStyle(theme.hillFar, 0.92);
    }
  }

  // Midground structures make the three themes read differently.
  const midWidth = worldWidth * 0.48 + GAME.WIDTH;
  const mid = scene.add.graphics().setScrollFactor(0.34).setDepth(DEPTH.hills + 1);
  for (let x = -40, i = 0; x < midWidth + 260; x += 300, i++) {
    const base = GAME.HEIGHT + 8;
    mid.fillStyle(theme.hillNear, 0.88);
    mid.fillEllipse(x + 95, base, 420, 190);
    mid.fillStyle(theme.accent, 0.22);
    if (i % 3 === 0) {
      // Archive spire.
      mid.fillRect(x + 90, base - 140, 14, 104);
      mid.fillTriangle(x + 82, base - 138, x + 97, base - 164, x + 112, base - 138);
      mid.fillRect(x + 74, base - 42, 46, 5);
    } else if (i % 3 === 1) {
      // Tower windows.
      mid.fillRoundedRect(x + 70, base - 88, 46, 76, 7);
      mid.fillStyle(theme.cloud, 0.24);
      for (let j = 0; j < 3; j++) mid.fillRect(x + 82 + j * 12, base - 70, 4, 36);
    } else {
      // Organic canopy / energy ring.
      mid.lineStyle(5, theme.accent, 0.26);
      mid.strokeCircle(x + 94, base - 82, 34);
      mid.fillStyle(theme.accent, 0.16);
      mid.fillCircle(x + 94, base - 82, 17);
    }
  }

  // Foreground silhouette creates depth without obscuring platforms.
  const foreground = scene.add.graphics().setScrollFactor(0.52).setDepth(DEPTH.hills + 2);
  foreground.fillStyle(theme.hillNear, 0.22);
  for (let x = 0; x < worldWidth + 300; x += 220) {
    foreground.fillEllipse(x + 80, GAME.HEIGHT + 55, 340, 100);
  }

  // Subtle horizontal horizon glow.
  const glow = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.clouds);
  glow.lineStyle(2, theme.accent, 0.16);
  glow.lineBetween(0, GAME.HEIGHT - 72, GAME.WIDTH, GAME.HEIGHT - 72);
  glow.lineStyle(1, theme.cloud, 0.12);
  glow.lineBetween(0, GAME.HEIGHT - 68, GAME.WIDTH, GAME.HEIGHT - 68);

  // Clouds: intentionally muted so foreground gameplay stays readable.
  const cloudWidth = worldWidth * 0.14 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds + 1);
  for (let x = 30, i = 0; x < cloudWidth + 300; x += 285, i++) {
    const y = 54 + ((i * 47) % 118);
    clouds.fillStyle(theme.cloud, 0.16);
    clouds.fillEllipse(x, y, 130, 28);
    clouds.fillEllipse(x + 42, y - 10, 82, 28);
    clouds.fillEllipse(x + 75, y + 1, 78, 22);
  }
}
