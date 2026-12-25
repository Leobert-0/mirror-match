# Build Plan

Each numbered item is a reviewable unit of work. Check the [tracker](progress-tracker.md) for status, [test plan](test-plan.md) for expected evidence and [code standards](code-standards.md) for the Definition of Done. The seven phases are a suggested sequence. They carry no deadlines.

---

## Core Principle

Make one part of the duel playable or observable at a time. Use simple original shapes to test real rules. Complete a local match before adding an online room, progression or a native shell. Record temporary tuning as provisional.

## Phase Overview

| Phase | Name | Items | Outcome |
|---|---|---|---|
| 1 | Browser-based core prototype | 01–06 | One repeatable desktop duel against AI |
| 2 | Improved combat systems | 07–09 | Reusable skills, cooldowns, better AI and clear feedback |
| 3 | Cross-platform improvements | 10–12 | Responsive touch and desktop web game |
| 4 | Online Classic PvP | 13–15 | Two clients share an authoritative private duel |
| 5 | Progression and content | 16–18 | Persistent profiles, original heroes, equipment and themes |
| 6 | Ranked multiplayer | 19–20 | Competitive matches with validated settlement |
| 7 | App packaging and release preparation | 21–22 | Tested Android package and release readiness |

## Phase Checkpoints

| Phase | Demonstrate before moving on |
|---|---|
| 1 | Play from start to result, demonstrate a miss, a block and a hit, then play again without reloading. |
| 2 | Change a skill definition without rewriting the duel. Repeated presses cannot bypass cooldown. |
| 3 | Hold movement while casting on a phone. Compare the same arena and outcomes in a desktop browser. |
| 4 | Join from two clients, see oneself below on both, agree on one impact and winner, then agree to rematch. |
| 5 | Reopen a profile, select a valid owned loadout and start a duel on another theme with equivalent geometry. |
| 6 | Settle a ranked result once, including under a repeated delivery. Show matching history and standings. |
| 7 | Complete a browser-to-app match and recover cleanly from an app interruption under the agreed policy. |

---

## Phase 1 — Browser-Based Core Prototype

### 01 Fixed arena and horizontal movement

**UI.** Render one landscape arena with two distinct placeholder heroes, opposing banks and an open central strip. Use a fixed full view. The local hero starts below.

**Logic.** Start a minimal Phaser, TypeScript and Vite project with npm. Represent both positions in plain TypeScript. Translate keyboard input to left, right and stop. Clamp the local hero body and fit the world on resize. Provide a fixture for switching the viewing seat. Leave the rival stationary for this item.

**Done when** both endpoints are reachable without leaving the track, both banks stay visible on resize and a seat switch puts the viewed hero below without changing world state. Check T01–T03 using an off-center test marker for the direction check until item 03 adds a projectile. No online services, menu framework or polished assets are needed.

### 02 Sweep and moving blocker

**UI.** Attach a clear arrow to the local launch point. Draw one visible obstacle crossing the middle.

**Logic.** Add configurable angular bounds and rate to both heroes. Reflect at endpoints with remaining travel preserved. Move the blocker independently using the same clock. Use provisional tuning from Q01–Q03 in the [decision log](progress-tracker.md).

**Done when** neither movement nor changing frame rate resets or eases the sweep. Show a blocker reversal and correct guide direction from both seats. Check T04 and T18.

### 03 One projectile and three outcomes

**UI.** Show a skill hint, a distinct projectile, HP, a clear hit and a different block cue.

**Logic.** In an active-state fixture, launch an ordinary shot from the current anchor and direction. Resolve relative motion, expiry and earliest collision. Consume the shot on a valid block or hit. Start with provisional health and damage.

**Done when** a clear shot damages once, an intercepted shot cannot hurt the hero behind it, and a miss retires quietly. Check T05–T08 and T19, then repeat T03 with a live angled shot.

### 04 Countdown, results and reset

**UI.** Connect a minimal Play action, honest loading state, visible countdown, ready skill, result and replay. Use a controlled second seat in tests.

**Logic.** Drive preparation, loading, countdown, active, ending and results from one clock. Allow movement throughout countdown. Reject early attacks, seal a result once and reset the complete match on replay. Record provisional double-elimination behavior.

**Done when** an early press cannot leak into combat, the first legal press works, each seat gets its correct result and a replay starts cleanly. Check T09–T13 and T20 using the controllers and state available in this item. Repeat the reset case after introducing AI and cooldowns.

### 05 Rule-based opponent

**UI.** Show an identifiable opponent whose movement and launches can be read. The duel starts with Player vs AI.

**Logic.** Use observations to strafe, time a shot and respect the obstacle. Run both controllers through the same validation. Keep reaction and error parameters adjustable.

**Done when** the AI moves during countdown, can defeat an idle player and can be beaten with legal attacks. Verify T14 and repeat T09–T13 against the bot.

### 06 Repeatable browser duel

**UI.** Check controls, identity, overlays, readable outcomes, restart and recovery after tab changes.

**Logic.** Clear held input, handle visibility changes, remove stale event listeners and run the desktop build from a clean start. Record real command outputs and the browser matrix.

**Done when** T01–T14, T16 on desktop and T18–T21 pass for Phase 1 behavior. Defer T15 to the cooldown phase and T17 to multiplayer. Demonstrate both terminal outcomes. Record unresolved tuning without claiming final balance.

---

## Phase 2 — Improved Combat Systems

| Item | Scope and dependency | Done when |
|---|---|---|
| 07 | Extract reusable hero attributes, ability and map definitions from the working duel. Add multiple abilities and cooldowns. | Different kits use shared rules. Invalid data is rejected. T15 passes for human and AI. |
| 08 | Improve AI decisions, projectile avoidance and configurable blocker behavior. | Repeatable scenarios show a dodge attempt, timed attack and valid behavior at both limits. |
| 09 | Improve health, cooldown and status feedback, effects, animation, sound and core regression coverage. | Hits, blocks, misses and availability remain clear with reduced motion and muted audio. T22 passes. |

## Phase 3 — Cross-Platform Improvements

**Order change, 2026-12-25.** Defer remaining items 10–12 and the physical phone checkpoint at the project owner's request. Phase 4 starts from the desktop duel and the existing controls. Private rooms can run locally before deployment. Resume the deferred checks before claiming mobile or hosted support.

| Item | Scope and dependency | Done when |
|---|---|---|
| 10 | Refine bindings, settings, pointer ownership, responsive layout and multitouch. | T16 and T23 pass on desktop and physical mobile browsers. |
| 11 | Profile rendering, collision work, resource use, loading, battery and sustained performance. Optimize observed bottlenecks. | Record frame pacing and hardware limits. Rendering changes leave T06 intact. |
| 12 | Verify the production web build on a static host after deployment is authorized. | Clean page load, asset paths, reload, recovery and a complete duel work on supported targets. |

## Phase 4 — Online Classic PvP

| Item | Scope and dependency | Done when |
|---|---|---|
| 13 | Run the shared simulation in a Colyseus room. Create and join by private code with ready checks. | Two compatible clients enter one countdown. A third participant cannot take an occupied seat. |
| 14 | Validate actions server-side, synchronize state, project both views and measure latency. | T17 and T24 pass. The room alone resolves contacts and the result. |
| 15 | Define leave, disconnect, inactivity, rejoin and interruption policies. Add mutual rematch. | T25 passes without stale shots or invented wins. Assess public pairing only after room reliability. |

## Phase 5 — Progression and Content

| Item | Scope and dependency | Done when |
|---|---|---|
| 16 | Define identity requirements, server-owned profiles and persistent inventory with PostgreSQL. | Valid profiles reload, unauthorized writes fail and a storage failure is recoverable. |
| 17 | Introduce original heroes, abilities, selection, shop, approved unlocks and equipment handling. | T26 passes. Both clients start from the accepted loadout. |
| 18 | Expand map themes and review kit balance. | Arena geometry, timing and legibility survive a theme swap. Repeat T01–T08 and T22. |

## Phase 6 — Ranked Multiplayer

| Item | Scope and dependency | Done when |
|---|---|---|
| 19 | After stable Classic matches, adopt ranking, matchmaking, competitive item and abandonment rules. Strengthen abuse checks. | Controlled matchups enter under the chosen rules. Invalid data and ineligible loadouts are rejected. |
| 20 | Apply official ratings, history and leaderboards. | T27 passes. Interrupted and duplicate settlements follow the approved policy. |

## Phase 7 — App Packaging and Release Preparation

| Item | Scope and dependency | Done when |
|---|---|---|
| 21 | Package the web build for Android with Capacitor. A packaging trial may move earlier after mobile web stability. | T28 passes for available modes on a physical device. Require live cross-play evidence before promising it. |
| 22 | Broaden playtesting, refine onboarding, optimize releases and plan monitoring and maintenance. Evaluate iOS separately. | Record the tested device matrix, outstanding limitations, recovery process and release decision. |

## Feature Count

22 proposed work items across seven phases. The [progress tracker](progress-tracker.md) owns completion counts. Reordering items requires updating their dependencies and current status together.
