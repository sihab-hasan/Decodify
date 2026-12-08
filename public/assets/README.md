# Optional custom art

This folder is served from the site root. A file at `public/assets/hero.png` is loaded as `assets/hero.png`.

## Included reference assets

| File | Dimensions | Use |
| --- | --- | --- |
| `demo-hero.png` | 256×32 | Legacy 8-frame character strip for reference only |
| `demo-npc.png` | 32×32 | Single-frame NPC example |
| `demo-enemy.png` | 64×32 | Two-frame enemy example |

The shipped KIP animation contract is **11 frames of 32×32** (352×32 total):

```text
idle | run | run | run | run | jump | fall | hurt | dash | land | death
  0     1     2     3     4     5     6     7     8     9     10
```

The legacy `demo-hero.png` has only eight frames, so do not assign it to the full KIP animation spec without supplying the three additional state frames or changing the `PLAYER_SPEC.anims` mapping.

## Load a custom sheet

```ts
this.load.spritesheet('my-hero', 'assets/hero.png', {
  frameWidth: 32,
  frameHeight: 32,
});
```

Then set `texture: 'my-hero'` in `src/content/player.ts`. For NPC art, load a 32×32 image and set the NPC object's `texture` property in its level JSON.

See [`docs/CHARACTERS.md`](../../docs/CHARACTERS.md) for the character pipeline and collision-box notes.
