# Progress Tracker

Update after each [build-plan item](build-plan.md). Keep evidence separate from requirements and proposals. This is the home of the decision log and the next action.

---

## Current Status

| Field | Status |
|---|---|
| Current phase | Phase 4 private Classic PvP verified locally |
| Last completed | 15 Recovery, policy and mutual rematch, 2026-12-25 |
| Deferred | Remaining Phase 3 work at the owner's request. Item 10 needs physical T16/T23. Items 11–12 remain open. |
| Next | Phase 5 item 16, profiles and persistent inventory. Phase 3 remains deferred. |
| Blocked | No physical phone attached for deferred checks. No public deployment. |
| Target | Define identity requirements and verify profile reload, authorized inventory writes and recovery from storage failure. |
| Evidence | [Tests and desktop browser checks](#device-qa-log). The initial workspace contained planning documents only, without Git metadata or a game build. |

## How to Update

1. Check off an item only with the [Definition of Done](code-standards.md) and relevant [test evidence](test-plan.md). Record date, change reference, environment, actual checks and limitations.
2. Update the current phase, in-progress work, next item and concrete blockers. Preserve earlier evidence.
3. Move answered questions to the decisions log with rationale and affected files. Record temporary tuning separately from final product decisions.
4. Update the [UI registry](ui-registry.md) when views change. Record dependency pins only after checking the actual manifest and lockfile.

## Pinned Versions

See [library docs](library-docs.md) for the local workflow. Tool versions below distinguish local observations from manifest pins.

| Package or tool | Version | Evidence |
|---|---|---|
| Node.js and npm | 24.11.1 and 11.6.2 locally | Windows 10, Node 24+ in manifest for direct TypeScript tests |
| Phaser, TypeScript and Vite | 4.3.0, 7.1.2 and 8.4.5 | Exact manifest and lockfile pins, clean install, type check, build and preview |
| Testing and lint tools | Built-in Node tests, @types/node 24.19.5 | Playwright CLI externally for browser QA. No linter configured. |
| Colyseus | @colyseus/core 0.18.30, @colyseus/ws-transport 0.18.5, @colyseus/sdk 0.18.10 | Exact manifest and lockfile pins, clean install and loopback tests |
| PostgreSQL and Capacitor | Deferred | Revisit during their build phases |

---

## Progress

### Phase 1 — Browser-Based Core Prototype

- [x] 01 Fixed arena and horizontal movement
- [x] 02 Sweep and moving blocker
- [x] 03 One projectile and three outcomes
- [x] 04 Countdown, results and reset
- [x] 05 Rule-based opponent
- [x] 06 Repeatable browser duel

### Phase 2 — Improved Combat Systems

- [x] 07 Reusable heroes, abilities and cooldowns
- [x] 08 AI decisions and blocker configuration
- [x] 09 Combat feedback and regression suite

### Phase 3 — Cross-Platform Improvements

Remaining checks deferred on 2026-12-25. Resume after the current Classic work. The item 10 fixes are saved on `fix/10-portrait-menu-and-key-release` at `5c162c0`.

- [ ] 10 Controls, settings and responsive layout
- [ ] 11 Performance and sustained device profiling
- [ ] 12 Web delivery and compatibility checks

### Phase 4 — Online Classic PvP

- [x] 13 Authoritative private room and readiness
- [x] 14 Synchronization and perspective validation
- [x] 15 Recovery, policy and mutual rematch

**Items 14–15 checkpoint** · `feat/14-15-classic-pvp-sync-and-rematches` builds on the private rooms in item 13. [4bba4b9](https://github.com/Leobert-0/mirror-match/commit/4bba4b9) synchronizes both views and validates delayed inputs. [425172a](https://github.com/Leobert-0/mirror-match/commit/425172a) reserves dropped seats for 10 seconds, preserves confirmed results and requires both players to agree to a rematch.

### Phase 5 — Progression and Content

- [ ] 16 Profiles and persistent inventory
- [ ] 17 Original heroes, unlocks and equipment
- [ ] 18 Map themes and balance review

### Phase 6 — Ranked Multiplayer

- [ ] 19 Ranked rules and matchmaking
- [ ] 20 Validated history, rating and standings

### Phase 7 — App Packaging and Release Preparation

- [ ] 21 Android packaging and cross-play
- [ ] 22 Release review and maintenance

## Module Status

| Area | First phase | Status |
|---|---|---|
| Arena and horizontal movement | 1 | Item 01 verified with stationary rival and two viewing seats |
| Automatic sweep and moving blocker | 1 | Item 02 verified, interception checked in item 03. |
| Projectile and results | 1 | Item 03 projectile and item 04 results verified for both seats. |
| Simple rule-based opponent and match interface | 1 | Items 05–06 verified with Player vs AI, both outcomes, replay and desktop interruption recovery. |
| Multiple abilities, cooldowns and expanded AI | 2 | Items 07–08 verified with both kits, cooldowns, dodges and timed attacks on two shield routes. |
| Combat feedback | 2 | Item 09 verified with damage, blocks, misses, cooldowns, low HP, optional sound and reduced motion. |
| Responsive controls and web deployment | 3 | Item 10 controls and settings implemented. Physical mobile verification pending. Deployment remains planned. |
| Authoritative Classic rooms | 4 | Items 13–15 verified on loopback with controlled delay, seat recovery, interruption and mutual rematch. |
| Persistent heroes, profiles, inventory and loadouts | 5 | Planned |
| Ranked and standings | 6 | Planned |
| Android package | 7 | Planned, earlier trial possible |

## Decisions Made During Planning

| Basis | Decision | Reason | Owner document |
|---|---|---|---|
| Brief | Original 2D hero duel, fixed full arena, horizontal-only movement and local hero below | Keep timing and anticipation central | [Overview](project-overview.md) |
| Brief | Automatic constant-rate angular sweep, timed release and a moving blocker that intercepts ordinary shots | Preserve the primary skill challenge | [Combat](combat-systems.md) |
| Brief | Both heroes and blocker move during countdown. No early attacks, damage or cooldown costs. | Permit positioning before combat | [Combat](combat-systems.md) |
| Brief | Browser and offline AI first using Phaser, TypeScript and Vite | Learn with a playable local loop | [Build plan](build-plan.md) |
| Brief | Share combat rules with one future authoritative online state | Maintain agreement across player perspectives | [Architecture](architecture.md) |
| Reference interpretation | Treat screenshot layout as visual guidance. No approved economy, brand, timer or slot count. | Preserve original content and open decisions | [Design](../design.md) |

## Decisions Made During Build

### 2026-12-25 · Item 15 · Q28 private room trial

- A lobby departure clears readiness. Once a round starts, reserve a dropped seat for 10 seconds using the open window's Colyseus session. Combat continues. An idle hero stays vulnerable. Stop movement after one second without renewal or immediately on detected drop. Discard pending presses.
- Explicit departure or expiry before a terminal hit closes the duel without a winner. Keep received results on interruption. Require both players to agree again after a drop. Rematch keeps seats and resets the entire round.
- Leave public pairing and penalties open. Loopback checks do not establish internet reliability, acceptable aiming error or persistent identity.

### 2026-12-25 · Item 14 · Q27 timing trial

Use round-scoped sequences and a 60-step maximum observation age. Require a cast to be available at both the displayed step and server acceptance. Sample release on the next server step. Keep the resulting timing error visible in test evidence. No client aim, rewind or prediction. Smooth only the rival between adjacent snapshots.

### 2026-12-25 · Item 13 · private Classic trial

- The owner requested Phase 4 before the remaining mobile, profiling and hosting work. Keep the existing desktop and touch controls. The private room server binds to loopback for two windows on one computer. No deployment.
- Q26–28 remain provisional. Use guest connections, the generated case-sensitive room ID and a shared revision check. Keep Full river and fixed kits. Wait for both seats and both Ready messages. Send snapshots every two simulation steps plus events and results. Measure under delay in item 14.
- Reset confirmations after a lobby departure. Close an interrupted fight without declaring a winner. Preserve sealed results. Leave reconnect, mutual rematch and policy decisions for item 15.

### 2026-12-23 · Item 10 · controls and preferences trial

- **Q05.** Retain arrow keys, Space, F and V by default. Let each action use one distinct arrow, letter, digit or Space. Save the full set together. Opening Settings during a duel pauses play. After saving or canceling, resume with fresh input.
- **Q22.** On coarse-pointer screens reserve 72 CSS pixels plus safe insets below the field. Use hold buttons on the left and release a ready skill on the right. Leaving the pressed button cancels that contact. Try a landscape prompt and explicit resume after portrait. Keep compact HP plates inside both edges.
- Store only preferences locally. Effects are the only audio channel, so use one volume control. Zero mutes the game across reloads. Allow additional reduced motion and dim scenery. Use session settings if the browser prevents saving. Music and quality presets remain deferred.

### 2026-12-23 · Item 09 · combat feedback

- Show actual HP lost beside the target. Keep simultaneous hit labels separate. Mark a shield contact with Blocked. Show a silent Miss beside the shooter on ordinary retirement. A provisional ! appears at 25% HP or below while alive.
- Read the system reduced motion setting. Keep timers and static marks. Sound starts enabled. Keep mute through replays and reset it on reload. Skip tones while Web Audio starts. Leave saved preferences for item 10.
- Release keyboard focus when hiding Play Again and Resume. In a controlled Chromium replay the hidden button caught the first Space press, leaving the rival alive with 25 HP.

### 2026-12-23 · Item 08 · shield routes and AI timing

- **Q03.** Keep Full river as the default. Fast center travels from x 280 to 1000 at 300 units/s, starting at 880 heading left. This leaves wider edge openings while increasing the number of central crossings. Select before Play and retain the route on replay. No new collision exceptions.
- **Q14.** Keep 22-step decisions, 88-step endpoint rests and the existing aim tolerance. Test a 125 ms dodge horizon after a 200 ms trial left very few successful centered Bolt timings. Reassess at the next observation. Forecast shield turns separately for each aligned skill's speed. No hidden input or randomness.
- These values in [training content](../src/content/training.ts) remain provisional. The previous centered win fixture now includes a successful AI dodge. Use the [updated timings](test-plan.md#reproducing-item-08).

### 2026-12-23 · Item 07 · provisional training kits

- **Q07, Q09–10.** Keep instant, sweep-directed, blockable shots. Space fires Bolt for either hero. F fires a wider, slower Hammer for the knight or a narrower, faster Dart for the mage. Try separate cooldowns of 1, 3 and 2 seconds respectively. [Training definitions](../src/content/training.ts) keep these values provisional. No resource costs, ultimate, delayed release or stun mechanics.
- **T15.** One fresh slot request per seat per step. The first eligible press wins. Readiness uses completed simulation steps. At step 360 a fresh Bolt request releases on 361. The next eligible press is at 480 for release on 481. The bot takes the first ready, aligned and uncovered skill in kit order. No new dodge policy.
- **Desktop controls.** Show remaining time rounded up to tenths. Keep the key, name and state on narrow screens and omit the glyph. Reserve room for Space and wrap longer movement and seat labels. Clear a focused skill and any pointer activation on seat transfer or pause.

### 2026-12-23 · Item 06 · offline interruption trial

- **Q18.** During countdown or active play, blur or a hidden tab suspends the local clock. Resume explicitly. Clear movement and pending attacks on both boundaries and ignore the first resumed frame delta. Preserve the match and do not overlay a sealed result.
- Show Paused and Resume in the control strip to keep the frozen shot and guide visible. A centered panel obscured a live bolt during QA. Tighten horizontal spacing at widths up to 540 px after longer labels overflowed the 480 px viewport.

### 2026-12-23 · Item 05 · provisional opponent

- **Q14.** The bot samples every 22 simulation steps (about 183 ms). It rests for four decision intervals at each end and tolerates 10 world units of extra aim error. These repeatable settings in `src/content/training.ts` allow misses and predictable openings. No randomness or difficulty tiers.
- The bot evaluates the current shield position and does not anticipate a dodge or predict interception. Projectile avoidance remains in item 08. V still exchanges the controlled seats without changing body positions or HP. Replay clears all AI memory.

### 2026-12-23 · Item 04 · provisional match rules

- **Q06.** Three seconds (360 steps) for positioning. Both heroes, both sweeps and the shield advance immediately. Discard locked presses at capture and reject attacks on all countdown steps. Movement continues across activation. FIGHT! marks the first second of active play.
- **Q16.** Resolve all shots in the lethal step. If neither hero survives, seal a draw. Freeze combat for the 0.6 s ending interval and throughout results. The result is shared, with local text determined by seat.
- **Replay.** Retain the selected viewing seat for testing. Reuse loaded resources, clear input and impact marks, replace the accumulator and create fresh duel state. No match timer, AI or cooldowns yet.

### 2026-12-23 · Item 03 · provisional tuning

- **Q04, Q12.** 100 HP each, 25 flat damage per hit. A radius 11 bolt travels at 600 units/s, giving roughly 0.4 s to a centered hit. Range 1250 covers the far diagonal. Retire at the first of range, lifetime 2.2 s or center leaving the arena. Values in `src/content/training.ts` remain trials.
- **Q05.** Space fires once per fresh press with no cooldown. Consume the press at the next step after motion and existing contacts. Focused Switch seat keeps native keyboard activation. Changing seats clears pending input.
- **Q11, Q15.** Bolts pass through each other. Earliest contact wins, including tangency and the last valid instant. An exact tie favors the shield. HP stops at zero. Clear live shots, hide the arrow and use page reload to retry until item 04.

### 2026-12-21 · Item 02 · provisional tuning

- **Q02.** Both seats start straight ahead, sweeping right at 76°/s between −76° and +76°. One full cycle lasts 4 seconds. The launch ring sits 74 units toward the river from each body center. This clears the silhouettes while keeping opposite track endpoints in reach. The local plate sits below the feet to leave the arc clear.
- **Q03.** Trial shield radius 36, center y 360, path x 80–1200. It starts at x 360 moving right at 210 units/s. The wake marks the trailing side and lies outside the body. These are movement settings only. Contact rules belong to item 03.
- Tuning lives in `src/content/training.ts`. The fixed clock advances `src/core/duel.ts` independently of rendering. Both views use the same world pose. No new dependencies.

### 2026-12-21 · Repository setup

The project uses **Mirror Match — 2D River Duel** as a working title in the README and browser tab, based on [the GitHub repository](https://github.com/Leobert-0/mirror-match). Q19 remains open for final branding. The empty remote designated `main` as its default branch and had no separate development branch. The initial import covers item 01 only.

### 2026-12-21 · Item 01 · 0.1.0

These are reversible trials. The Q entries below remain open for balance and product review.

| Trial | Choice and reason | Location |
|---|---|---|
| Q01 | 1280 × 720 world, centered spawns at y 544 and 176, channel including banks y 280–440. Radius 42 plus track inset 26 keeps each body and its label visible. Speed 360 units/s. | `src/content/training.ts`, `src/core/arena.ts` |
| Q05 | Hold ← or →. Both together, release, blur or changing seats returns to neutral. V or Switch seat changes the local controller for testing. | `src/input/keyboard.ts`, `src/ui/KeyboardHints.ts` |
| Q13 | 120 steps/s for 3 units per step. Cap each frame at 12 steps to prevent runaway catch-up. Record excess whole steps and retain fractions. | `src/client/fixed-clock.ts`, `tests/fixed-clock.test.ts` |
| Q33 | Reflect y only for seat B. Both views keep screen right positive and share one set of positions. | `src/client/projection.ts`, `tests/projection.test.ts` |
| Q19–20 | Replaceable knight and mage silhouettes with labels on a grassland river. No final identity or theme selected. | [Original art and prompts](../src/assets/README.md), [registry](ui-registry.md) |

---

## Open Questions

**How to read the final column.** “Trial” means an implementation needs a temporary value or rule by that item. It can proceed using the proposed default. “Later” and “Optional” do not block the MVP. No default below is a confirmed balance value or release policy.

### Combat and prototype decisions

| ID | To decide | Why it matters | Proposed starting point | MVP impact |
|---|---|---|---|---|
| Q01 | Arena geometry, spawns, hitboxes and movement speed | Reach, dodge space and control clearance | Symmetric tracks, equal bodies, centered spawns and configurable movement | Trial 01 |
| Q02 | Sweep speed, angular limits, initial direction and phase | Reaction window and reachable targets | Symmetric forward arc, constant rate and repeatable starts. Test edge reach. | Trial 02 |
| Q03 | Blocker body, path, speed and initial position | Frequency and fairness of openings | One constant-speed reversing body with visible bounds | Trial 02 |
| Q04 | Health, damage, projectile dimensions, speed and lifetime | Duel length, readability and missed collisions | Equal placeholder stats, straight ordinary shot, bounded travel and multiple hits to win | Trial 03 |
| Q05 | Keyboard defaults and repeated input | Learnability and accidental casts | Retain arrow defaults and require a fresh press per cast. Allow five distinct bindings. | Trial 10 |
| Q06 | Countdown duration, early sweep and held keys | Opening fairness | Visible short count, early sweep, retain movement and discard locked presses | Trial 04 |
| Q07 | Wind-up, sampling and cancellation | Match the guide at release | Instant first shot. Later sample delayed attacks at release and define cancellation costs. | Later 07 |
| Q08 | Aim under stun, death and special statuses | Predictable recovery | Continue sweep while stunned, reject casts and hide guide on elimination | Later 07 |
| Q09 | Ability count, ultimate and targeting by skill | Controls and kit identity | Start with one. Explore three regular abilities plus an ultimate and explicit self-target exceptions. | Later 07 |
| Q10 | Basic attack, mana, energy or cooldown-only play | Input load and pacing | No separate basic attack or resources in the prototype. Try cooldowns first. | Later 07 |
| Q11 | Projectile versus projectile interaction | Interception complexity | Let ordinary shots pass each other | Trial 03 |
| Q12 | Hero attributes, damage formulas and stacking | Balance and loadout predictability | Flat starter damage, later test documented modifier order and caps | Trial 03, revisit 17 |
| Q13 | Simulation step and overload policy | Fairness across rendering speeds | Test fixed steps and bounded catch-up. Select rates from measured behavior. | Trial 01 |
| Q14 | AI response delay, error and difficulty tiers | Winnability and learning | Predictable strafing with imperfect timing. Tune difficulty after playtests. | Trial 05 |
| Q15 | Grazing and simultaneous targets for one shot | Consistent registration | Count tangent contact. Resolve earliest valid hit, exact tie to blocker. | Trial 03 |
| Q16 | Simultaneous elimination | Prevent order-dependent winner | Treat both lethal hits within one step as a draw for testing | Trial 04 |
| Q17 | Match duration and timeout | Stalling and tie rules | No time limit initially. Decide timeout result before showing a match clock. | Optional |
| Q18 | Offline pause and interrupted sessions | Safe return after backgrounding | Clear inputs, suspend offline clock and resume explicitly | Trial 06 |

### Product and future decisions

| ID | To decide | Why it matters | Proposed starting point | MVP impact |
|---|---|---|---|---|
| Q19 | Final title and visual direction | Identity and production cost | Use descriptive labels and original shapes. Compare stylized sprites, pixel art and cartoon studies. | Later, before branding |
| Q20 | Starting roster and common or unique skills | Content and matchup coverage | Two distinct placeholders now. Add heroes only after the shared kit works. | Later 17 |
| Q21 | Map mechanics and blocker durability | Competitive consistency | Preserve geometry across themes and use a persistent blocker | Later 18 |
| Q22 | Exact touch layout and device support | Visibility and multitouch reach | Left pad, right tiles and a dedicated strip. Verify reach and safe areas on real devices. | Trial 10 |
| Q23 | Equipment slots, stacking and passive limits | Build variety versus readability | Data-driven slots with explicit compatibility and duplicate rules | Later 17 |
| Q24 | Acquisition, unlocks and ownership | Progression and fairness | Prototype earned unlocks only after ownership validation exists | Later 17 |
| Q25 | Ranked equipment | Avoid permanent power advantages | Evaluate normalization before restricted pools or mode-specific rules | Later 19 |
| Q26 | Accounts, privacy and recovery | Saved identity and cross-device use | No account for offline play. Define minimal identity before persistent services. | Later 13–16 |
| Q27 | Network rates, acceptable latency and cast timing | Prevent disagreement between guide and release | Measured server-step acceptance under injected delay. Competitive tolerance remains open. | Trial 14 |
| Q28 | Disconnects, leaving, inactivity, cancellation and room loss | Fair recovery and settlement | Ten-second seat reservation, fresh input, no automatic penalty and no result without a sealed outcome. | Trial 15 |
| Q29 | Public pairing, matchmaking, ranks and rating formula | Queue quality and competitive trust | Private Classic first. Evaluate rating approaches against recorded test outcomes. | Later 15 and 19 |
| Q30 | Currencies, monetization and purchases | Economy and player trust | Leave commercial flows absent pending a product decision | Optional |
| Q31 | Rewards, seasons, abandonment penalties and resets | Fair incentives and dispute handling | Defer until ranked validation is stable | Optional |
| Q32 | Languages, mobile packaging date and possible iOS | Localization and QA effort | Keep labels adaptable. Test Android after mobile web stabilizes. | Later 10 and 21 |
| Q33 | Seat projection and coordinate units | Consistent motion and mirrored feedback | Try vertical reflection only and preserve screen x for both players | Trial 01 |

## Device QA Log

### 2026-12-25 · Item 15 · local build based on 4bba4b9

Windows 10, Node 24.11.1 and npm 11.6.2. Type checking, 72/72 tests and production build passed. Existing main chunk warning at 1,584.50 kB (426.77 kB gzip). [T25 reproduction](test-plan.md#reproducing-item-15).

- SDK and step tests checked cancellation before start, movement expiry, input cancellation, seat reservation against a third client, rotating credentials, silent restore, live shot impact and clean round state.
- Two headless Chromium 161 windows at 1280 × 720 with 100 ms injected round-trip delay. One vote held the result. Two votes opened round 2 at step 0 with 100 HP each and zero processed sequences. Dropping the socket while moving restored the same seat during countdown. Movement required a fresh press. Leave closed the unfinished room.
- A second drop on the results screen cleared both votes. Main menu on B preserved A's victory and disabled Rematch. In a separate idle duel a closed window led to room closure after about 10.14 seconds without a winner. No public matchmaking or deployment tested.
- Stopped the server with two concurrent rooms. Both active clients could return to the menu without a result. Both finished clients kept their complementary outcomes and could exit. With no server, Chromium 161, Firefox 162 and WebKit 27.2 recovered from failed room creation and passed offline movement, settings, resume and casting checks.
- Across the item 15 browser runs, the sweep moved up to 13.30° between the displayed step and release under simulated delay. Revisit Q27 before competitive play.

### 2026-12-25 · Item 14 · local build based on 64f74c0

Windows 10, Node 24.11.1 and npm 11.6.2. Type checking, 69/69 tests and production build passed. Existing chunk warning. [T17 and T24 reproduction](test-plan.md#reproducing-item-14).

- Two headless Chromium 161 clients at 1280 × 720 on port 4198, Colyseus with 100 ms simulated round-trip delay. Both moved to x 1212 and saw themselves below. Decoded and compared all 786 delivered frame messages, including positions, sweeps, events, acknowledgements and result. Identical through step 1559. A launched at 462, blocked at 475 with no damage. Hits at 769, 1008, 1251 and 1487. A saw VICTORY and B saw DEFEAT.
- Displayed steps 444, 702, 942, 1184 and 1422 led to releases at 462, 720, 959, 1202 and 1438. The sweep moved 10.13°–11.40° over 16–18 steps. This includes browser and scheduling time. No competitive tolerance selected.
- SDK and isolated tests rejected stale rounds, steps, duplicate sequences and invalid claims. Locked presses delivered after unlock did not launch. Repeated snapshots produced one set of cues. No real internet measurements.

### 2026-12-25 · Item 13 · local build based on 5c162c0

Windows 10, Node 24.11.1, npm 11.6.2 on `feat/13-classic-private-rooms`. Baseline 64/64. Final `npm run typecheck`, `npm test` (66/66) and `npm run build` passed. An isolated `npm ci --no-audit --no-fund` installed 109 packages and repeated the build and tests. No linter. The main JS chunk still warns at 1,583.02 kB (426.19 kB gzip). Classic loads a separate 176.01 kB chunk (55.60 kB gzip). SDK declaration errors required [skipping declaration internals](library-docs.md#colyseus-phase-4). Strict project checks remain enabled.

| Check | Observed result |
|---|---|
| [Room integration](../tests/classic.test.ts) | Node SDK clients on an ephemeral port. Public join, an old revision and a third player were refused. A waiting guest left, both confirmations reset and another guest joined. Repeated Ready produced one shared step zero. After opposite movement both seats reached their limits. No early shot through step 364. Both saw activation on 360 and the same first fresh Bolt. |
| [Browser flow](test-plan.md#reproducing-item-13) | Headless Chromium 161, Firefox 162 and WebKit 27.2 via external Playwright at 1280 × 720. Server on 127.0.0.1:2567. Created and joined by code, refused a third window, showed Get ready · 3 on both clients and kept assigned seats. Chromium and WebKit used preview port 4197. Firefox initially refused localhost, then passed on IPv4 port 4198 with the returning window focused. |
| Combat | Chromium stayed centered. Seat B opened Settings during countdown. The room continued. A fired near 4, 6, 8 and 10 seconds. A saw VICTORY with 100 HP and B saw DEFEAT. Main menu returned A to the start without hiding B's result. Separate runs checked movement, both players casting, room closure during combat and return to AI. |
| Offline fallback | With the server stopped, all three browsers reported a failed create. Closed the panel, selected Fast center, moved, paused via Settings, resumed with cleared input and fired Bolt. |

Local windows only. No hosting, physical mobile testing, controlled network delay, rematch or reconnect checks. Items 14–15 remain open.

### 2026-12-25 · Item 10 · local changes based on f4f6042

Windows 10, Node 24.11.1, npm 11.6.2 on `feat/10-touch-controls-and-settings`. Baseline 62/62. Final `npm run typecheck`, `npm test` (64/64) and `npm run build` passed. The existing Vite chunk warning remains (1,578.68 kB JS, 424.44 kB gzip). No lint script or dependency changes. External Playwright ran against production preview on port 4197 in headless Chromium 161, Firefox 162 and WebKit 27.2. See [reproduction](test-plan.md#reproducing-item-10) and [control tests](../tests/controls.test.ts).

| Check | Observed result |
|---|---|
| T16 portrait | At 320 × 480 with simulated top and bottom insets of 44 and 34 px, Play ended at y 538 in Chromium and 539 in Firefox. Neither could scroll to it. After changing the menu to scroll in normal order and letting the knight shrink, the button ended at y 443–445 across all three engines, inside the safe boundary at 446. At 320 × 420 scrolling exposed Play. From 320 × 480, opened and closed Settings, tapped Play, rotated to 844 × 390, resumed at three and tapped Dart on seat B. |
| T16 landscape | Desktop and emulated touch layouts fit with longer labels at the eight sizes from the previous item 10 run. Touch targets measured at least 48 px. Checked both seats at both limits. |
| T23 keyboard | All three browsers left Move left held after pressing 1 and releasing it with Shift down. After pairing releases by physical key, both seats stopped and could cast Bolt again with 2 after cooldown. Mixed mouse and keyboard input, drag-out, focused controls and seat swaps passed. |
| T23 touch emulation | Chromium at 844 × 390 with controlled frames. Held movement through countdown, Bolt and Hammer, canceled a skill by dragging out, canceled movement, swapped seats, rotated, blurred and resumed. Movement plus Bolt worked again after replay. |

**Physical checks pending.** Windows showed no attached mobile device and `adb devices -l` listed none. The USB preview instructions and physical T16/T23 checks remain unverified. Keep item 10 open.

### 2026-12-23 · Item 10 · local build based on c30d65e

Windows, Node 24.11.1, npm 11.6.2 on `feat/10-touch-controls-and-settings`. Baseline 57/57. Final `npm run typecheck`, `npm test` (62/62) and `npm run build` passed. Vite transformed 39 modules. Existing chunk warning remains (1,578.37 kB JS, 424.31 kB gzip). No lint script or dependency changes. See [control tests](../tests/controls.test.ts) and [reproduction](test-plan.md#reproducing-item-10).

External Playwright against the production preview on port 4197, headless Chromium 159 and Firefox 159.

| Check | Observed result |
|---|---|
| T16 desktop and emulation | Longer labels initially overflowed at 700 px. After widening the compact breakpoint both desktop and touch layouts fit at 480 × 320, 568 × 320, 640 × 360, 700 × 360, 800 × 600, 844 × 390, 1280 × 720 and 1440 × 640. Both seats reached both limits with visible HP, aim and controls. |
| T16 safe areas | Simulated 44 px sides, 6 px top and 21 px bottom. An initial 12 px side intrusion at 480 × 320 was resolved by tightening the gaps and widths. All arena buttons fit with at least 48 px per dimension at 480 × 320, 568 × 320, 812 × 375 and 844 × 390. Portrait Play waited for landscape and Resume before countdown. |
| T23 desktop | Held movement key plus mouse skill and held direction button plus skill key worked independently. Drag-out stopped movement. Focused Space held across a seat change, countdown holds and presses begun on cooldown did not cast. Enter activated a focused ready skill. |
| T23 emulation | Chromium touch injection with two contacts at 844 × 390. Held left through Bolt and Hammer, dragged a skill off to cancel, canceled movement, swapped seats, rotated, blurred and resumed without stale input. Repeated simultaneous movement and casting after Play Again. Both browsers also checked single taps and portrait recovery. |
| M-03 and T22 | Duplicate key blocked Save. A/D/J/K/Q, zero volume and both display options survived reload. Cancel discarded reset. Saving defaults restored the HUD and shortcuts. Denied storage warned and retained local changes. The earlier quiet test toggled persisted mute back on. After checking the saved state before play, both browsers produced zero muted tones with unchanged hit, block, miss, HP and result. |

**Still open.** No physical phone was attached. Verify T16 and T23 on physical mobile browsers, including simultaneous touches, reach, browser chrome, cutouts, interruptions and orientation changes. Leave item 10 unchecked until that evidence is recorded.

### 2026-12-23 · Item 09 · local build based on eccd882

Windows, Node 24.11.1, npm 11.6.2 on `feat/09-combat-feedback-and-sound`. Baseline 54/54. Final `npm run typecheck`, `npm test` (57/57) and `npm run build` passed. Vite transformed 33 modules. Existing chunk warning remains (1,573.43 kB JS, 422.52 kB gzip). No lint script or dependency changes. See [reproduction](test-plan.md#reproducing-item-09) and [feedback tests](../tests/feedback.test.ts).

| Check | Observed result |
|---|---|
| T06/T20/T22 | Normal, muted and omitted feedback produced the same shot log, final step, duel state and result. Repeated notifications did not repeat cues. Seat change before results selected the correct outcome. |
| T22 desktop | Production preview on port 4197 with external Playwright, headless Chromium 159 and Firefox 159 at 1280 × 720. The Full river fixture showed Hit −25, Blocked and Miss in normal play and muted grayscale with reduced motion. Two close hits stacked. HP reached 30, 5 with !, then 0 with Hit −5. Both runs ended in DEFEAT. V showed VICTORY. Pause preserved the hit frame through resume. |
| Sound | Real-time Web Audio output measured nonzero in both browsers and zero when muted. No tones started during muted play. Mouse and keyboard toggles worked. Forced construction failure and resume rejection disabled sound while combat continued. Initial tones can be skipped until the context runs. |
| Replay and layout | After the focus fix, each browser completed three seat B victories per route after a seat A defeat. One sound button and two skill buttons remained. Checked both limits and seats, focus, long labels and resize from 480 × 320 through 1440 × 640, including 1280 × 720. |
| Phase 2 checkpoint | [Ability tests](../tests/abilities.test.ts) exercised alternate definitions and slot order with the shared duel. Repeated requests during cooldown could not fire early. |

No speaker listening test or physical mobile checks. Item 10 needs desktop and physical mobile coverage.

### 2026-12-23 · Item 08 · local build based on d4b0bfe

Windows, Node 24.11.1, npm 11.6.2 on `feat/08-ai-dodges-and-shield-routes`. Baseline 47/47. Final `npm run typecheck`, `npm test` (54/54) and `npm run build` passed. Vite transformed 31 modules. Existing chunk warning remains (1,569.83 kB JS, 421.09 kB gzip). No lint script or dependency changes. See [reproduction](test-plan.md#reproducing-item-08) and [tactics tests](../tests/tactics.test.ts).

| Check | Observed result |
|---|---|
| T14 dodge | Against a Bolt released on step 789, continued patrol lost 25 HP. On either seat the AI reversed from x 332 to 266 for 22 steps, kept 100 HP and resumed patrol. Inward dodges at both ends, stopping between two shots, shot expiry, cover and decision intervals passed. |
| T08/T14/T15 attack | Waited for incoming cover, took a departing opening, chose Dart when Bolt would be intercepted and accounted for a shield reversal. The old 23-step movement fixture no longer yielded a block. A controlled shield starting at x 730 moving left still blocked an AI shot after movement and sweep changed the release. No HP lost. |
| T06/T09–T13/T18/T20 | Fast center turned on steps 240 and 528 and continued across activation. Both seat fixtures won on step 1938 on Full river and 1829 on Fast center. Idle center losses on steps 2934 and 1990 for A and B respectively. A separate probe moved from center to each of 45 sampled positions during countdown, then idled. All 180 seat and route combinations lost within 25 s of countdown start. |
| Desktop preview | External Playwright on port 4197, headless Chromium 159 and Firefox 159 with controlled frames, reduced motion in Firefox. Both routes in both browsers, mouse and keyboard selection, 1280 × 720 dodge, frozen canvas through pause and resume in flight, defeat, V, replay and victory. Start screen fit at 480 × 320, 540 × 300, 640 × 360, 800 × 600, 854 × 480, 1440 × 640 and 1280 × 720. |

No physical mobile checks or human difficulty study. Item 09 remains open.

### 2026-12-23 · Item 07 · local build based on 96b70ef

Windows, Node 24.11.1 and npm 11.6.2. Baseline 41/41. Repeated the tests and build on `feat/07-hero-kits-and-cooldowns` after advancing to the item 06 merge `39e09a5` with identical source. Final `npm run typecheck`, `npm test` (47/47) and `npm run build` passed. Vite transformed 31 modules. Existing chunk warning remains (1,568.71 kB JS, 420.66 kB gzip). No lint script or dependency changes. See [reproduction](test-plan.md#reproducing-item-07) and [ability tests](../tests/abilities.test.ts).

| Check | Observed result |
|---|---|
| Definitions, T05, T07–T08 | Reordered kit, altered damage, speed, radius, HP and spawn used the same rules. Rejected missing and duplicate skill IDs, invalid stats, map geometry, shot data and cooldowns. Both specials hit and were intercepted in separate fixtures. |
| T06, T10–T15, T20 | Repeated and invalid slots spent nothing. The last unavailable step rejected the request and the next fresh one succeeded. AI fired each kit's secondary in full duels and respected the minimum separation between releases. Both seats won with the existing four Bolt presses. Idle losses occurred at step 2934 for A and 1990 for B. Frame schedules and reset tests passed. |
| T15, T20–T21 in browser | External Playwright against production preview on port 4197, headless desktop Chromium 159 and Firefox 159 at 1280 × 720. Controlled frames, both seats, keys, clicks, Tab/Enter, 0.1s to Ready, pause, duplicate presses and three replays across four rounds per browser. Two victories and two defeats each. Firefox also checked reduced motion and grayscale. |
| Input regression | In both browsers a mouse press begun while disabled could click after activation. Chromium also reproduced Space held on the focused Hammer tile firing Dart after V. After guarding pointer activation and clearing focus, both browsers discarded holds across unlock, cooldown and swaps and accepted fresh clicks. |
| T16 desktop | Both browsers checked movement, resize and longer labels at 480 × 320, 640 × 360, 800 × 600, 854 × 480, 1280 × 720 and 1440 × 640. Initially Space clipped at 480. After wrapping and protecting key widths all controls fit. Minimum measured gap above controls exceeded 8.8 CSS px. |

Desktop automation only. No physical mobile device or human balance study. Item 08 remains open.

### 2026-12-23 · Item 06 · local build based on a443390

Windows, Node 24.11.1, npm 11.6.2. Baseline 38/38 and production build passed. Used an isolated copy of source, tests, manifest, lockfile and build inputs without existing dependencies or output. Tested the production preview using external Playwright. See [reproduction](test-plan.md#reproducing-item-06) and [clock and full-duel regression tests](../tests/offline-duel.test.ts).

| Command | Observed output |
|---|---|
| `npm ci --no-audit --no-fund` | added 22 packages in 7s |
| `npm ls --depth=0` | @types/node 24.19.5, phaser 4.3.0, typescript 7.1.2, vite 8.4.5 |
| `npm run typecheck` | `tsc --noEmit` exited 0 |
| `npm test` | 41 tests, 41 pass, 0 fail, 0 skipped |
| `npm run build` | 29 modules transformed. JS 1,565.59 kB, 419.39 kB gzip. Existing warning for chunks above 500 kB. |
| `npm run preview -- --port 4196 --strictPort` | Local production preview on port 4196. No lint script. |

| Desktop browser matrix | Chromium 159 headless | Firefox 159 headless |
|---|---|---|
| 1280 × 720, controlled frames, audio unavailable | Four rounds, three replays, defeat and victory twice each | Same results with reduced motion |
| 480 × 320, 640 × 360, 800 × 600, 854 × 480, 1280 × 720, 1440 × 640 | Fit, resize, both endpoints, longer controls and visible focus passed | Same checks passed |
| Visibility and recovery | Native tab switch with browser focus emulation disabled. Also simulated hide/show during countdown and flight. | Simulated hide/show during countdown and flight. No native tab switch claim. |
| Failed shield SVG and Retry | Error appeared before combat. Restored request, retried and played. | Same result. Repeated after waiting for Retry navigation to finish before checking the loading message. |

| Phase 1 checks | Evidence |
|---|---|
| T01–T05, T16 desktop, T18 | Movement, guide, shield turns, live angled seat projection and release tests passed. Longer labels initially exceeded the 480 px viewport by about 10 px per side. After the spacing change, both browsers fit the actions. Minimum measured lower plate clearance exceeded 8 px. |
| T06–T08, T19 | Both terminal states and event logs matched at 15, 30, 60, 144 Hz and irregular pacing with repeated suspensions. Swept contacts, expiry, grazing and ties passed. Observed hit, shield interception and angled miss in Chromium. |
| T09–T14, T20 | Locked presses, first fresh attack, AI patrol, wins for both seats, simultaneous draw in both shot orders and clean replay passed in the rule suite. Both browsers repeated legal victories and idle defeats with keyboard seat changes. |
| T21 | Frozen canvas matched on return and on the first resumed frame after a simulated 50 s gap. Verified explicit resume, cleared keys, no delayed shot or catch-up damage, and results remaining accessible. A Chromium test harness exposed the Phaser instance to check listener counts. Three scene restarts kept counts stable. Destroy removed the game's keyboard, blur, visibility and button listeners. |

T15 awaits item 07 cooldowns. T17 awaits multiplayer. No physical-device, sustained performance or difficulty study. Health, damage, sweep, AI and timing settings remain trials.

### 2026-12-23 · Item 05 · local build based on 8b6251b

Windows, Node 24.11.1, npm 11.6.2. Baseline 32/32 tests and build passed. Final `npm run typecheck`, `npm test` (38/38) and `npm run build` passed. Vite's existing chunk warning remains (1,564.75 kB JS, 419.16 kB gzip). No lint script or dependency changes. See [opponent tests](../tests/opponent.test.ts) and [manual checks](test-plan.md#reproducing-item-05).

| Check | Observed result |
|---|---|
| T09–T11 | Both controllers moved during countdown, the shield continued through activation and repeated early attacks produced no bolt. A fresh press launched on step 361. |
| T12–T14 | The idle centered hero lost on step 2934. Four legal player presses won on step 1826 with 50 HP remaining. Both seats used the guide, configured damage and speed. Later requests and seat changes preserved the sealed result. |
| T14 cover and motion | Both endpoints reached. The bot withheld a covered shot and a shield entering a fired bolt's path consumed it without damage. Tuning probes sampled 45 stationary target positions across the track. All lost with the selected settings. This does not establish balance for human play. |
| T20 replay | Fresh training matches produced identical idle event logs before and after a player win. Play Again reset the AI patrol and decision state. |
| Browser | External Playwright, headless desktop Chromium 159 and Firefox 159 on production preview. Controlled animation frames at 1280 × 720, held Space through activation, idle defeat, four-press victory, second idle defeat and seat swaps. Normal effects in Chromium, reduced motion in Firefox. Chromium also checked 640 × 360, an intercepted incoming bolt and a live controller swap. Moved incoming Hit text beside the mark after observing overlap with the guide. |

No physical device or human difficulty study. Clean-start and interruption coverage belongs to item 06.

### 2026-12-23 · Item 04 · local build based on 7551c41

Windows, Node 24.11.1 and npm 11.6.2. Item 03 baseline passed 27/27. Final `npm run typecheck`, `npm test` (32/32) and `npm run build` passed. Existing Vite chunk warning remains (1,563.54 kB JS, 418.72 kB gzip). No lint script or dependency changes. See [match tests](../tests/match.test.ts) and [manual checks](test-plan.md#reproducing-item-04).

| Check | Observed result |
|---|---|
| T09–T11, T18 | Simultaneous opposite movement, continuous aim and shield motion, no shots through step 360, first fresh shot on step 361. No deferred cast at 15, 60 or 144 Hz. |
| T12–T13 | Both winners tested with an opposing shot still in flight. Terminal HP and the sealed result survived later inputs. Switching seat changed VICTORY to DEFEAT. |
| T20 | Reversing shot order preserved DRAW. Fresh duel state restored. Chromium also showed DRAW on both seats using a test-only browser response that mirrored the same action to both controllers. The production controller remains single-seat. |
| Browser loop | Playwright, headless desktop Chromium 159 and Firefox 159, production preview at 1280 × 720 with controlled animation frames. Four rounds and three replays per browser, alternating winners. Checked held Space, button release requests, HP, lock, replay and seat projection. |
| Loading and layout | Initial controls appeared one frame before the arena. Kept loading visible until the first scene update, then verified the first countdown frame in both browsers. Chromium with normal frame pacing checked 480 × 320, 854 × 480 and 640 × 360, Tab/Enter, movement during countdown, activation, click, resize, delayed shield load, forced load failure and Retry. |

Physical devices, mobile and later AI or cooldown resets remain untested.

### 2026-12-23 · Item 03 · local build based on 457e1fb

Windows, Node 24.11.1, npm 11.6.2. Baseline 15/15 passed. Final `npm run typecheck`, `npm test` (27/27) and `npm run build` passed. Vite still warns about the JS chunk (1,561.09 kB, 417.90 kB gzip). No lint script or dependency changes. See [reproduction](test-plan.md#reproducing-item-03) and [rule tests](../tests/projectiles.test.ts).

| Check | Observed result |
|---|---|
| T03, T05 | Both seats released along the guide after movement, including just before, at and after a turn. Swapping during angled flight preserved horizontal direction and reflected vertical travel. |
| T06 | Identical step-indexed actions at 15, 30, 60, 144 Hz and irregular pacing produced identical state, HP and event logs after 120 steps. |
| T07, T08 | Clear hit took 25 HP once. Late shield entry blocked without damage. Early crossing let the shot hit. Expiry, exit and short range retired silently. |
| T19 | Moving hero, track stop, mid-step shield turn, tangent, near miss, overlap, exact tie and opposing shots passed. A tangent at range 294 initially missed across fixed steps. Corrected numerical tolerance and retained a regression with range 293.999 as the miss. |
| Browser | Headless desktop Chromium 159 and Firefox 159 via external Playwright on production preview. Controlled animation frames for hit, block, angled miss, seat swap, held Space and zero HP at 1280 × 720. Verified grayscale Firefox and reduced motion without tails. Normal Chromium frames checked segmented tail, Tab focus, Space on the seat button and mouse seat switch. |
| Layout | Chromium checked 1280 × 720, 854 × 480, 800 × 600, 640 × 360, 480 × 320 and 1440 × 640. Minimum measured gap from lower HP plate to controls was 8.9 CSS px at 854 × 480. |

No physical or mobile device checks. This active fixture has no countdown, official result, replay or AI.

### 2026-12-21 · Item 02 · local build based on ad0dca9

Git checkpoint on 2026-12-22 · `feat/02-aim-sweep-and-moving-blocker` · [simulation and tests](https://github.com/Leobert-0/mirror-match/commit/6518d4f) · [arena visuals](https://github.com/Leobert-0/mirror-match/commit/2d03611). Repeated type checking, all 15 tests and the production build successfully before publishing the branch.

Windows 10 x64, Node 24.11.1 and npm 11.6.2. `npm run typecheck`, `npm test` (15/15) and `npm run build` passed. The existing Vite chunk warning remains (1,556.44 kB JS, 416.05 kB gzip). No lint script. See [reproduction](test-plan.md#reproducing-item-02), [rule tests](../tests/duel.test.ts) and [production screenshot](../docs/river-arena.png).

| Check | Observed result |
|---|---|
| T04 · pass | Both sweeps maintained the expected angular distance every step while moving and switching. Exact turns at steps 120 and 360 faced inward without a pause. Both local projections aimed across the river. The extreme diagonal was reachable. |
| T18 · pass for item 02 | The shield reached x 1200 at step 480 and x 80 at step 1120. It stayed bounded over 12,000 steps. Overshoot and multiple turns passed for both motion types. The same inputs gave identical state after 1,200 steps at 15, 30, 60, 144 Hz and irregular pacing. Repeat across activation when countdown exists. |
| Browser checks | Playwright CLI, headless desktop Chrome 159 and Firefox 159, Vite production preview. Moved A left, pressed V, moved B right, switched back by click. Both reversals observed in each browser. Checked 1280 × 720, 1440 × 640, 800 × 600, 640 × 360 and 854 × 480. Mouse movement in Chrome left the sweep automatic. |
| Layout regression | The first arrow outline reached the rightmost canvas pixel. Shortened its tip and raised the anchor to clear the plume. Checked both ends and label clearance. A resize probe initially read the previous canvas dimensions before the next animation frame. Repeated measurements on rendered frames passed in both browsers. |

Projectiles, interception, countdown, AI, mobile and physical device performance were outside this item.

### 2026-12-21 · Item 01 · local build 0.1.0

Windows 10 x64, Node 24.11.1, npm 11.6.2. `npm ci` installed 22 packages. `npm ls --depth=0` matched the pins. `npm run typecheck` passed. `npm test` passed 8/8. `npm run build` passed and produced `dist/`. Vite warned about the single 1,553.42 kB minified JS chunk (414.96 kB gzip). Both PNGs total about 4.05 MB. Revisit asset and engine costs during profiling. No lint script exists.

Browser checks used Playwright CLI with synthetic keyboard and mouse input on Windows. Chrome 159 ran the development server and production preview. Firefox 159 ran production preview. Both were headless desktop sessions. Reviewed screenshots and measured rendered label centers in the canvas. See [reproduction steps](test-plan.md#reproducing-item-01).

| Check | Observed result |
|---|---|
| T01 · pass | Both seats reached x 68 and 1212 under continued input, stayed on their own y and left the rival still. Release, opposite keys and simulated window blur stopped motion. Chrome screenshots 350 ms apart matched after mid-track release. |
| T02 · pass for current arena | Both browsers fit 1280 × 720, 960 × 540, 1440 × 640, 800 × 600 and 640 × 360, including changes while moving. At 800 × 600 a collapsing margin initially gave 675 px document height. The flow-root fix restored 600 px with 75 px margins. Chrome also verified a separate control strip at 640 × 320, 540 × 300 and 480 × 320 after detecting overlap at small sizes. |
| T03 · pass for item 01 | Switching while holding right put the knight above at x 1212 and the mage below at 640. Fresh right moved the mage right. Click switched back. Unit tests preserved world state and reflected only the diagonal marker's vertical displacement. Repeat with a live shot in item 03. |
| Movement timing | At 15, 30, 60, 144 Hz and irregular frame intervals the same step-indexed inputs gave exactly 120 steps and x 820 in one second. A simulated 1 s stall ran 12 steps and dropped 108 without replay. Full combat timing is untested. |
| Recovery smoke check | Chrome with the hero PNG deliberately blocked showed Retry after loader retries. Restoring the request and clicking Retry opened the knight view again. Full interruption testing remains in item 06. |

No physical device, mobile, other OS, multiplayer, deployment or later combat checks performed. These checks preceded the first Git commit.

## Notes

Do not import completion history, dependency versions, deployment status or tests from unrelated projects. Keep reference art separate from original runtime assets.
