import { registerEntity } from '@/core/Registry';
import { Coin } from '@/entities/Coin';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Walker } from '@/entities/enemies/Walker';
import { Needlewing } from '@/entities/enemies/Needlewing';
import { FrayBulb } from '@/entities/FrayBulb';
import { ShieldMite } from '@/entities/enemies/ShieldMite';
import { MemoryAnchor } from '@/entities/MemoryAnchor';
import { ArchiveWarden } from '@/entities/enemies/ArchiveWarden';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR GAME LIVES HERE                                            │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Every object in a level JSON is created by a factory registered below.
 * `"type": "coin"` in JSON -> the coin factory -> `new Coin(...)`.
 *
 * The built-ins are registered first. Add your own in the PARTICIPANT ZONE.
 *
 * The factory receives pixel coordinates (the level loader has already
 * converted the tile position for you).
 */

/* ------------------------------------------------------------ built-ins */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('enemy.rattlebit', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('enemy.shieldmite', (scene, spec) =>
  new ShieldMite(scene, spec.x, spec.y),
);

registerEntity('enemy.needlewing', (scene, spec) =>
  new Needlewing(scene, spec.x, spec.y, {
    range: Number(spec.range ?? 72),
    speed: Number(spec.speed ?? 1.8),
    phase: Number(spec.phase ?? 0),
  }),
);

registerEntity('enemy.archivewarden', (scene, spec) =>
  new ArchiveWarden(scene, spec.x, spec.y),
);

registerEntity('hazard.fraybulb', (scene, spec) =>
  new FrayBulb(scene, spec.x, spec.y, {
    inactiveMs: Number(spec.inactiveMs ?? 900),
    warningMs: Number(spec.warningMs ?? 500),
    activeMs: Number(spec.activeMs ?? 900),
    phaseMs: Number(spec.phaseMs ?? 0),
  }),
);

registerEntity('checkpoint.memory', (scene, spec) =>
  new MemoryAnchor(scene, spec.x, spec.y),
);

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

registerEntity('npc.keeper', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    // Optional: `"texture": "npc-smith"` in level JSON after preloading
    // `assets/npc-smith.png`. See docs/CHARACTERS.md.
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/* ------------------------------------------------- PARTICIPANT ZONE ___ */

// TODO(workshop): register your NPC here (challenge 1).
// TODO(workshop): register your enemy here (challenge 2).
// TODO(workshop): register your collectible here (challenge 6).
//
// One line each. The walkthroughs are in docs/CHALLENGES.md.
//
// Pattern:
//   import { MyThing } from '@/entities/MyThing';
//   registerEntity('my.thing', (scene, spec) => new MyThing(scene, spec.x, spec.y));

/**
 * A second NPC type. Copy this pattern for your own characters.
 *
 *   import { Npc } from '@/entities/Npc';
 *
 *   registerEntity('npc.smith', (scene, spec) =>
 *     new Npc(scene, spec.x, spec.y, {
 *       name: 'Smith',
 *       lines: ['I fix things.', 'Mostly things I broke.'],
 *     }),
 *   );
 *
 * Then in any level JSON:
 *
 *   { "type": "npc.smith", "x": 12, "y": 13 }
 */

/**
 * Your first enemy. Copy `Walker` (src/entities/enemies/Walker.ts) to a new
 * file, change how it moves, then register it here.
 *
 *   import { MySlime } from '@/entities/enemies/MySlime';
 *   registerEntity('enemy.slime', (scene, spec) => new MySlime(scene, spec.x, spec.y));
 */

// Nothing else needed: importing this file runs the registrations.
