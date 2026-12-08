# Decodify — a platformer starter kit

A small, **complete** 2D platformer you can read in an afternoon and change in
minutes. It exists so a workshop can go from “I have an idea for a character”
to “it is in the game” without fighting a build system.

Two levels, three lives, coins, stompable enemies, springs, moving platforms,
NPCs with dialogue, a level validator, and a live physics tuning panel.

> **Design rule:** every feature is either _data_ (JSON) or _one small file_ you
> can point at. There is no engine to learn beyond Phaser's basics.

```bash
# Requires Node 22.12+ (22 LTS or 24 LTS recommended)
npm install
npm run dev
```

Open the printed URL, press **Enter**, press **Enter** again, and play.

---

## Keep the name

The game is called **Decodify**. Leave the name as it is.

Change the levels, the hero, the story, the art, the music — change everything
else. But the title screen, the browser tab, this README heading, and the
`package.json` name must keep saying **Decodify**. Everyone is building on the
same workshop baseline, and judging compares like with like.

---

## Controls

| Action               | Keys                          |
| -------------------- | ----------------------------- |
| Move                 | `A` / `D` or `←` / `→`        |
| Jump                 | `Space`, `W`, `Z`, or `↑`     |
| Dash                 | `Shift` or `X`                |
| Pause                | `Esc` or `P`                  |
| Restart level        | `R`                           |
| Tuning panel         | `~` (backtick)                |
| Erase saved progress | `R` twice on the title screen |

Touch devices get on-screen buttons automatically.

The base game ships **silent** on purpose. Adding sound, SFX, and music is a
participant challenge, not a missing file — see
[docs/CHALLENGES.md](docs/CHALLENGES.md#challenge-11--give-it-a-voice).

---

## What is in the box

- **1-1 “First Steps”** — movement, jumping, coins, and stompable enemies.
- **1-2 “The Toolkit”** — springs, spikes, a moving platform, and an NPC.
- **`_template.json`** — copy this to start a new level.
- **Generated art** — every sprite, tile, and particle is drawn with canvas at
  boot, so there are no assets to download, attribute, or break.
- **Demo character art** — `public/assets/demo-hero.png`, `demo-npc.png`, and
  `demo-enemy.png` are ready-to-load examples with an annotated guide in
  [docs/CHARACTERS.md](docs/CHARACTERS.md).
- **A tuning panel** — change gravity, jump height, acceleration, and more while
  playing; values persist until you reset them.
- **A level validator** — `npm run validate` catches ragged maps, unknown
  legend characters, spawns inside walls, and levels with no goal.
- **Tests** — unit tests for pure logic, plus Playwright smoke tests that boot
  the built game, play, complete a level, and start the next one.
- **An optional AI seam** — a small, unused-by-default client and a dev proxy
  for [FreeLLMAPI](https://freellmapi.co), a local OpenAI-compatible gateway.
  The base game never needs it, but the advanced challenge does.

---

## Add AI — the big judging advantage

**Projects that ship a real AI feature have a decisive edge in judging.**
Anyone can add a level or a sprite. A game whose levels, NPCs, or dialogue are
generated live by a model is doing something the other teams are not.

The kit is ready for it:

- `src/ai/client.ts` — a tiny, typed OpenAI-compatible client (`ask`,
  `askJson`, `askLines`) that returns `null` on every failure.
- `.env.example` — copy to `.env.local`; the base URL and key stay out of git.
- `vite.config.ts` — a `/llm` dev proxy so the browser can reach a local
  gateway without CORS.
- `registerLevel()` — register a generated `LevelDef` and start it immediately.
- `Npc.setLines()` — swap generated dialogue over hand-written fallback lines.

Start at **[docs/AI.md](docs/AI.md)**. It walks through setup, prompts,
validation, graceful offline fallback, and the three highest-scoring demos:
**dynamic levels, dynamic NPCs, and dynamic dialogue**.

> The rule that keeps this safe: the game must play perfectly with the gateway
> switched off. AI adds something; it never gates the main path.

---

## Project map

```
src/
  main.ts                 Phaser config + scene list
  types.ts                shared, Phaser-free data types
  ai/
    client.ts             optional OpenAI-compatible client (unused by default)
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, procedural art, animations
  content/                ← YOUR CONTENT LIVES HERE
    index.ts              object type registrations (enemies, NPCs, items)
    player.ts             hero spec + factory
  data/legend.ts          map-character → tile-kind rules
  entities/               Player, Enemy base, Walker, Coin, Npc, Goal, …
  levels/
    worlds.ts             the level list + runtime level registry
    world1/*.json         level data
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math, level validation
public/
  assets/                 ← YOUR CHARACTER ART GOES HERE
  audio/                  optional sound (challenge 11)
scripts/validate-levels.ts
tests/unit/               Vitest
tests/e2e/                Playwright smoke test
docs/                     the guides, starting with CHALLENGES.md
```

---

## Common tasks

| I want to…                | Do this                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| Draw a character          | Put art in `public/assets/`, load it, point a texture key at it          |
| Change the hero's look    | Draw a 256×32 sheet and point `PLAYER_SPEC.texture` at it                |
| Change how the hero moves | Subclass `Player` and return it from `createPlayer`                      |
| Add an NPC                | Add an object with `"type": "npc.keeper"` to a level, or register a type |
| Add an enemy              | Copy `Walker`, change its `tick()`, register one line                    |
| Add a level               | Copy `_template.json`, import it, add it to a world                      |
| Change the feel           | Press `~` and drag the numbers, then copy them into `config/physics.ts`  |
| Change the colours        | Edit `src/config/theme.ts` or add a theme                                |
| Add a collectible         | Register a type in `src/content/index.ts`                                |
| Add sound                 | Follow [CHALLENGES.md](docs/CHALLENGES.md#challenge-11--give-it-a-voice) |
| Generate content with AI  | Follow [docs/AI.md](docs/AI.md)                                          |

Full walkthroughs: **[docs/CHALLENGES.md](docs/CHALLENGES.md)**,
**[docs/CHARACTERS.md](docs/CHARACTERS.md)**,
**[docs/AI.md](docs/AI.md)**,
**[docs/EXTENDING.md](docs/EXTENDING.md)**,
**[docs/LEVEL_FORMAT.md](docs/LEVEL_FORMAT.md)**,
**[docs/TUNING.md](docs/TUNING.md)**,
**[docs/ASSETS.md](docs/ASSETS.md)**.

---

## Scripts

| Command             | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Vite dev server with hot reload                                    |
| `npm run build`     | Type-check, then build a static site into `dist/`                  |
| `npm run preview`   | Serve the production build locally                                 |
| `npm run typecheck` | `tsc --noEmit`                                                     |
| `npm test`          | Vitest unit tests                                                  |
| `npm run test:e2e`  | Playwright smoke test (run `npx playwright install chromium` once) |
| `npm run validate`  | Validate every level JSON                                          |
| `npm run format`    | Prettier everything                                                |

The quality gate is strict TypeScript, Prettier, Vitest, and the level
validator. ESLint is intentionally absent — fewer moving parts in a workshop.

---

## Deploying

The build uses `base: './'`, so it works from any path.

**Vercel:** import the repository, keep the defaults (`npm run build`, output
`dist`), deploy. No environment variables, no server, no rewrites.

If you add the optional AI track, keep the key out of the client bundle: point
`VITE_AI_BASE_URL` at a proxy you control (the dev server already proxies
`/llm`), or ship a tiny serverless function that forwards to your gateway.
Never commit `.env.local` or a real key.

**Anything else:** run `npm run build` and upload `dist/`. It is static files.

---

## Versions

- Phaser **3.90.0** — pinned on purpose: most Phaser tutorials and examples you
  will find during a workshop match this API.
- Vite 8, TypeScript 5.9, Vitest 5.

If you upgrade Phaser to 4.x, expect breaking changes across scenes and
physics. Do that after the workshop, not during it.

---

## A note for workshop hosts

Read [docs/CHALLENGES.md](docs/CHALLENGES.md) first. It is ordered from “change
a line” to “write a new mechanic”, with the cast, audio, and AI tracks at the
end. Each exercise names the one or two files involved.
`grep -rn "TODO(workshop)" src` lists the intended starting points.

Announce the **keep the name** rule before anyone opens an editor, and point
strong teams at [docs/AI.md](docs/AI.md) early — the AI track takes the most
time, and it is the one that separates a good entry from a winning one.
