# Decodify production systems reference

This document describes the systems shipped in the current game build. The source of truth for level behavior is the JSON in `src/levels/`; the source of truth for entity construction is `src/content/index.ts`.

## Content pipeline

1. Create a rectangular JSON level beside the appropriate world files.
2. Use one-character map symbols declared in `legend` for solid, one-way, spike and spring tiles.
3. Place enemies, coins, memory fragments, Memory Anchors, moving platforms, NPCs and exactly one goal in `objects`.
4. Register the JSON module in `src/levels/worlds.ts` so it appears in the level route and progression flow.
5. Run `npm run validate` after every map change and `npm run check` before a release candidate.

## Shipped entity types

| JSON type | Behavior |
| --- | --- |
| `coin` | Floating score collectible; worth 10 points |
| `memory.fragment` | Optional shard; worth 250 points and contributes to the level rank |
| `enemy.rattlebit` | Ground patrol; turns at walls and ledges |
| `enemy.needlewing` | Fixed-route flyer with a telegraphed movement pattern |
| `enemy.shieldmite` | Front-guard enemy; dash or stomp from behind staggers it |
| `enemy.archivewarden` | Three-hit final encounter with charge and vulnerable phases |
| `hazard.fraybulb` | Timed inactive, warning and active collision cycle |
| `checkpoint.memory` | Activates a safe respawn point for the current run |
| `platform.moving` | Tween-driven kinematic platform; riders are carried by GameScene |
| `npc.keeper` | Authored dialogue with optional asynchronous AI replacement |
| `goal` | Completes the level and unlocks the next route |

## Design constraints

- Every level must have a visible start, readable main route, one goal and a safe recovery route around major hazards.
- Teach a mechanic before combining it with another mechanic.
- Keep optional collectibles off forced pixel-perfect routes.
- Keep per-level behavior in JSON or entity classes, not special cases in `GameScene`.
- Use `MemoryAnchor` before long or difficult sequences.
- Keep NPC dialogue authored in JSON; runtime AI is an optional enhancement only.
- Keep the core game playable with network access disabled.

## Release quality gates

```bash
npm run validate
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Automated checks are necessary but do not replace a manual run through all eight levels on keyboard and touch. Verify pause/resume, restart, checkpoint respawn, saved unlocks, sound settings, reduced effects, and the final Warden encounter in the browser.
