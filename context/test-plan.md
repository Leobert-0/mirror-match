# Test Plan

Use this alongside the [build plan](build-plan.md). All entries are planned acceptance checks. Apply each check to the mechanics available in that item. Record untested parts as pending and repeat the complete check when those mechanics arrive. A passing result needs evidence in the [progress tracker](progress-tracker.md). This document contains no executed gameplay tests.

---

## How to Use

1. Choose the test IDs linked to the item. Read the relevant [combat rules](combat-systems.md), [architecture](architecture.md) and [UI states](ui-registry.md).
2. Fix the rules revision, starting state, time source, inputs and AI seed if used. Mark temporary parameters as fixture data. Record both world values and the local seat for a view issue.
3. Run rule tests without rendering. Use browser checks for screen position, touch, sound and interruptions. Use separate clients for multiplayer.
4. Compare the observable result with the expected behavior. Report pass, fail, blocked or not run. An unimplemented feature cannot pass.
5. For a regression, retain the smallest reproducing state, action sequence and expected outcome. Update linked decisions when the expected rule changes.

## Test Fixtures

From item 04 onward, choose Play before the earlier browser checks. Movement starts during countdown. Wait for a skill to become ready before shooting. Item 07 replaces Fire with Bolt and a second skill. The countdown is part of elapsed game time.

Item 05 replaces the stationary rival in the browser. Use the earlier revisions for manual instructions that require an unmoving target. The isolated rule tests still use controlled seats. Item 08 changes the AI patrol during incoming fire. Use the [item 08 timings](#reproducing-item-08) for the current opponent and earlier revisions for the old win and block sequences.

| Fixture | Setup | Isolates |
|---|---|---|
| Clear crossing | Align stationary heroes and send an ordinary bolt straight across while the obstacle passes elsewhere. | Aim, single hit and damage |
| Late interception | Place the blocker away from the line at launch. Choose motion so it reaches the line at the same time as the bolt. | Contact in flight |
| Early crossing | Reuse the shot with a blocker that has already left the path at crossing time. | A clear shot after earlier obstruction |
| Edge turn | Begin near a limit with more movement remaining than distance to the limit. | Reflection, overshoot and same-step reversal |
| Final exchange | Put each hero within one hit of elimination. Arrange legal opposing impacts in one step. | Simultaneous-elimination policy |
| Two views | Render a single asymmetric fixture with different x positions for the heroes, angled travel and off-center blocker. | Seat transform, input direction and upright labels |

Use constructed fixture values independent of release balance. A strictly centered, straight shot alone cannot detect a horizontal mirroring error.

### Reproducing item 01

1. Run `npm test` for movement, projection and the fixed clock. The T03 marker in `tests/projection.test.ts` travels from (256, 390) to (289, 346). Its displacement should project to (+33, −44) for A and (+33, +44) for B. Repeat with a live shot in item 03.
2. Open the local build at 1280 × 720. Move the lower knight all the way left and right with the arrows. Release midway, hold both keys together and move again. Check that only the lower hero moves. Change to 960 × 540 and 1440 × 640 while moving.
3. At the right edge press V while still holding right. The knight must remain at that x above the river, with the mage centered below until a fresh movement press. Repeat both endpoints as the mage. Use the Switch seat button to return. Verify that both heroes keep their horizontal positions.
4. At 800 × 600 check that the centered canvas has equal top and bottom margins and the document height equals the viewport. At 640 × 360 and 480 × 320 check the lower ring against the controls at center and edges. Tab to the button and check visible focus.

### Reproducing item 02

1. Run `npm test`. In `tests/duel.test.ts`, T04 checks both sweeps at each step for a full cycle, including exact limits while moving. T18 checks both blocker turns and a long run. A separate asymmetric fixture forces overshoot and multiple turns in one step.
2. In the browser, watch the arrow while walking left. Its ring follows the hero, the arrow rotates at a steady rate and the tip remains visible even when pointing out from the left endpoint. Move the mouse across the canvas and confirm it cannot steer.
3. Press V during a sweep, walk right as the mage and resize the window during travel. Check the local arrow still points across the channel. Check the lower nameplate clears the controls at 854 × 480 and 640 × 360.
4. Observe for at least 11 seconds of foreground game time. The shield should reverse near both river edges, leaving the wake behind it. Moving and swapping heroes must leave its path uninterrupted. Repeat the start-boundary check with countdown in item 04.

---

### Reproducing item 03

1. Run `npm test`. [Projectile checks](../tests/projectiles.test.ts) cover T03, T05–T08 and T19, including clipped travel, tangency at the range limit, moving targets and opposing shots.
2. Open the arena and leave both heroes centered. Hold Space as the arrow points straight up with the shield well away. Expect one solid bolt, one Hit mark and 75 rival HP. Release before firing again. Mouse movement cannot steer a bolt.
3. For a repeatable block, reload and leave both heroes centered. Around 12 seconds of game time the shield approaches center from the left together with the arrow. Fire just before the arrow reaches vertical. Expect a white fan and Blocked with unchanged HP.
4. Fire at a wide angle with the shield elsewhere and press V during flight. The bolt now heads toward the lower bank, with horizontal travel unchanged. A miss leaves no mark or HP change. Repeat while walking and at the track ends. Check HP clearance at 854 × 480 and 640 × 360.
5. Try the same actions in grayscale with reduced motion. Tab to Switch seat, then check Space activates that button only. Click the canvas before firing. Four clear hits to one hero should leave 0 HP and hide the guide. Choose Play Again to retry.

### Reproducing item 04

1. Run `npm test`. [Match tests](../tests/match.test.ts) supply actions for both seats, compare the last locked step to the first legal release and reverse the order of simultaneous lethal shots.
2. Choose Play. Move with the arrow keys, switch seats with V and move again during the count. Hold Space across activation. Confirm Locked becomes Fire · Ready, movement continues, the shield and sweep keep their positions and no shot appears. Release and press again to fire.
3. For an easy result, start with both heroes centered. Fire straight up around 4, 6, 8 and 10 seconds from the beginning of countdown. Confirm each clear hit takes 25 HP. At zero, try moving or firing. Expect frozen combat, then VICTORY. Press V to see DEFEAT for the other seat.
4. Choose Play Again. Confirm the current seat stays below with 100 HP each, centered heroes, initial sweep and shield, locked skill and a fresh countdown. Play three consecutive replays and check for duplicate actions. Repeat from the opposite seat.
5. Block the shield SVG request in browser tools before Play. Confirm the loading state leads to Retry without starting combat. Restore the request, retry and start normally.

### Reproducing item 05

1. Run `npm test`. [Opponent tests](../tests/opponent.test.ts) exercise the controller and the same training match used by the scene. The exact Space timings are a fixture for the current patrol and should be revisited when tuning changes.
2. Choose Play. During countdown watch the upper AI travel right and pause near the edge. Hold Space across activation. Verify no deferred player bolt. Release and tap again to shoot. Try moving and switching seats with V. The AI should operate the upper hero in both views.
3. Start a fresh match and stay centered without firing or switching. Watch the first incoming coral bolt and HP change. Expect DEFEAT after four hits. Check V shows VICTORY for the surviving seat, then Play Again restores both heroes and restarts the patrol.
4. To win, lead the AI or anticipate an edge pause. A reproducible centered run uses fresh presses at about 3.74, 6.57, 8.82 and 14.59 seconds from countdown start. The test uses steps 449, 789, 1059 and 1751. Check that the winning player has 50 HP left.
5. For a shield interception, move right for about 0.2 s at countdown start and stop. A bot bolt should meet the shield near 12 s. The automated case holds right for 23 steps and checks the consumed shot and unchanged HP.

### Reproducing item 06

1. From a clean copy with Node 24, run `npm ci`, `npm ls --depth=0`, `npm run typecheck`, `npm test`, `npm run build` and `npm run preview`. The [offline duel tests](../tests/offline-duel.test.ts) compare both terminal outcomes across frame schedules and exercise the first frame after a long interruption.
2. Choose Play and switch tabs while moving during countdown. Wait longer than the remaining countdown. Return and confirm Paused replaces the controls. Press V and movement keys. No seat or position should change. Tab to Resume and press Enter. Movement and fire require fresh input.
3. Repeat with a bolt crossing the river. Try mouse resume. Compare the last frame before leaving with the first resumed frame. Check the bolt, shield, guide, HP and AI have not jumped. Check a pending Space press never fires by itself. Blur during results must leave the result available.
4. Run the [AI fixture](#reproducing-item-05) across four rounds with three replays. Include a hit, block and angled miss, both winners, seat changes and a fresh countdown after each replay. Watch for duplicate movement, fire or button behavior.
5. In both desktop browsers resize during movement, try both track ends from both seats and inspect keyboard focus at compact and wide sizes. At 480 × 320 temporarily lengthen Move to “Move left or right” and Switch seat to “Switch viewing seat”. Confirm all controls and the lower HP plate fit. Repeat the failed shield request and Retry check from item 04 with audio unavailable.

### Reproducing item 07

1. Run `npm test`. [Ability tests](../tests/abilities.test.ts) cover invalid definitions, distinct stats, reordered skills, hits, interceptions, cooldown edges, AI fallback, seat changes and replay. The [opponent fixture](../tests/opponent.test.ts) checks both AI kits in full matches.
2. Choose Play. Hold Space and F through countdown. Both skills should become Ready without launching. Release them. Tap F as the knight and check Hammer starts at 3.0s while Bolt stays ready. Immediately tap Space and check Bolt starts its own 1.0s recovery. Hold or repeat either key before readiness. The final positive value should be 0.1s. Require a fresh press after Ready.
3. Press V during recovery. Check the mage has Bolt and Dart. Click Dart and check its 2.0s recovery. Switch back and confirm the knight retained the earlier cooldown. Interrupt while cooling down, resume and check for a frozen timer and no queued attack.
4. Hold the mouse down on a disabled skill during countdown or cooldown. Release over it after Ready. Expect no cast until a fresh click. Tab to the ready second skill, hold Space, press V and release Space. No cast should transfer. Repeat with the mouse held during the swap. Tab and Enter on a ready skill should cast once.
5. Check both endpoints, keyboard focus and the longer labels from item 06 at 480 × 320 through 1280 × 720. Repeat in grayscale and reduced motion. At results both buttons show Finished. Play Again restores Locked, then Ready for both slots. Repeat the four-round sequence from item 06.

### Reproducing item 08

1. Run `npm test`. [Tactics tests](../tests/tactics.test.ts) cover dodging, the same shot against continued patrol, two threats, both limits, expiry and the shield's position at crossing. [Opponent tests](../tests/opponent.test.ts) check both kits on both routes, including a shot that still gets blocked after a clear forecast.
2. Open the start screen. Check Full river is selected. Use Tab and the arrow keys to change routes, then Tab to Play and press Enter. Repeat with mouse selection. Check focus and fit from 480 × 320 to 1280 × 720.
3. Select Fast center. The shield should begin on the right moving left, turn at 2 s and turn again at 4.4 s. No restart at activation. Full river should begin on the left moving right and turn at 4 s. Pause and resume during flight. Check that Play Again retains the chosen route and resets its position.
4. On Full river stay centered and tap Space at about 6.57 s from countdown start (release step 789). The bot should turn left briefly around 7.15 s, avoid the shot, then resume moving right. Exact inputs are sensitive to a few steps. Compare with the deterministic fixture in the tactics tests.
5. For reproducible centered victories, use fresh Bolt presses to release on steps 449, 1061, 1753 and 1885 for Full river, or 449, 1057, 1421 and 1753 for Fast center. Repeat for each local seat. Also try standing still without firing and check the AI can win.

### Reproducing item 09

1. Run `npm test`. [Projectile checks](../tests/projectiles.test.ts) exercise retirement and damage. [Feedback checks](../tests/feedback.test.ts) compare duplicate event delivery, replay, both seats and the same match with feedback muted or omitted. [Ability checks](../tests/abilities.test.ts) cover the Phase 2 checkpoint.
2. On Full river, stay centered as the knight. Tap Space to release on steps 449, 577 and 789 (about 3.74, 4.81 and 6.57 s from countdown start at 120 steps/s). Use controlled frames for exact timing. Check Bolt counts down independently of Hammer and requires a fresh press at Ready.
3. Expect a hit on the rival at step 501, a block at 635 and a miss at 920. Check a cross and Hit −25 by the target, Blocked above the shield, and Miss by the shooter without an impact. Pause during a hit. The first resumed frame should still show the same marks.
4. Wait for two hits on the knight at steps 1412 and 1417. Check separate labels and 30 HP. At 5 HP check the ! warning. The final hit should show only 5 HP lost. Check DEFEAT, switch seats for VICTORY and replay with fresh HP and no stale labels. Click Play Again and check the first Space reaches Bolt. Repeat the item 08 victory timings on both routes.
5. Repeat with sound muted before Play, grayscale and reduced motion. Compare HP, skill labels and result. Expect static marks, no launch pulse or moving recovery strip and no sound. Toggle sound by keyboard and mouse. Check that audio start failure still allows play.

### Reproducing item 10

1. Run `npm test`. [Control tests](../tests/controls.test.ts) cover independent owners, cancellation, plate bounds, invalid bindings and unavailable storage. Serve a production build. Record device, OS, browser, viewport, orientation and input type. Repeat T16 and T23 on a physical mobile browser before signing off.
2. Open Settings. Assign F to Move left while F is still the second skill. Expect a conflict and disabled Save. Try A, D, J, K and Q in action order, lower effects volume and check both display options. Save and reload. Check the HUD, movement, both skills and seat change. Verify Reset defaults followed by Escape preserves the changes. Save a reset during play, resume and check the original keys. With storage blocked, expect a warning and working controls for this visit.
3. T16 — Check both local seats at both ends. Keep health, guide, incoming shots and shield visible. Try 480 × 320, 844 × 390 and 1280 × 720. Lengthen Move to Move left or right and Switch seat to Switch viewing seat. Check focus, status text and safe areas. Open the menu in portrait, select Play and rotate to landscape. Countdown must wait for Resume.
4. T23 — On desktop hold a movement key and click a skill, then hold a direction button and use a skill key. On touch hold left, tap Bolt and the second skill with another finger. Only the selected skill should start recovery on each tap. Hold through unlock and verify a fresh press is required. Drag a skill press off the button. Check movement continues and that skill stays ready.
5. Cancel movement, change seats, resize, rotate and interrupt with active contacts. Repeat each separately. Expect neutral movement and no deferred cast. Resume explicitly after interruption or portrait. Repeat from the opposite seat and after Play Again. Check that mute persists before repeating the quiet item 09 fixture.
6. T16 — In portrait at 320 × 480, simulate 44 px above and 34 px below using `--safe-top` and `--safe-bottom`. Check Settings, both routes and the entire Play button. Reduce height to 420 px and scroll to Play. Start a duel, rotate to 844 × 390 and check that Resume starts the count at three.
7. T23 — Bind Move left to 1 and Bolt to 2. Hold 1, press and hold 2 while ready, then hold Shift. Release both digits before Shift. Movement should stop and a fresh 2 should cast once after recovery. Repeat from the other seat.

**Physical Android check over USB (optional setup).** With one authorized phone listed by `adb devices -l`, run `npm run build` and `npm run preview -- --port 4197 --strictPort`. In another terminal run `adb reverse --no-rebind tcp:4197 tcp:4197` and open `http://localhost:4197/` in the phone browser. This keeps the preview local. After testing, remove the mapping you created with `adb reverse --remove tcp:4197`.

Record T16 and T23 separately for each seat with the browser bars visible and collapsed where possible. Include thumb reach, cutout clearance, app switching during a two-finger hold, rotation and replay. Use actual touches on the device.

### Reproducing item 13

1. Run `npm test`. [Classic room tests](../tests/classic.test.ts) exercise real WebSocket clients on loopback. Check private visibility, old version rejection, third seat refusal, lobby replacement, duplicate Ready, identical step zero, both directions, locked casts, activation on step 360 and the first shared launch.
2. Run `npm run server` and serve a production build with `npm run preview -- --host 127.0.0.1`. Open two desktop windows. On A choose Classic PvP and Create room. Copy the code into B and join. Expect a knight on A and a mage on B. Check both see the same readiness labels. A third window should report a failed join.
3. Ready one seat only and wait. No countdown should run. Leave the lobby from the other seat and join again. Both must confirm again. When both are ready check one three-second countdown, movement on both banks and no queued cast. Each player should be below. Try V and check that neither seat changes.
4. Leave both heroes centered. As A, time fresh Bolt presses near 4, 6, 8 and 10 seconds from countdown start. Check the shared HP changes, VICTORY on A, DEFEAT on B and Main menu. Opening Settings on B must leave the room running. In a separate duel, choose Leave mid-fight. Expect a room closure message and no invented winner.
5. Stop the room server and try creating a room. Check that the error can be dismissed and Play vs AI still works, including pause, resume, seat swap and firing. Leave delay injection and exact perspective comparisons to item 14.

### Reproducing item 14

1. Run `npm test`. [Room checks](../tests/classic.test.ts) inject 100 ms round-trip delay and report sweep error. [Step fixtures](../tests/classic-sync.test.ts) exercise stale, duplicate and premature inputs, acknowledgements, interpolation, blocking, damage and results.
2. Set `COLYSEUS_LATENCY=100` for the server process and repeat the two-window setup in item 13. Hold right on both seats through step 220. Both should reach x 1212. On A tap Bolt when the displayed step is near 444, 702, 942, 1182 and 1422. These timings depend on scheduling. Aim for a block on the first shot and four hits afterward.
3. Capture the ordered Classic frame payloads from both WebSockets. Compare them at each matching round and step, including events, HP, sweeps and the sealed result. For each launch compare the sweep angle at the sent input's seenStep with the angle at launch. Verify that the UI shows complementary outcomes. Remove the delay setting for ordinary play.

### Reproducing item 15

1. Run `npm test`. Check lobby cancellation, expired movement, dropped pending casts, reserved seats, reconnect token rotation, silent restore, live shot impact and rejection of previous-round input.
2. Repeat item 14 with two windows. Choose Rematch on A and verify B sees the request while the result stays visible. Agree on B. Check one new countdown, 100 HP each, fresh shot IDs, no cooldowns or projectiles and both processed sequences at zero.
3. While moving, briefly disconnect A's WebSocket without reloading. Check the notice on B, continued room steps and neutral movement from the first post-drop frame. Restore connectivity within ten seconds. Check the same seat and require a fresh keypress. Repeat with one vote at results. Both votes must clear. Return to the menu on B and check A keeps its result with Rematch disabled.
4. Close one window in an active duel without firing. Let the seat expire. In a separate run stop the server with one active and one finished room. After retries, verify safe menu return, no winner for unfinished combat and no change to either sealed result.

## Core Acceptance Matrix

| ID | Exercise | Expected evidence |
|---|---|---|
| T01 | Hold left then right beyond each endpoint, release, repeat for both seats. | Body stays inside each legal interval, y stays fixed, release stops movement and the channel cannot be crossed. |
| T02 | Change browser size and aspect ratio during movement. | Both endpoints and the complete projectile path remain visible. No scroll, cropped bank or changed world bounds. |
| T03 | Run Two views, move right and project a diagonal bolt. | Each local hero is below, right stays right, directions and effects agree with projection, and state is unchanged by drawing. |
| T04 | Observe constant sweep across equal time samples, exact endpoints and Edge turn. Move during a turn. | Magnitude of angular rate stays constant. Overshoot reflects, direction reverses once per crossing and movement never resets aim. |
| T05 | Press while moving at a known angle, near a turn and at a turn. Move the cursor and release movement. | Bolt starts at that step's release point in the guide direction. Later aim and pointer motion do not bend it. |
| T06 | Replay identical step-indexed actions under slow, fast and irregular render pacing for the same simulated duration. | Same step count, positions within declared tolerance, same contact order, HP and outcome. Compare game time independently of rendered frames. |
| T07 | Run Clear crossing, retaining visual overlap after the hit. Then run a clean miss. | Exactly one hit event, configured HP loss once and shot retirement. A miss gives no hit or damage. |
| T08 | Compare Late interception and Early crossing. Place a hero directly behind the first contact. | First shot blocks once and does no damage. Second travels onward. The water itself never blocks. |
| T09 | Hold movement on both seats throughout countdown and observe the obstacle. | Both heroes can move within bounds. Obstacle continues and retains position across activation. |
| T10 | Press repeatedly and hold a skill before start, including the final disabled interval. | No launch, damage, cost or cooldown. No stored press fires on activation under the proposed fresh-press rule. |
| T11 | Compare the last locked step with the first legal fresh press after the start. | Phase opens once from the match clock. Earliest valid input succeeds and HUD lock matches the rule. |
| T12 | Deliver a lethal hit with another projectile still in flight, then press again. | HP reaches zero, one terminal result is sealed and late hits or presses cannot change it. |
| T13 | Repeat with A winning and B winning. Review both local views. | Winner sees VICTORY, loser sees DEFEAT. The recorded winner ID is the same for both. |
| T14 | Give the bot boundary, early cast and blocked-shot situations. Then play against it. | Same restrictions as human. Bot can move during countdown, attack legally, defeat an idle hero and be beaten. |
| T15 | With cooldowns enabled, repeat, hold and deliver duplicate presses for both controllers around ready time. | Exactly one accepted cast per valid activation. Early requests spend nothing. Display and legal readiness agree. |
| T16 | Check compact and wide landscape, both end positions, longer labels, keyboard focus and later touch safe areas. | Hero, aim, blocker, incoming shot, health and status stay visible. No inaccessible or overlapping actions. |
| T17 | In Classic, join from two clients, start together, move, block a shot and finish. | Both see themselves below. Compare the same authoritative step for positions, sweep, contacts, HP, start and terminal result. |

## Regression and Expansion Checks

| ID | Exercise | Expected evidence |
|---|---|---|
| T18 | Run Edge turn for the blocker with varied render timing. | Predictable speed, no teleport, no drift out of the channel and no reset at start. |
| T19 | Cross a moving target in one step, graze an edge, reverse mid-step and expire just before a contact. | Earliest valid contact wins even without endpoint overlap. Expired shots cannot damage. Exact ties follow Q15. |
| T20 | Run Final exchange. Reverse iteration order and repeat. Replay the match. | One outcome under Q16 independent of ordering. Replay clears input, events, shots, AI state, cooldowns and old result. |
| T21 | Hide the tab while moving, restore it, deny audio playback and simulate an asset failure. | No stuck movement, automatic pending cast or burst of catch-up damage. Muted play works. Failed loading allows recovery before start. |
| T22 | Compare hit, miss and block in grayscale, with effects muted and reduced motion active. | All outcomes and remaining HP are identifiable. Effects never change timing. |
| T23 | Hold left, tap a skill with a second finger, release it, then cancel the movement pointer. Rotate or resize. | Casting does not release movement. Cancellation stops the intended action. Resuming does not replay touches. |
| T24 | Inject controlled delay, stale or duplicate inputs and invalid state claims into a test room. | Server accepts legal actions once and owns position, aim, damage and result. Clients converge without duplicate effects. Record release error. |
| T25 | Leave, disconnect, idle, reconnect, cancel before start, interrupt room and request rematch. | Approved policy is visible. No fabricated settlement, no local room pause and no stale state on rejoin or rematch. |
| T26 | Equip owned, incompatible, duplicate and unavailable items. Restart and attempt a stale loadout. | Legal changes persist. Invalid combinations fail with an explanation. Accepted match stats stay fixed. |
| T27 | Replay a result delivery and interrupt settlement before retry. | Official history, rating and any approved rewards apply once under the same settlement key. |
| T28 | Run Android and browser builds, background the app and return. Check supported cross-play with a real room. | Shared rule outcomes, safe controls, correct lifecycle recovery and documented limits per device. |

## Playtest Notes

Ask a new player to start an AI duel without coaching. Watch whether they identify their hero, try to drag the aim arrow, notice countdown movement and tell why a shot failed. Afterward ask where they expected the next shot to travel. Record observed behavior separately from proposed changes.

For performance runs log platform, browser, viewport, input, active effects, frame pacing, time under load, missed steps and thermal or battery symptoms where observable. A short desktop trial cannot verify sustained mobile performance.

## Evidence Format

| Item | Required record |
|---|---|
| Context | Date, build or commit, test IDs, platform, viewport and input |
| Reproduction | Starting fixture, tuning revision, action sequence, seat and clock conditions |
| Finding | Expected result, observed result and status |
| Follow-up | Evidence location, limitations, related Q number and next check |

Write results to the existing tracker. Keep this matrix as the specification.
