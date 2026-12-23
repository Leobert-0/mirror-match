# Project Overview

Read this before changing game requirements. This file defines the experience and scope. [Combat systems](combat-systems.md) specifies moment-to-moment rules. [Architecture](architecture.md) describes how to implement them. [Progress tracker](progress-tracker.md) records what has actually been verified.

---

## About the Project

An original, skill-based **2D 1v1 arena game** in which two heroes trade projectiles in real time. From the lower bank you can see the whole arena at once. Across a narrow channel, a rival runs along the opposite bank. An arrow swings left and right from your hero. You slide sideways to change where the shot will start and press a skill when the arrow points where you expect the rival to be. A moving obstacle can still cut across the shot halfway there.

The player controls **position and release timing**. The automatic sweep supplies direction. In an online match each player sees their own hero at the bottom. The first playable version pairs a human with a rule-based opponent on one computer.

**Intent.** Learn game development through small, working browser milestones. Leave a path to public cross-platform PvP. The working title is **Mirror Match — 2D River Duel**. Final branding remains open.

**Originality.** EZ Mirror Match 2 is a reference for timing and composition. Develop independent heroes, silhouettes, abilities, items, environments, interface, names, motion and sound. Keep reference images outside the shipped game. The [visual guide](../design.md) describes all three references without requiring the image files.

### How to read this set

| Label | Meaning |
|---|---|
| Confirmed | Required by the brief. A requirement can still be unbuilt. |
| Proposed | A reversible design or engineering choice to try and evaluate. |
| Future | Intended for a later phase. Its detailed rules can still be open. |
| Open | A decision with impact, a possible default and a decision point in the tracker. |
| Verified | Supported by a recorded check of an actual build. See the tracker for evidence. |

## The Player Challenge

A clear line now can be blocked by the time a shot reaches the river. A rival who keeps moving can run into a shot that looked wide at release. The player learns to read three motions at once — the rival, the sweeping arrow and the moving obstacle — while dodging return fire. Later hero kits and equipment should add choices with visible counterplay.

**Example exchange.** Your rival is running right. The obstacle is about to leave the middle of the river. You step left to dodge a return shot, let the arrow swing past the rival's current position, then fire into the gap ahead. If the rival reverses, you miss. If the obstacle is still in the way at crossing time, the bolt bursts against it. Otherwise a hit lowers the rival's health once.

---

## Users and Roles

| Role | Controls | Responsibility |
|---|---|---|
| Local player | Left, right, stop and activate a ready skill | Predict, dodge and time attacks. A mouse can navigate menus. |
| AI opponent | Same legal movement and cast requests | Provide a repeatable training opponent under the same rules. |
| Remote player, future | Same controls from their own lower-bank view | Compete in Classic or Ranked through a shared match authority. |

### Target platforms

- **First** — desktop browser on Windows, macOS and Linux. Open a web page and play without a separate installation. The offline duel needs no account or game server once assets have loaded. Offline page caching is a separate choice.
- **Next** — supported mobile browsers in landscape, simultaneous touch movement and casting, responsive safe areas and testing on physical devices.
- **Later** — installable Android app sharing the web game, with iOS under consideration. Browser and app players should be able to join the same online duel with compatible rules.

## The Duel

### Confirmed arena and controls

| Region | What the player sees | Gameplay consequence |
|---|---|---|
| Upper bank | Rival with a distinct silhouette and readable health | The rival can move horizontally within bounds. |
| Middle channel | Continuous strip of water, lava or another theme with a moving blocker | A shot can pass through open space. Contact with the obstacle intercepts an ordinary shot. |
| Lower bank | Local hero, visible sweep and available skill | Move horizontally to dodge or shift the launch point. Time a press to fire. |

The fixed camera keeps both movement ranges, the channel and the entire threat path visible. Neither hero crosses banks through ordinary movement. Every player sees their own hero below the opponent. The arena does not scroll, crop combat space or grow with a wider monitor.

The indicator sweeps automatically between adjustable angular limits at a constant angular speed and reverses at the ends. Aimed skills use the direction at launch. A mouse, stick or touch drag cannot steer the arrow. The projectile has its own travel speed.

### Game modes

| Mode | Earliest phase | Experience |
|---|---|---|
| Player vs AI | 1 | Local duel against a simple opponent. Improve its dodge and timing decisions in Phase 2. |
| Classic PvP | 4 | Casual online duel. Start with private room codes and readiness. Consider public pairing after direct matches are reliable. |
| Ranked PvP | 6 | Validated competitive results, matchmaking, rating, history and leaderboards after Classic and balance checks. |

### Heroes, maps and equipment

Phase 1 needs two distinguishable placeholders, one ordinary projectile ability shared by both and one predictable blocker. Grass with a river is a proposed first theme. Ice and water, volcanic rock and lava, desert winds or a magical current are later examples. Keep the same playable geometry when changing art.

Item 07 gives both training heroes a shared Bolt and one distinct second skill, Hammer for the knight and Dart for the mage. Cooldowns run independently. These kits are provisional. Three regular skills plus an ultimate is a proposal. The ability count, basic attacks and resources are open. Future items can alter stats or grant conditional effects. Select a hero, inspect skills and attributes, review compatible equipment and confirm a loadout before play. Ranked equipment needs an explicit fairness policy before competitive release.

---

## Pages

Screen IDs link the [interface rules](ui-rules.md) and [component registry](ui-registry.md). Several IDs can share a scene. The table describes planned screens. Item 08 offers two shield routes on the Player vs AI start screen, then Play opens G-01 through G-03. The seat switch remains available for testing. Mode selection and other menu destinations remain deferred.

| ID | Screen | First use | Purpose |
|---|---|---|---|
| M-01 | Main menu | Phase 1, minimal | Present Play and the current hero. Expand navigation only as destinations become available. |
| M-02 | Play | Phase 1, may share M-01 | Start Player vs AI. If Classic and Ranked appear early, label them unavailable. |
| M-03 | Settings | Phase 3 | Configure controls, volume, visuals and accessibility. Add language if supported. |
| M-04 | Heroes | Phase 5 | Browse, compare and select an available hero. |
| M-05 | Equipment | Phase 5 | Review inventory, equip or remove valid items and confirm a loadout. |
| M-06 | Shop | Phase 5 | Explain availability, ownership and approved unlock paths. |
| M-07 | Profile | Phase 5 | Show saved identity and available progression. |
| M-08 | Rankings | Phase 6 | Show validated standings and match history. |
| M-09 | Classic room | Phase 4 | Create or join by code, inspect participants and indicate readiness. |
| G-01 | Loading | Phase 1 | Communicate measured asset readiness and, later, room readiness. |
| G-02 | Arena | Phase 1 | Show countdown, combat, health, aim, skill availability and match status. |
| G-03 | Results | Phase 1 | Present the local outcome and valid next actions. |

## Navigation

From the main menu, Play leads to mode selection. The first version can combine these into one action. Return from a result to the menu or start a fresh duel. Later, selecting the hero panel opens Heroes and then Equipment. Settings, Profile and Shop return to the previous selection. Classic adds a room before loading. Ranked adds matchmaking and access to standings.

## Core User Flows

1. **Offline.** Choose a shield route and press Play for Player vs AI with predefined heroes and default stats. Prepare the arena, load required assets, position both heroes and the blocker, then enter countdown.
2. **Countdown.** Allow horizontal movement for both heroes and run the blocker. Reject attacks without damage or cooldown cost. A visible sweep during countdown is proposed.
3. **Active combat.** Fire, dodge and block. Reducing the opposing hero to zero health is the primary win condition. An active match timer and timeout are open.
4. **Finish.** Lock combat and finalize one result. Present **VICTORY** or **DEFEAT** from the local viewpoint. Keep exceptional results distinct. Offer Play Again or Main Menu. Later, support mutual rematch.
5. **Online extension.** Confirm a legal hero and loadout, join a room or match, then wait for both participants and authoritative readiness. Only the server starts the countdown and settles the result.

The results view can later include heroes, duration, damage dealt and received, successful hits and any validated reward or rank change. Omit unknown data.

## Data Architecture

Use plain TypeScript match state and validated definitions. Phaser draws the match. Local input and AI submit actions. Later a Colyseus room takes over authority and a backend can persist account data in PostgreSQL. The [technical plan](architecture.md) owns boundaries and data flow.

## Features In Scope for Phase 1

A desktop browser game using Phaser, TypeScript and Vite. One arena, two placeholders, horizontal movement, automatic aim, one projectile skill, one blocker, interception, health, damage, a moving countdown, a simple AI opponent, local results and a repeatable play loop.

## Features Out of Scope for Phase 1

Full hero kits, progression, inventory, shop, ratings, public matchmaking, accounts, production hosting, a native package and a database can wait. No requirement for advertisements, purchases, currencies or reward boxes. Large traversable maps, lane pushing, minion waves, towers and base destruction fall outside this duel design.

## Success Criteria

A new player can identify their hero, move during countdown, fire on the sweep after the start, tell a block from a miss, win or lose and start over. The same inputs under the same simulation conditions give consistent outcomes at different rendering rates. Verify using the [test plan](test-plan.md) and [build plan](build-plan.md). Smooth desktop play is the first performance goal. Consistent 60 FPS on supported mobile hardware is a longer-term target, separate from simulation frequency.
