import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end smoke tests.
 *
 * They prove the built game boots, reaches a level, survives input, completes
 * a level, unlocks the next one, and starts it — all without a runtime error.
 *
 *   npx playwright install chromium
 *   npm run test:e2e
 */

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function activeScenes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return (game?.scene.getScenes(true) ?? []).map((scene: any) => scene.scene.key as string);
  });
}

async function bootToTitle(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
    return Boolean(game?.isBooted);
  });
  await page.waitForTimeout(700);
  await expect.poll(() => activeScenes(page)).toContain('Title');
}

async function bootToLevel(page: Page): Promise<void> {
  await bootToTitle(page);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  expect(await activeScenes(page)).toContain('LevelSelect');

  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);

  const scenes = await activeScenes(page);
  expect(scenes).toContain('Game');
  expect(scenes).toContain('Hud');
}

test('boots, starts 1-1, and survives movement input', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(350);
  await page.keyboard.press('Space');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowRight');

  expect(errors, errors.join('\n')).toEqual([]);
});

test('dash accelerates the player in the facing direction', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.player.body.setVelocity(0, 0);
  });

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(100);
  await page.keyboard.press('Shift');
  await page.waitForTimeout(60);

  const dash = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      vx: scene.player.body.velocity.x,
      dashing: scene.player.isDashing,
    };
  });

  await page.keyboard.up('ArrowRight');
  expect(dash.dashing).toBe(true);
  expect(dash.vx).toBeGreaterThan(400);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('Seed Archive levels boot with the enemy cast', async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem(
      'decodify.save.v1',
      JSON.stringify({ version: 1, unlocked: ['1-1', '1-2', '1-3', '1-4'], best: {} }),
    );
  });
  await page.reload();
  await bootToTitle(page);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  await page.keyboard.press('Digit4');
  await page.waitForTimeout(700);

  const result = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      levelId: scene?.levelDef?.id ?? null,
      needlewings: scene?.groups?.enemies?.getLength?.() ?? 0,
      frayBulbs: scene?.groups?.hazards?.getLength?.() ?? 0,
    };
  });

  expect(result.levelId).toBe('1-4');
  expect(result.needlewings).toBeGreaterThan(0);
  expect(result.frayBulbs).toBeGreaterThan(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('Memory Anchor activates and becomes the death respawn', async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem(
      'decodify.save.v1',
      JSON.stringify({ version: 1, unlocked: ['1-1', '1-2', '1-3', '1-4'], best: {} }),
    );
  });
  await page.reload();
  await bootToTitle(page);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  await page.keyboard.press('Digit4');
  await page.waitForTimeout(700);

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const anchor = scene.groups.anchors.getChildren()[0];
    scene.player.body.reset(anchor.x, anchor.y - 30);
  });
  await page.waitForTimeout(250);

  const activated = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      active: scene.respawn != null,
      respawnX: scene.respawn?.x ?? null,
    };
  });

  expect(activated.active).toBe(true);
  expect(activated.respawnX).not.toBeNull();

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.player.body.reset(scene.player.x, scene.level.heightPx + 200);
  });

  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return game.scene.isActive('Game') && scene?.respawn != null;
    },
    null,
    { timeout: 8000 },
  );

  await page.waitForTimeout(900);
  const respawned = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      x: scene.player.x,
      respawnX: scene.respawn?.x ?? null,
    };
  });

  expect(Math.abs(respawned.x - (respawned.respawnX ?? 0))).toBeLessThan(80);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('completing 1-1 unlocks 1-2 and Enter starts the next level', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  // Move the player onto the goal instead of playing the whole level. This
  // tests the completion -> save -> next-level path without a long input
  // sequence that would be brittle.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.player.body.reset(scene.level.goal.x, scene.level.goal.y - 30);
  });

  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('Result'),
    null,
    { timeout: 8000 },
  );

  const result = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Result');
    const save = JSON.parse(localStorage.getItem('decodify.save.v1') ?? 'null');
    return {
      outcome: scene?.result?.outcome ?? null,
      unlocked: save?.unlocked ?? [],
      best: save?.best ?? {},
    };
  });

  expect(result.outcome).toBe('complete');
  expect(result.unlocked).toContain('1-2');
  expect(result.best['1-1']).toBeTruthy();

  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return game.scene.isActive('Game') && scene?.levelDef?.id === '1-2';
    },
    null,
    { timeout: 8000 },
  );

  expect(await activeScenes(page)).toContain('Hud');
  expect(errors, errors.join('\n')).toEqual([]);
});
