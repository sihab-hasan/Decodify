# Decodify — Restore the Living Archive

**Decodify** is a complete, data-driven 2D platform adventure built with Phaser 3.90, TypeScript and Vite. Play as **KIP**, a small archive courier, and restore the Living Archive across three corrupted sectors while using Decode Dash, Memory Anchors and optional memory fragments to navigate the Fray.

The project is designed as a self-contained browser game: artwork and its ambient synth score are generated locally at runtime, so the core game has no required third-party asset downloads, API keys or external services.

## Game content

| World | Identity | Levels |
| --- | --- | --- |
| **Seed Archive** | Open meadow, signal grass, first enemies and dash discovery | 1-1 Awakening · 1-2 Signal Crossing · 1-3 First Gate · 1-4 Frayed Roots |
| **Voltage Vault** | Purple/copper machinery, rhythm hazards, shielded enemies and moving routes | 2-1 Pulse Chamber · 2-2 Split Circuit |
| **Broken Core** | Graphite/red endgame sector, combined enemy patterns and the final Warden | 3-1 Last Memory · 3-2 Core Warden |

Every level is authored as rectangular JSON data and registered through `src/levels/worlds.ts`. Each level has a goal and three optional memory fragments. Completing a level unlocks the next route and records the best score and shard count.

## Core features

- **KIP movement:** acceleration-based running, variable-height jump, coyote time, jump buffering, directional ground dash and one air dash.
- **Recovery:** three lives, Memory Anchor checkpoints and safe level restart behavior.
- **Enemy cast:** Rattlebit patrols, Needlewing flight, Shield Mite guard/stagger behavior, Fray Bulb rhythm hazards and the multi-hit Archive Warden.
- **Traversal:** springs, one-way platforms, moving platforms, coins, hidden memory fragments and optional routes.
- **Progression:** world-grouped level select, locked/unlocked routes, persistent best scores, shard counts, result ranks and next-level flow.
- **Presentation:** world-specific palettes, parallax environments, procedural pixel-art textures, player state animations, particles, transitions, boss health bar and synthesized music/SFX.
- **Accessibility:** keyboard and touch controls, persistent audio levels/mute and a reduced-effects setting.
- **Optional runtime AI:** context-aware Archive NPC dialogue with authored fallback lines. AI is never required to boot, play or complete the game.

## Requirements and quick start

- Node.js **22.12 or newer**
- npm (included with Node.js)

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`.

## Controls

| Action | Keyboard |
| --- | --- |
| Move | `A` / `D` or `←` / `→` |
| Jump | `Space`, `W`, `Z` or `↑` |
| Directional dash | `Shift` or `X` |
| Pause / resume | `Esc` or `P` |
| Restart current level | `R` |
| Level select: quick play | `1`–`8` |
| Level select: unlock all (QA shortcut) | `U` |
| Live physics tuning panel | `` ` `` (backtick) |
| Erase progress | Press `R` twice on the title screen |

Touch devices show on-screen movement, jump and dash controls automatically. The HUD pause control is also touch-accessible.

## Build and QA

```bash
npm run validate    # validate all shipped level JSON
npm run typecheck   # strict TypeScript check
npm test            # Vitest unit tests
npm run build       # typecheck + production Vite build
npm run check       # identity, secret scan, validate, typecheck, tests and build
npx playwright install chromium  # one-time browser install
npm run test:e2e    # Playwright browser smoke/mechanic tests
```

`npm run check` intentionally does not claim to replace manual playtesting. Before release, play every route with keyboard and touch, verify checkpoints and boss timing, inspect the browser console, and test the production build at desktop and mobile aspect ratios.

## Deploy

### Static hosting (AI fallback mode)

The production output is `dist/`. Deploy that folder to any static host. The Vite config uses a relative asset base, so the build can be hosted at a domain root or a subpath.

```bash
npm run build
npm run preview
```

Vercel, Netlify, GitHub Pages and other static hosts can serve the core game. If no server-side AI proxy is configured, Archive NPCs use their authored dialogue automatically.

### Vercel with optional AI dialogue

The repository includes a same-origin serverless proxy at `api/llm.ts` and a rewrite in `vercel.json`. Configure these as **server-side** Vercel environment variables:

- `FREELLMAPI_URL` — OpenAI-compatible provider base URL ending in `/v1`
- `FREELLMAPI_API_KEY` — provider key (keep private; never prefix it with `VITE_`)
- `VITE_AI_MODEL` — model/router name, if required by your provider

The browser calls `/llm/v1/chat/completions`; the serverless function attaches the private key. Local development uses the Vite `/llm` proxy with the same server-only variables in `.env.local`. See [docs/AI.md](docs/AI.md).

## Repository map

```text
src/
  ai/            OpenAI-compatible dialogue client
  config/        resolution, physics, world palettes
  content/       KIP spec and entity registrations
  core/          event bus, registry, generated textures, animation, parallax
  data/          tile legend
  entities/      player, enemies, hazards, collectibles and checkpoints
  levels/        world registry and eight JSON level maps
  scenes/        boot/title, level select, gameplay, HUD, pause, settings, result
  systems/       audio, game state, input, save, level construction, preferences
  ui/            buttons, touch controls and live tuning panel
  utils/         math and level validation
api/             Vercel server-side AI proxy
public/          optional sample art and audio guidance
scripts/         level validator and submission checks
tests/           Vitest unit tests and Playwright E2E tests
docs/             level format, tuning, assets, AI and extension references
```

## Credits and asset notes

- Game, character designs, level layouts and procedural visual/audio presentation are authored within this project.
- Runtime engine: [Phaser](https://phaser.io/) 3.90.
- Build tooling: TypeScript and Vite.
- No external music or sound-effect files are required; the score and cues are synthesized in the browser.

## Release checklist

- [ ] `npm run check` passes on a clean install.
- [ ] `npm run test:e2e` passes with Chromium installed.
- [ ] All eight levels have been manually completed on desktop.
- [ ] Touch controls and mobile portrait/landscape layouts have been checked.
- [ ] Audio mute/levels, reduced effects, pause, restart and saved progression have been checked after reload.
- [ ] AI-on and AI-off behavior have been demonstrated if the optional AI track is enabled.
- [ ] Record a 2–5 minute gameplay demo and capture the title, three worlds, a checkpoint and the Warden encounter.
