# UI Registry

Search by responsibility before creating a component. Reuse an existing implementation or extend its variants. The [screen rules](ui-rules.md) describe behavior, [tokens](ui-tokens.md) describe appearance, and the [tracker](progress-tracker.md) records evidence.

---

## How to Use

1. Look for the component in Built Components, then Planned Components. Keep a single entry for each responsibility.
2. Choose the smallest useful version for the current [build item](build-plan.md). The names and paths below are proposals. A simple drawing function can satisfy an early component.
3. Once verified, move the entry to Built Components with actual path, inputs, variants, token roles, consumers, tested states and evidence. Use needs-review for known gaps.
4. Add a planned entry before building a distinct new responsibility. Record exceptions to the shared design in the tracker.

### Entry format

| Field | Record |
|---|---|
| Component and path | Exported name and actual relative source path |
| Status | Planned, needs-review or built |
| Inputs and outputs | Read-only view data and actions emitted |
| Appearance | Token roles and variants, plus actual classes for HTML where applicable |
| States and checks | Normal, boundary, unavailable, failure and accessibility checks that apply |
| Used by | Screen IDs and relevant build items |
| Evidence | Test, fixture or manual check and the tracker entry |

## Built Components

These versions cover Play, Settings, Classic rooms and G-01 through G-03. Item 10 touch controls need physical mobile review. See the [device QA log](progress-tracker.md#device-qa-log), [room checks](test-plan.md#reproducing-item-13), [desktop and emulation checks](test-plan.md#reproducing-item-10) and [art record](../src/assets/README.md).

| Component and path | Inputs and output | Appearance and checks | Deferred variants |
|---|---|---|---|
| ClassicPanel · `src/ui/ClassicPanel.ts`, `src/ui/classic.css`, `index.html` | M-01 opens M-09. Create or join by code, review the reconnect policy and confirm readiness after load. | `#room` uses the existing panel, gold actions and cyan status labels. Checked both seats, unavailable room, third player, readiness, exit, shared countdown and return after interruption. | Public pairing |
| Play and loading · `index.html`, `src/ui/arena.css`, `src/main.ts`, `src/client/ArenaView.ts` | Play vs AI uses the chosen shield route. Classic PvP opens M-09. Texture readiness gates play. | `#start` uses the river and knight, gold `.primary` action and visible keyboard focus. The `.route` radio group uses a filled circle and cyan border on the selected route. Checked keyboard focus, mouse selection, compact portrait fit and scrolling to Play with simulated insets. Item 06 checked `#loading`, missing shield and Retry. | Hero selection |
| Sound toggle · `src/client/combat-audio.ts`, `index.html`, `src/ui/arena.css` | M-01 and G-02 share one `#sound` button and optional audio context. | Waves or ×, pressed state and focus ring. Checked keyboard and mouse, mute through replay and reload, disabled on creation or resume failure. | Music |
| SettingsPanel · `src/ui/SettingsPanel.ts`, `src/ui/settings.css`, `index.html` | M-03 edits local input, effects and display preferences. | `#preferences` dialog with focus, cyan accents and gold Save. Checked conflict, cancel, reset, reload, blocked storage and pause. | Graphics quality and other audio channels |
| MovePad · `src/ui/MovePad.ts`, `src/input/pointer.ts` | G-02 direction hold from a pointer or focused button. | `#left` and `#right` show gold when moving. Checked drag-out, cancellation, simultaneous casts, rotation and reset. | Needs physical review |
| ArenaView · `src/client/ArenaView.ts` | Local training match and clock or Classic frames and assigned seat. Suspends offline play and resets both controllers on replay. | Centered fit, safe insets, portrait pause, endpoints, resize, AI seat transfer, replay and cleanup. Checked both Classic views with YOU below, P1 or P2 above, no seat switch and no pause on Settings. | Alternate themes |
| MatchPanels · `src/ui/MatchPanels.ts` | Phase, remaining count, pause state, sealed result, viewer and Classic presence. Emits offline resume and replay or Classic leave, rematch and menu return. | Top-center `#phase` with reconnect notice, `#result` with gold victory, coral defeat or white draw. `#pause` replaces offline controls and hides the phase banner. Checked Resume, focus release, both outcomes, `#exit-duel`, vote labels and disabled Rematch on departure. | Match history |
| HeroView · `src/client/HeroView.ts` | Hero ID, maximum HP, seat, projected body center and viewer. Displays knight or mage. | Distinct static silhouettes, contact shadow, local ring. Checked idle, horizontal travel, both limits and switch. | Animated poses, G-03 |
| HeroStatus · `src/ui/HeroStatus.ts` | Position, local flag, rival label, HP, maximum HP, elapsed time, plate scale and reduced motion. | Dark plate, YOU and AI or P1/P2, immediate HP number and fill. Gold ! at low HP. White loss segment in normal motion. Checked both seats, full, damaged, low, zero and edge clearance. | Later statuses |
| AimGuide · `src/client/AimGuide.ts` | Local projected origin, unit direction and visibility. | Open cyan arrow with ink keyline and launch ring. Checked turns, resize, countdown, seat swap and hiding at zero HP. | Status effects |
| BlockerView · `src/client/BlockerView.ts` | Projected center, configured radius and direction sign. | Round bronze shield with a short white wake on the trailing side. Full river and Fast center use the same body. Both turns and seats checked. | Alternate themes |
| ProjectileView · `src/client/ProjectileView.ts` | Live bolts, viewing seat and reduced motion. | Solid cyan outgoing or coral incoming point with ink outline. Body scales with projectile radius. Checked mid-flight swap, retirement and reduced motion without tail. | Further effects |
| ImpactView · `src/client/ImpactView.ts` | Shot event, viewer, hero positions, plate scale, elapsed time and reduced motion. | Launch ring, coral cross and damage, white spray and Blocked, Miss beside shooter. Checked stacked hits, grayscale, static marks, pause, seat swap and replay. | Alternate skills |
| KeyboardHints · `src/ui/KeyboardHints.ts`, `index.html`, `src/ui/arena.css` | Movement, seat, kit, bindings and match readiness. Announces the controlled hero and emits slot requests. Seat changes are offline only. | `#controls`, `.movement`, `#skills`, `kbd.pressed`, `#swap`, `#identity`. Checked both seats, Classic swap suppression, custom bindings, compact strip, focus and longer labels. | Physical review |
| SkillTile · `src/ui/SkillTile.ts`, `#skill-template` | G-02 skill name, shortcut, glyph and simulation state. Requests one slot. | `.skill` uses local cyan for Ready, muted lock and gold positive tenths over dark backing. Recovery strip follows remaining steps and hides in reduced motion. Checked Locked, Ready, cooldown, Finished, pointer holds and keyboard activation. Compact mode retains names and states in two lines. Checked independent touch release and cancellation in emulation. | Physical review |

## Shared Style Foundation

Item 14 checks both Classic views with [rival interpolation](../src/client/projection.ts). Only the rival and its attached labels blend between adjacent poses. The guide, shots and contact events use the received step.

Item 15 clears ArenaView controls, interpolation, effects and sound on a restored frame or new round. A live shot in a restored frame can still play its impact once. Reconnection never repeats its launch.

Use [design.md](../design.md) and [ui-tokens.md](ui-tokens.md). Prefer a shared binding label, focus treatment, action button and status plate where reuse exists. Keep world anchors in the projected arena layer and screen controls in the HUD layer. UI code may request actions and must never assign combat state.

---

## Planned Components

Paths in the following tables are relative to the indicated proposed directory. Each row is planned, including later variants.

### Menus and future systems · `src/ui/`

| Component | Proposed file | Input and states | Used by |
|---|---|---|---|
| ActionButton | `ActionButton.ts` | Label, action and enabled state. Focus, press, disabled and pending | M-01, M-02, G-03 |
| ModePicker | `ModePicker.ts` | Supported modes. Available, selected and coming later | M-01, M-02 |
| HeroSummary | `HeroSummary.ts` | Preset portrait initially. Later selected, locked, details, skills and change action | M-01, M-04, G-01 |
| LoadoutGrid | `LoadoutGrid.ts` | Data-driven slots and items. Empty, equipped, incompatible and restricted | M-04, M-05 |
| UnlockPanel | `UnlockPanel.ts` | Hero availability, owned, locked, pending and failed | M-06 |
| ProfilePanel | `ProfilePanel.ts` | Profile and verified progress. Empty, ready and unavailable | M-07 |
| StandingsList | `StandingsList.ts` | Official history and rank. Loading, empty, populated and pending | M-08 |
| RoomPanel | `RoomPanel.ts` | Room code, seats and readiness. Join, invalid, full, waiting, ready and disconnected | M-09 |

## Gallery

No separate gallery is required for the prototype. Use a repeatable game state or direct screen fixture. Show both seats, near-edge heroes, center interception, bright water, low health, phase lock, legal activation, cooldowns and results. Check keyboard focus, two-finger input when supported and the reduced-motion treatment. Link actual evidence when promoting entries.
