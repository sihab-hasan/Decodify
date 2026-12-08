# Decodify — Best Production Plan

## Decision

Build **Decodify** as a polished, complete 2D platform adventure named for the
Decode December Hackathon. The premium target is achievable only if quality,
playability, technical reliability and a memorable identity are prioritized over
feature quantity.

### Chosen direction

- **Protagonist:** KIP, a small courier that restores the Living Archive.
- **World:** the Archive is a machine that stores memories as playable sectors.
- **Conflict:** The Fray rewrites paths and inhabitants.
- **Primary mechanic:** Decode Dash — a directional, grounded and one-air-dash
  movement ability.
- **Second mechanic:** Memory Anchors — reliable checkpoints and respawn points.
- **Structure:** one world for introduction, one for mastery and a short final
  archive sequence.
- **Scope:** six polished normal levels plus one optional AI challenge.
- **AI:** context-aware Archive NPC dialogue is the preferred feature; generated
  dialogue is secondary to the authored fallback.

Do not expand to large procedural systems, multiplayer, inventory, crafting,
multiple weapons or additional worlds until the complete submission is stable.

---


## Implementation pass status — 2026-12-08

The current working tree now includes the following implementation work while preserving the Phaser 3.90 / TypeScript / Vite architecture:

- All eight authored levels are retained and registered across Seed Archive, Voltage Vault and Broken Core.
- World-specific palettes and tile tints are defined for meadow, voltage and core sectors.
- Three memory fragments are placed in every level; collection, score, result rank and best-shard records are wired into the run flow.
- Collected pickups persist through checkpoint scene restarts, while a manual level restart clears level-local pickups and score. Activated Memory Anchors are visually restored after respawn.
- KIP has dedicated dash, landing and death frames plus a respawn fade; a reusable dash-trail emitter, stomp/coin/checkpoint effects and reduced-effects preference are included.
- Needlewing telegraphing, Shield Mite stagger feedback and the Archive Warden charge/vulnerable presentation are included. The Warden has a HUD health bar.
- Title credits, persistent mute, grouped level select, completion/shard status, settings, control guide and reduced-effects toggle are included.
- Procedural title/world/victory/game-over music and gameplay cues are synthesized at runtime; no external audio file is required.
- Archive NPC dialogue receives level/theme/hazard/progress/fragment context, runs asynchronously, retries at most once, validates three short lines and keeps authored fallback dialogue.
- Private AI credentials are read by the local Vite proxy or Vercel serverless proxy; no `VITE_` API-key variable is used.
- README, asset/level/AI documentation, Vercel deployment configuration and additional unit/E2E coverage have been updated.

### Verification status

- [x] Python structural audit: all eight level JSON files have rectangular maps, valid object bounds, one goal and three fragments each; no fragment is embedded in a blocking tile.
- [x] TypeScript syntax transpilation: 62 TypeScript files produced zero syntax diagnostics.
- [ ] `npm ci`, `npm run check`, production build and Playwright tests have **not** completed in this environment. `npm ci` timed out because npm registry DNS requests returned `EAI_AGAIN`; dependencies were therefore unavailable.
- [ ] Manual browser playtesting, mobile device checks, AI-on demonstration and the 2–5 minute gameplay recording remain release tasks.

Do not treat the unchecked quality gates below as passed until they are run on a machine with dependencies installed and the game is manually played.

---

## 1. Repository baseline

The repository is a Phaser 3.90, TypeScript and Vite platformer with a JSON
level system, entity registry, Arcade Physics, scene system, save manager,
event bus, unit tests and Playwright smoke tests.

### Confirmed existing features

- Two JSON levels
- Variable-height jumping
- Coyote time and jump buffering
- Coins, stompable enemies, spikes, springs and moving platforms
- NPC dialogue
- Three lives
- Level unlock and personal best saves
- Level select, pause and result scenes
- Live physics tuning
- Touch controls
- Runtime AI client and Vite proxy seams
- Level validation, Vitest and Playwright

### Completed before this roadmap

The following work is already implemented and verified:

- [x] Level score separated from cumulative run score
- [x] Personal best records level-specific score
- [x] Deterministic coin bob timing
- [x] Directional dash for keyboard and touch
- [x] Air-dash availability
- [x] Dash tuning and HUD readiness state
- [x] Archive-oriented title and level identity
- [x] KIP and Rattlebit palette direction
- [x] Unit tests and browser dash test
- [x] Seed Archive levels 1-1 through 1-4
- [x] Needlewing and Fray Bulb enemy implementations
- [x] Memory Anchor checkpoint implementation
- [x] Shield Mite guarded and staggered implementation
- [x] Voltage Vault levels 2-1 Pulse Chamber and 2-2 Split Circuit
- [x] Broken Core level 3-1 Last Memory
- [x] Broken Core level 3-2 Core Warden
- [x] Archive Warden encounter
- [x] Settings scene with persisted audio volumes and mute
- [x] Optional AudioManager with missing-file fallback
- [x] Runtime context-aware Archive NPC dialogue with authored fallback
- [x] Player landing squash state
- [x] Goal and Memory Anchor activation presentation
- [x] Result scene fade presentation

Never revert these working foundation changes.

### Still unresolved

- [ ] Verify the gameplay impact of dash values by real play
- [x] Add landing, dash and death game feel
- [x] Replace remaining starter/workshop wording outside the title
- [x] Create the final Broken Core levels
- [ ] Complete enemy behavioral visual polish
- [x] Add title, menu and settings presentation
- [x] Add audio and persistent settings
- [ ] Add a validated runtime AI feature
- [ ] Expand E2E coverage to real mechanic traversal
- [ ] Produce the README, credits and demo

---

## 2. Quality gates

No phase is complete until it passes applicable gates.

### Automated gate

```bash
npm run validate
npm run typecheck
npm test
npm run test:e2e
npm run build
npm run check
```

Run `npm run check` after each implementation phase. It must preserve:

- The official `Decodify` name
- No hardcoded API keys
- Valid rectangular JSON levels
- TypeScript correctness
- Passing unit tests
- A successful production build

### Gameplay gate

Before any mechanic is marked complete:

- It works with keyboard
- It works with touch when applicable
- It is understandable without developer assistance
- It can be disabled or fall back safely
- It has no object-lifecycle leak
- It does not reduce platforming readability
- It passes an actual browser or manual playtest

### Submission gate

The final build is complete only when:

- [ ] Every level is reachable and completable
- [ ] No known console error or unhandled promise remains
- [ ] No missing texture or audio path remains
- [ ] Pause, restart, quit and resume are reliable
- [ ] Save and unlock behavior is correct
- [ ] AI failure never prevents normal gameplay
- [ ] README and credits are complete
- [ ] A 2–5 minute demo shows real gameplay

---

## 3. Scoring strategy

Optimize work in this order:

1. **Gameplay and Fun — 30%**
2. **Technical Execution — 25%**
3. **Creativity and Identity — 25%**
4. **Craft and Polish — 20%**
5. **Runtime AI Bonus — up to 15%**

The minimum winning strategy is a fully polished six-level game with excellent
controls and no broken submissions. AI is valuable only after core gameplay,
levels and presentation are complete.

---

## 4. Creative direction

### KIP

KIP is a compact repair courier with a teal shell, amber signal lamp and coral
scarf. The silhouette must remain readable at 32-pixel scale.

Required states:

- Idle
- Run
- Jump
- Fall
- Dash
- Land
- Hurt
- Death
- Respawn

### Seed Archive

Purpose: accessible introduction and first identity pass.

- Meadow/blue palette
- Grass, dirt and signal infrastructure
- Walker/Rattlebit enemies
- Jumping and stomp teaching
- Dash discovery
- One optional coin route

### Voltage Vault

Purpose: mastery of dash and moving-platform traversal.

- Purple/copper palette
- Faster hazards
- Moving and disappearing route elements
- Dash gates
- Flying enemy
- Shielded enemy
- Strong vertical sequences

### Broken Core

Purpose: combination challenge and finale.

- Dark graphite, white and red palette
- Rhythm hazards
- Combined enemy formations
- Final Warden encounter
- Environmental restoration sequence

---

## 5. Phase plan

## Phase 3 — Playable content foundation

### Objective

Create a complete, replayable Seed Archive and remove any remaining tutorial
identity.

### Deliverables

- Rename remaining starter-facing copy
- Redesign 1-1 as **Awakening**
- Redesign 1-2 as **Signal Crossing**
- Add 1-3 **First Gate**
- Add 1-4 **Frayed Roots**
- Add a clear enemy and hazard language
- Introduce dash in 1-3 through a designed opening, not text-only instruction
- Ensure every level has exactly one goal
- Keep a safe recovery route around every major hazard

### Level requirements

Every level must include:

- A visible starting position
- A readable main route
- One taught mechanic
- One developed mechanic
- One combined challenge
- A forgiving ending
- A 20–40 second first-time traversal target
- Optional memory fragments
- One authored hint maximum

### Acceptance

- [ ] All four Seed levels finish without developer help
- [ ] Dash gaps are fair with the committed physics values
- [ ] No spring or platform sequence requires trial beyond a 1–2 attempt
- [ ] Coins never force unsafe movement
- [ ] Existing 1-1 and 1-2 content no longer read as starter examples
- [ ] Level validation passes

---

## Phase 4 — Character and enemy cast

### Objective

Replace anonymous hazards and recolored enemies with behaviorally distinct
characters that remain readable and reusable.

### Priority enemy cast

#### Rattlebit

- Ground patrol
- Turns at walls and ledges
- One stomp hit
- Orange or coral shell
- 100 base points

#### Needlewing

- Slow fixed-route flight
- Telegraph by a held pose
- One dash or stomp defeat rule
- Strong upward and downward silhouette
- 150 points

#### Fray Bulb

- Stationary rhythmic hazard
- Visible warning state
- Active collision window
- Safe inactive state
- No surprise one-frame damage

#### Shield Mite

- Ground or low-platform enemy
- Protectively blocks front contact
- Dash from either rear or stagger opens it
- Two-state visual shield
- 200 points

### Technical rules

- Reuse `Enemy`
- Join `scene.groups.enemies`
- Set body size and offset explicitly
- Register through `src/content/index.ts`
- Use JSON object types only
- Add kill and reset behavior
- No enemy-specific scene-class logic

### Acceptance

- [ ] Every enemy has a unique readable silhouette
- [ ] Every behavior is known from motion or shape
- [ ] Every enemy can be stomped or defeated fairly
- [ ] No collision gap lets the player pass through or beneath it
- [ ] E2E or unit coverage covers registration and group behavior

---

## Phase 5 — Memory Anchors and progression

### Objective

Make failure recoverable and progression meaningful without adding a web-like
inventory or economy.

### Memory Anchors

- One checkpoint per difficult sequence
- Saved respawn point for the current level
- Brief activation flash
- Activated state remains visible
- Restarting or selecting a level clears stale checkpoint state
- Reaching an anchor does not replenish excessive lives

### Rewards

- Coins restore 10 points
- Optional memory fragments mark complete exploration
- Level best saves coins and level score
- Result screen shows rank, score and fragments
- Unlock after a valid level completion

### Acceptance

- [ ] Checkpoint respawn uses a real safe position
- [ ] Death after activation returns to the correct anchor
- [ ] Restart resets all level-local counters
- [ ] `GameState` never leaks level score across levels
- [ ] Save migration preserves old saves
- [ ] Unit tests cover checkpoint/reset behavior

---

## Phase 6 — World and level production

### Objective

Ship two finished mastery levels and one final challenge.

### Recommended levels

| ID | Name | Purpose |
| --- | --- | --- |
| 2-1 | Pulse Chamber | Introduce dash gates and rhythmic hazards |
| 2-2 | Split Circuit | Combine dash, flying enemies and moving platforms |
| 3-1 | Last Memory | Combine every mechanic |
| 3-2 | Core Warden | Final traversal and Warden sequence |

### Level authoring rules

- Add source JSON beside existing world files
- Register each level in `worlds.ts`
- Reuse entities
- Keep `TUNING` unchanged during level authoring unless a systematic test
  proves it is wrong
- Do not hardcode per-level logic in `GameScene`
- Run validator after every map change
- Test every route manually

### Acceptance

- [ ] 1-1 through 3-2 are completable
- [ ] Difficulty rises gradually
- [ ] No one mechanic is introduced and abandoned
- [ ] Warden encounter remains fair and readable
- [ ] Optional routes do not require unusual pixel-perfect movement

---

## Phase 7 — UI, settings and accessibility

### Objective

Create a cohesive game interface with keyboard, mouse and touch support.

### Title

- Decodify logo treatment
- Primary Play action
- Level routes
- Settings
- Credits
- Persistent mute control
- No generic dashboard layout

### Level select

- World grouping
- Locked and unlocked states
- Completion status
- Level best score
- Memory fragment status
- Keyboard and pointer navigation

### Gameplay HUD

Show only:

- Lives
- Coins
- Score
- Dash availability
- Optional objective
- Optional fragment count

### Pause and result

- Resume
- Restart
- Settings
- Quit to level select
- Next level
- Retry
- Level select
- Clear best-score feedback

### Settings

- Music volume
- SFX volume
- Master mute
- Control guide
- Reduced effects
- Persist values safely

### Acceptance

- [ ] Touch targets remain usable
- [ ] HUD never obscures major hazards
- [ ] Canvas scaling remains legible
- [ ] Pause state is frozen consistently
- [ ] Menu navigation works from keyboard
- [ ] Settings survive reload

---

## Phase 8 — Craft, animation and audio

### Objective

Make every important interaction readable and satisfying.

### Animation

- Player idle, run, jump, fall, land, dash, hurt and death
- Enemy movement, anticipation, damage and defeat
- Coin collection
- Goal activation
- Memory Anchor activation
- Platform, spring and hazard telegraphs
- Restrained screen transitions and camera movement

### Effects

- Coin particles
- Dash trail
- Stomp puff
- Damage flash
- Spring squash
- Goal restoration pulse
- Small camera impact

### Audio

- Jump
- Landing
- Dash
- Coin
- Spring
- Enemy defeat
- Damage
- Checkpoint
- UI
- Goal
- Game over
- Title, gameplay and victory music

### Audio engineering

- Start only after a user gesture
- Provide master, music and SFX controls
- Guard every missing audio call
- Stop or route gameplay music cleanly on scene transition
- Avoid overlapping excessive SFX

### Acceptance

- [ ] Feedback never obscures gameplay
- [ ] Effects are not random or purely decorative
- [ ] No audio file is required for boot or completion
- [ ] Missing audio produces no console error
- [ ] Mute state is persistent

---

## Phase 9 — Runtime AI

### Objective

Add one useful, controlled Archive NPC dialogue feature.

### Context

Ask `askLines` only for:

- NPC role
- Current level
- Theme
- Nearby hazard
- Player progress
- Memory fragment count

### Constraints

- Authored fallback is mandatory
- Maximum three lines
- Maximum 12 words per line
- Apply results only if the NPC and scene are active
- Request asynchronously
- Never call the model inside `update()`
- Retry once at most
- Validate output before replacing authored lines
- Never expose a private key in browser-visible variables

### Failure behavior

Normal gameplay must continue for:

- Offline gateway
- Missing key
- Timeout
- Rate limit
- Invalid JSON
- Wrong shape
- Scene change during response

### Demonstration

Record:

- AI dialogue replacing authored fallback
- The AI gateway disabled
- Authored dialogue remaining available
- Gameplay continuing without network access

### Acceptance

- [ ] AI feature is discoverable within 10 seconds
- [ ] No model call blocks movement
- [ ] Generated lines are short and readable
- [ ] Offline fallback is identical to normal gameplay
- [ ] No key exists in source or git

---

## Phase 10 — QA and submission

### Automated coverage

Add:

- Dash cooldown and air-dash unit tests
- Score reset unit tests
- Save migration tests
- Enemy registration tests
- Memory Anchor tests
- Boot and title E2E tests
- Movement and dash E2E tests
- Pause, restart and quit tests
- Complete-level tests
- Unlock and save tests
- Touch-control tests
- Missing-audio tests
- AI success/failure tests

### Manual matrix

Test:

- Desktop keyboard
- Touch controls
- Mouse menus
- Mobile aspect ratios
- Window blur
- Variable jump height
- Dash
- Stomp
- Springs
- Moving platforms
- Every enemy
- Every checkpoint
- Pause
- Restart
- Game over
- Retry
- Next level
- Save persistence
- Audio mute
- AI success
- AI failure

### Browser matrix

- Chromium
- 960×540
- Mobile portrait
- Mobile landscape
- Low or interrupted network
- Dev with AI gateway
- Production build
- Dev or test with AI gateway disabled

### Submission

Update README with:

- Premise
- Controls
- Mechanics
- Levels
- AI behavior
- Offline fallback
- Technical stack
- Setup
- Testing
- Asset credits
- Short change summary

Create:

- 2–5 minute gameplay recording
- Title and identity capture
- Real gameplay capture
- AI success capture
- AI offline capture
- Final screenshot set

---

## 6. Implementation priority

### P0 — Must ship

1. Stable dash feel
2. Four valid Seed levels
3. Rattlebit and Fray Bulb behavior
4. Memory Anchors
5. Level select and HUD identity
6. Two mastery levels
7. Final level
8. Audio and settings
9. Submission QA

### P1 — Strong bonus

1. Needlewing enemy
2. Shield Mite enemy
3. Context-aware NPC dialogue
4. Optional route rewards
5. Completion rank and fragments

### P2 — Only after P0

1. Additional AI generated level
2. Ninth level
3. Additional world
4. Advanced shaders or high-resolution art
5. Boss sub-system expansion

---

## 7. Stop conditions

Stop and report a scope issue rather than implement if:

- A mechanic breaks existing movement
- A level requires impossible or untested physics
- AI is only cosmetic
- A generated asset or effect creates missing-texture/console risk
- The scope would cause `npm run check` to fail
- A feature cannot be covered by focused tests
- Audio or art licensing is unverified

---

## 8. Working rules

1. Inspect before refactor.
2. Preserve working scenes and systems.
3. Data first; no per-level logic in scene classes.
4. Use the entity registry.
5. Do not add dependencies for small problems.
6. Avoid update-loop allocations.
7. Clean up tweens, listeners and scene objects.
8. Test continuously.
9. Never claim unperformed tests passed.
10. Keep the project runnable after every wave.
11. Never commit secrets.
12. Do not commit or push unless explicitly requested.
