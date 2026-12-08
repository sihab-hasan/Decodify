# Art and audio pipeline

Decodify ships with original procedural pixel art. `src/core/textures.ts` creates the player, enemies, pickups, tiles, platforms and effects at boot, so the production build has no missing external texture dependencies.

## Shipped textures

| Texture | Purpose |
| --- | --- |
| `hero` | KIP's 11-frame, 32×32 animation strip |
| `walker`, `needlewing`, `shield-mite`, `archive-warden` | Enemy cast |
| `fray-bulb` | Timed hazard |
| `coin`, `memory-fragment`, `memory-anchor`, `goal` | Collectibles, checkpoint and exit |
| `tile-grass`, `tile-dirt`, `tile-oneway`, `platform` | World geometry |
| `particle` | Lightweight gameplay feedback |

## Replacing KIP artwork

The generated player sheet is 352×32 pixels: eleven 32×32 frames in this order:

```text
0 idle | 1–4 run | 5 jump | 6 fall | 7 hurt | 8 dash | 9 land | 10 death
```

The animation mapping lives in `src/content/player.ts`. A custom sheet must preserve the frame count/order or update the `PLAYER_SPEC.anims` arrays to match. Load it in `PreloadScene.preload()` and change `PLAYER_SPEC.texture` to the loaded key.

## World art direction

- **Seed Archive:** sky blue, leaf green, warm earth and teal signal details.
- **Voltage Vault:** deep violet, copper/amber warning lights and cool purple structures.
- **Broken Core:** graphite, pale metal and controlled red fault signals.

Palette definitions live in `src/config/theme.ts`. `LevelManager` applies the world tile tints while `createBackground()` creates the parallax sky and distant forms.

## Audio

The game synthesizes its ambient score and short interaction cues in `src/systems/AudioManager.ts` using the Web Audio API. No music or SFX file is required. Optional licensed files can be loaded with `loadOptional()` and played through `play()`, but always preserve the synthesized fallback and document the file's source/license.

## External asset licensing

If you add third-party artwork, fonts or sound, keep the original license and attribution in the repository. Do not distribute assets unless their license permits redistribution in a game build.
