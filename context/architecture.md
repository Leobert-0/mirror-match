# Architecture

Read before adding a module, dependency or source directory. The [project overview](project-overview.md) defines the product and [combat systems](combat-systems.md) defines its rules. See the [tracker](progress-tracker.md) for verified work. Later phases remain proposals.

---

## Stack

| Layer | Choice | Scope |
|---|---|---|
| Language | TypeScript with strict checking recommended | Shared simulation and client |
| Game client | Phaser | Rendering, scenes, animation, sound and input adapters |
| Web tooling | Vite, Node.js and npm | Local development and production web build |
| Supporting UI | HTML and CSS where useful | Accessible menus and settings alongside the game canvas |
| Workflow | VS Code, Git and GitHub preferred | Local edits, version control and review |
| Distribution | Static web host | After the local browser game works |
| Online host | Colyseus on Node.js with TypeScript | Phase 4, dedicated authoritative rooms |
| Persistence | PostgreSQL behind backend services | Phase 5 onward, subject to account design |
| App shell | Capacitor | Phase 7, Android first, possible iOS later |

## System Overview

Start with one browser project. Keep a TypeScript match simulation independent of rendering so an online room can eventually run the same rules. The offline controller owns the match clock. The client renders snapshots and turns user actions into requests. The AI submits the same kind of request from observations of the previous completed state.

| Flow | Input | Output |
|---|---|---|
| Prepare | Mode, validated definitions, seats and map | Starting match and initial positions |
| Control | Keyboard, later touch, or AI observation | Horizontal intent and fresh skill press |
| Simulate | Previous state, ordered actions and simulation step | New state and one-shot events |
| Present | State, events, local seat and available viewport | Arena, HUD, animation and sound |
| Finish | Single sealed outcome and local seat | Local result and available next actions |

### Folder structure and responsibilities

Proposed paths describe where to put work as it becomes necessary. Keep the first item small. A directory in this table does not imply an existing package.

| Path | Owns | Dependency rule |
|---|---|---|
| `src/main.ts` | Application assembly and configuration | Connect adapters to the selected match host |
| `src/core/` | State, match steps, movement, aim, projectile rules, collision and results | Plain TypeScript. No engine, DOM, storage, networking or device imports. |
| `src/content/` | Validated hero, ability, map, item and tuning data | Reference core shapes. Supply data to the host. |
| `src/ai/` | Rule-based decisions | Observe permitted state and return intentions. No mutation of the match. |
| `src/input/` | Bindings, pointer ownership and focus handling | Convert device activity to actions. No computed hits. |
| `src/client/` | Local controller, scene lifecycle, projection, rendering and audio | Read outputs, schedule local steps and manage presentation. |
| `src/ui/` | Menus, HUD, settings and token bindings | Render view data and emit user actions. |
| `tests/` | Repeatable rules, fixtures and browser scenarios | Run core checks without loading Phaser. |
| `src/network/`, later | Client protocol and interpolation | Reconcile against room state. Never award results. |
| `server/`, later | Room adapter, validation and backend services | Run shared rules. No dependency on browser rendering. |

Prefer extracting a shared package only when the second runtime actually needs it. Keep authoritative data free of asset imports so the server can load definitions without creating a canvas.

---

## System Boundaries

### One world and two local views

**Required.** Every player sees their own hero at the bottom while both observe one set of positions, trajectories, aim directions and collision events.

**Proposed transform.** Use a rectangle of width `W` and height `H`, origin at the top left, positive x right and positive y down. Seat A starts on the lower track and seat B on the upper track. Reflect only the vertical axis for B. Apply the same fit scale and offset after projection. Horizontal input remains screen-relative for both players.

| Quantity | A sees | B sees |
|---|---|---|
| Position or effect anchor | `(x, y)` | `(x, H − y)` |
| Direction or velocity | `(vx, vy)` | `(vx, −vy)` |
| Screen-right intent | Positive world x | Positive world x |
| Upper/lower labels | B above, A below | A above, B below |
| Winner | Compare winner ID to A | Compare winner ID to B |

Apply the transform to each world anchor once. Draw text, portraits, buttons and bars upright in screen space. Select sprite facing from the projected direction. Re-anchor an asymmetric sprite by its actual body center. Never reflect the entire UI. Collision and damage always use world coordinates.

With signed angles measured from the direction toward the opposite track, a proposed normalized world direction is `(sin θ, −cos θ)` for A and `(sin θ, cos θ)` for B. Store angles in radians. At zero both fire straight across. A positive angle points right from both local views. A projected projectile and guide must agree even at the turn.

### Fixed camera

Fit the entire world inside the safe gameplay rectangle. For available dimensions `w` and `h`, use a uniform scale `min(w/W, h/H)`, center the result and fill unused margins decoratively. Reserve control space before calculating fit. Resizing changes projection only. A wider device gains no additional travel distance or vision.

## Module Contract and Data Layer

These records specify responsibilities. Field names are proposals.

| Record | Fields or constraints |
|---|---|
| Match definition | Rules revision, arena, seats, starting loadouts, countdown duration, tuning and optional AI seed |
| Hero definition | Stable ID, maximum HP, motion speed, collision body and ordered skill IDs. Later add supported attributes and allowed equipment. |
| Ability definition | ID, targeting, release rule, projectile data, cooldown and effect descriptors. Separate optional cost, piercing and block policies. |
| Arena definition | World extents, tracks, valid spawns, width, channel, obstacle shape, path, direction and speed. Keep art keys outside collision rules. |
| Match state | Match ID, phase, step, start step, hero and blocker states, active shots, pending effects and sealed result if any |
| Hero state | Seat, position, health, sweep angle and sign, ready times, active statuses and modifiers |
| Projectile | Unique ID, owner, previous and current positions, direction, speed, collision size, damage, remaining travel and eligible targets |
| Action | Sequence, match, movement direction and pressed slot if any. Derive seat from the trusted controller or connection. |
| Event | Match, step, unique event ID, kind, source, target if any and world contact point |
| Item and loadout, later | Item ID, category, compatible slots, stat modifiers, passive rules, inventory instance IDs and selected hero |

Validate finite numbers, ordered bounds, legal directions, positive usable speeds, nonnegative costs, safe spawn positions and resolvable IDs before starting. Separate read-only definitions from per-duel state. Treat results as immutable after sealing.

---

## Match Engine

### Proposed timing

**Items 01–02.** `ArenaView` passes unsmoothed frame milliseconds to `src/client/fixed-clock.ts`. The accumulator retains fractional steps and counts whole steps dropped above the configured catch-up limit. Each step calls `stepDuel` in `src/core/duel.ts` with seconds, the controlled seat and horizontal intent. It moves that hero, advances both sweep angles and moves the blocker. The other hero stays in place. A seat switch clears held keys and changes the controller without resetting motion.

`createDuel` validates the trial settings in `src/content/training.ts` and creates fresh motion state. Both sweeps and the blocker share the same reflection rule with angular travel in radians and horizontal travel in world units. The local view uses `project` for positions and `projectDirection` for vectors.

**Item 03.** The fixture starts active. A fresh Space edge is consumed on the next fixed step. Clear pending input on blur, visibility change, shutdown or seat swap. After movement, `src/core/projectiles.ts` checks existing bolts against the previous and current poses, splitting at hero stops and shield turns. It clips travel to lifetime, range and world exit at the bolt center. The earliest valid contact consumes each shot. Only then can `stepDuel` sample the guide's `launchPose` and create a bolt for the next interval.

Each step returns events keyed by shot ID and kind. The scene reads every step even in a multi-step frame. Impact marks retain the world position of the bolt center and project again on seat changes. A new duel starts with full HP, no shots and ID 1. At zero HP the fixture clears remaining bolts and disallows casts.

**Item 04.** Preparation waits for Play. Loading waits for verified Phaser textures and successful initialization. Neither consumes game time. A loader failure offers Retry. Once ready, `ArenaView` supplies one call to `match.advance` per fixed step. `src/core/match.ts` derives durations and motion intervals from the same configured step rate. `advanceDuel` accepts actions for either or both seats in one interval. `stepDuel` remains a single-seat helper for lower-level fixtures.

The input adapter drops locked presses at capture. The simulation independently ignores attacks in every countdown interval, including the interval ending at the activation boundary. The first new press after activation can release at the next step. All existing hits in one step resolve before the match freezes a winner or draw and enters ending. Results preserve that same record. `localOutcome` projects it by viewing seat.

Play Again replaces the match and accumulator, clears input and impacts and retains the viewer. The scene reuses loaded textures and one set of listeners. Projectile graphics retire when the corresponding shots leave state. UI text and effect durations cannot advance phases.

**Item 05.** `src/client/training-match.ts` pairs the local input with the opposite seat's controller before calling `match.advance` once per step. `src/ai/opponent.ts` receives a read-only observation of the last completed step, the active flag, its launch pose, the rival position and the blocker x. Its output is the same `Action` type as player input. It cannot read the pending human action or write combat state. The shared simulation still validates phase, survival and actual release. Ending and results skip AI decisions.

The training controller owns the viewing seat. A swap hands the former player hero to a fresh AI controller while preserving match state. Replay creates a new training match, including fresh decision timing and patrol direction.

Use a fixed simulation step with an accumulator for elapsed foreground time. Keep the chosen duration configurable. Record durations and rates with explicit units. Rendering can interpolate between completed states. Keep the local arrow and projectile release on the same simulation sample. Never use an animation callback to authorize damage or a browser interval to decide a winner.

Cap catch-up work under overload, record the overrun and resynchronize presentation. In a room, the server remains authoritative. Test step duration, network send cadence and render performance independently.

**Item 06.** The offline controller in `ArenaView` owns window blur and document visibility. During countdown and active play, it clears the keyboard, suspends the fixed clock and shows Resume. The same guard applies when the arena finishes loading without focus. Pause preserves the current match phase, fractional step, in-flight shots and AI memory. Combat and seat requests are ignored while paused.

Resume clears input again and discards the first frame delta, which may include time away. The clock returns zero elapsed presentation time during pause and on that first frame, so impact marks also stay frozen. Results remain sealed and accessible. Scene shutdown and destruction share one cleanup path for scene, scale, browser and control listeners. Replay reuses the scene.

**Item 07.** `src/content/training.ts` composes the river map, two hero definitions, a catalog keyed by skill ID and the shared sweep. Map geometry, spawns and blocker bounds are checked against the selected bodies. `src/core/abilities.ts` validates the catalog, hero HP and ordered unique skill IDs, then creates per-seat arrays of ready steps. Each shot copies the selected projectile parameters and records its skill ID. Movement and contact use the individual hero's radius and speed.

An action carries movement and optionally one zero-based slot. The keyboard, tiles and AI consult `match.skillState`. The simulation rechecks the slot against the same completed step before accepting the cast. For a press at step N and cooldown C, release occurs on step N + 1. The next eligible press is at N + C, so releases are at least C steps apart. Check both heroes survived before writing the ready step or emitting a launch. The duel step stops on elimination. Only the ending interval advances afterward.

**Item 08.** Play selects one of the training arena definitions. `ArenaView` uses that definition for presentation, match creation and replay. The training controller supplies the same rules to each replacement AI after a seat swap. Its read-only observation now includes the shield pose and live shots from the previous completed step. The AI estimates candidate paths using the same pure horizontal projection, remaining flight and swept contact functions as the duel. Only the match consumes shots or writes damage. The AI still returns a horizontal intent and optional skill slot.

**Item 09.** [Combat feedback](../src/client/combat-feedback.ts) consumes each completed step once. Track launched IDs until resolution and play phase cues only on transitions. Replay replaces this consumer as shot IDs restart. Impact marks use projected world coordinates. Damage and miss labels follow their respective heroes. The scene reads HP and cooldowns directly from the match.

[Combat audio](../src/client/combat-audio.ts) owns one optional Web Audio context for the game. Attempt to unlock on a user gesture. Skip cues until running. Stop active voices on mute, interruption, replay and scene cleanup. Destroy the context with the game. Simulation never waits for audio.

**Item 10.** Each direction and skill uses [pointer capture](../src/input/pointer.ts) on an HTML button. Hold movement from pointer down. Submit a ready skill on release inside its original tile. Dragging out, cancellation or lost capture disarms that press. Ignore the subsequent pointer click and retain native keyboard activation. Combine held keyboard and pad directions before resolving opposite inputs to neutral. Both input paths use the same pending skill slot. Resize, interruption, seat change and replay clear held and pending input.

The settings dialog pauses live offline play through the existing interruption path. The [preferences adapter](../src/client/preferences.ts) validates the versioned local record before applying it. The panel edits a draft. Save updates the live bindings, effects level and display options even when storage is blocked. The scene reads the system and local motion preferences together. Touch layout reserves space before Phaser fits the field. Compact health plates and Miss labels share one projected anchor.

### Order within a step

1. If terminal, refuse further combat writes. Resolve readiness and the countdown boundary from the authoritative clock. Discard cast edges captured while disabled.
2. Consume freshly ordered actions. Retain the current movement direction until release. Advance bounded movement, blocker path and sweeps under the current phase rules. Retain paths for contact checks.
3. For the completed interval, advance existing shots to the earliest of impact, expiry, range limit or exit. Resolve valid effects once per shot according to its definition. Collect damage for the chosen simultaneous-hit policy.
4. If elimination occurred, finalize the result and suppress further launches. Otherwise validate fresh casts allowed at this boundary. Capture current origin and aim, spend any cost once and create shots. Start their travel in the next interval.
5. Publish a snapshot and identified presentation events. Discard or retire consumed bodies. Feedback cannot write back into the match.

Document any future change to movement versus release order with a regression fixture. At the first active boundary, accept only input captured after activation. An early countdown press never enters a deferred cast queue.

### Collision and obstacle movement

A proposed starting shape is a circle for each body. Compute the earliest contact of the projectile relative to the moving target over the same interval, using the sum of collision radii. Check initial overlap and zero relative velocity. If the blocker reverses or a hero reaches the end of a track midway, split the interval at that point. Reject contacts beyond the shot's valid travel. A straight line between the start and end of a reversing body can miss an interception.

Sort eligible contacts by time within the step. Resolve the first contact for an ordinary projectile, mark it consumed immediately, and remove it after processing. Break equal-time contacts consistently. Batch simultaneous eliminations as proposed in [combat systems](combat-systems.md). Test high speeds, grazing, simultaneous shots and repeated delivery.

## Client Architecture

- **Loading.** Prepare essential content and show real readiness. Handle failure and retry before countdown. A room waits for all required participants.
- **Input.** Keyboard movement and configurable skill presses are independent. Mouse and touch operate interfaces. Track each touch by ID so releasing one skill cannot cancel held movement. Clear inputs on blur, cancellation, scene shutdown and restart.
- **AI.** A local rule-based policy receives the same observable state and action gate as the human. Isolate reaction delay and randomness in the controller.
- **Presentation.** Read snapshots for continuous visuals and events for impact, block, audio and results. Deduplicate event IDs. Recycle transient objects when profiling justifies it. Clean up handlers and sounds before replay.
- **Settings.** Local preferences may persist with safe defaults and a recovery path. A storage failure must not block the duel.

---

## Sync and Backend

### Classic PvP in Phase 4

**Item 13 local trial.** [ClassicRoom](../server/ClassicRoom.ts) uses Colyseus private rooms with two seats and one in-memory match. The generated room ID doubles as the case-sensitive invitation code. The room checks the shared [protocol revision](../src/network/classic.ts) before joining. It binds each connection to a free seat. An open seat prevents readiness. A departure before countdown clears both confirmations. The browser offers Ready after its textures load. Two confirmations lock the room and publish step zero once.

The room runs the existing Full river simulation at 120 steps/s. It accepts a strictly increasing sequence, direction and optional slot per connection. It retains movement and consumes at most one eligible press per step. It sends full snapshots every two steps and on events and results. [Classic client](../src/network/classic-client.ts) sends changes and presents newer snapshots through the same HUD and projection as training. It runs no AI, simulation clock or seat swap. Settings, blur and portrait clear input while the room continues.

**Item 14.** The [round adapter](../server/classic-round.ts) owns input order and the shared match. Each message includes the room-local round number and the last displayed step. Reject older rounds, repeated sequences, regressing steps, future steps and observations older than 60 steps. Keep legal movement separate from a rejected cast. Check countdown and readiness at observation and acceptance, then use the actual release pose. Frames include each seat's latest processed sequence. Smooth rival travel over at most two steps and snap across events or discontinuities. No prediction or backdating.

**Item 15.** In `river-3`, renew held movement every 30 displayed steps. Stop after 120 server steps without renewal. A drop immediately clears movement, any pending cast and both rematch votes. Reserve that session for 10 seconds while the simulation continues. After Colyseus validates the reconnect token, bind the replacement connection to the same seat and send a complete snapshot without old events. Keep sequence numbers across reconnect. Clear local controls, interpolation and effects, and track live projectile IDs for future impacts.

After results, accept one vote per present seat for the current round. Both votes trigger a new match in the same locked room with the next round number and fresh input sequences. Explicit leave or expiry before a sealed result closes the room without a winner. The client retains any sealed outcome it already received if the server disappears. There is no durable match storage.

1. Create or join a private room by code. Bind each connection to a seat. Validate protocol, content revision and chosen hero before readiness.
2. Announce the authoritative start step and current clock. Synchronize countdown, motion, aim, projectiles, blocker and health for both players. Never run competing start timers.
3. Accept sequenced actions only for the sender's active match. Reject stale, duplicate, malformed, excessive or illegal actions. The room computes movement, aim, cooldowns, collision, health, statuses and result.
4. Send state with step and last processed input sequence. Interpolate remote movement. If latency warrants local prediction, replay only pending actions after correction. Keep provisional feedback distinguishable. A predicted hit cannot settle health or results.
5. On reconnect, verify identity and match, replace stale state from a complete snapshot and discard obsolete inputs and events. Decide grace, inactivity and exit rules before public play. A client cannot pause a shared room.
6. Seal one result and provide the same match outcome to both participants. A mutual rematch creates a fresh match ID and resets simulation state.

**Timing risk.** Latency can move the sweep between a local press and server acceptance. Begin by measuring server-step release versus displayed direction under realistic delay. Record the chosen input window and correction policy before competitive testing. Never accept a client-supplied firing angle.

### Progression and Ranked

The backend owns profiles, inventories, ownership, unlocks, loadouts, match records, ratings and history. Use a validation service before starting a match. Store the accepted rules revision with the result. Plan a transaction with a unique settlement key per match and participant so retries cannot duplicate rewards or rank changes. Display pending status when persistence is uncertain. The game client never connects directly to PostgreSQL.

### Security, privacy and environment

Use protected transport, validated sessions, room authorization, message limits and server-side checks when online features begin. Keep secrets and database credentials on the server. Treat all client build configuration as public. Minimize logs and avoid identifiers or credentials in diagnostics. No authentication, database, remote services or secret values are required in Phase 1.

## Mobile App Architecture

Reuse the web build and rules through a proposed Capacitor wrapper. Keep lifecycle handling, safe areas, audio activation and platform-specific controls at the edge. Test backgrounding, orientation changes, interruption and resumption on Android. Evaluate iOS separately after the web experience is stable.

## Testing Strategy and Invariants

Use [test-plan.md](test-plan.md) for fixtures and [code-standards.md](code-standards.md) for review criteria. One match has one clock, one authoritative state and one sealed result. Both seats see themselves below. Frame rendering never changes combat. Content, controllers and visual themes all respect the same rules.
