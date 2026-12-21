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

The following versions are built for G-02 through item 02. See the [device QA log](progress-tracker.md#device-qa-log), [movement fixture](test-plan.md#reproducing-item-01), [sweep fixture](test-plan.md#reproducing-item-02) and [art record](../src/assets/README.md).

| Component and path | Inputs and output | Appearance and checks | Deferred variants |
|---|---|---|---|
| ArenaView · `src/client/ArenaView.ts` | Training map, seat, clock, viewport and movement intent. Schedules the local steps and draws the projected match. | Fixed grass and river backdrop, centered fit, both endpoints, resize, unavailable asset and Retry | Alternate themes and later combat layers |
| HeroView · `src/client/HeroView.ts` | Seat, projected body center and viewer. Displays knight or mage. | Distinct static silhouettes, contact shadow, local ring. Checked idle, horizontal travel, both limits and switch. | Animated poses, G-03 |
| HeroStatus · `src/ui/HeroStatus.ts` | Local flag selects identity only. | YOU below the local ring clears the sweep. RIVAL stays above with a pointer. Both seats and edges checked. | Numeric HP and fill in item 03, later statuses |
| AimGuide · `src/client/AimGuide.ts` | Local projected origin and unit direction from the current step. | Open cyan arrow with ink keyline and launch ring. Both limits, movement, resize and seat swap checked. | Countdown and elimination visibility |
| BlockerView · `src/client/BlockerView.ts` | Projected center, configured radius and direction sign. | Round bronze shield with a short white wake on the trailing side. Both turns and seats checked. | Interception feedback in item 03 |
| KeyboardHints · `src/ui/KeyboardHints.ts`, `index.html`, `src/ui/arena.css` | Intent, bindings, display height and seat. Emits switch and announces the controlled hero. | `#controls`, `.movement`, `kbd.pressed`, `#swap`, `#identity`. Checked neutral, pressed, opposing keys, visible Tab focus, click, V, narrow strip and blur. | Touch belongs to MovePad |

## Shared Style Foundation

Use [design.md](../design.md) and [ui-tokens.md](ui-tokens.md). Prefer a shared binding label, focus treatment, action button and status plate where reuse exists. Keep world anchors in the projected arena layer and screen controls in the HUD layer. UI code may request actions and must never assign combat state.

---

## Planned Components

Paths in the following tables are relative to the indicated proposed directory. Each row is planned, including later variants.

### Arena and effects · `src/client/`

| Component | Proposed file | Input and states | Used by |
|---|---|---|---|
| ProjectileView | `ProjectileView.ts` | Shot ID, ownership and position. Outgoing, incoming and retired | G-02 |
| ImpactView | `ImpactView.ts` | Event ID, location and kind. Hit, block and reduced motion. A miss leaves no hit mark. | G-02 |

### Match interface · `src/ui/`

| Component | Proposed file | Input and states | Used by |
|---|---|---|---|
| PhaseBanner | `PhaseBanner.ts` | Phase, authoritative remaining time and status. Countdown, start, minimized and interruption | G-02 |
| SkillTile | `SkillTile.ts` | Skill ID, binding and availability. Ready, focus, pressed, phase lock, future cooldown. Emits one press. | G-02 |
| MovePad | `MovePad.ts` | Owned pointer and direction. Left, neutral, right, cancel and release. Touch in Phase 3. | G-02 |
| LoadingPanel | `LoadingPanel.ts` | Stage, measured progress when known, failure, retry and later room waiting | G-01 |
| ResultPanel | `ResultPanel.ts` | Sealed result and local seat. Win, loss, policy-specific alternatives, replay and menu | G-03 |

### Menus and future systems · `src/ui/`

| Component | Proposed file | Input and states | Used by |
|---|---|---|---|
| ActionButton | `ActionButton.ts` | Label, action and enabled state. Focus, press, disabled and pending | M-01, M-02, G-03 |
| ModePicker | `ModePicker.ts` | Supported modes. Available, selected and coming later | M-01, M-02 |
| HeroSummary | `HeroSummary.ts` | Preset portrait initially. Later selected, locked, details, skills and change action | M-01, M-04, G-01 |
| SettingsPanel | `SettingsPanel.ts` | Audio, graphics, input and accessibility preferences. Change, conflict, reset and save failure | M-03 |
| LoadoutGrid | `LoadoutGrid.ts` | Data-driven slots and items. Empty, equipped, incompatible and restricted | M-04, M-05 |
| UnlockPanel | `UnlockPanel.ts` | Hero availability, owned, locked, pending and failed | M-06 |
| ProfilePanel | `ProfilePanel.ts` | Profile and verified progress. Empty, ready and unavailable | M-07 |
| StandingsList | `StandingsList.ts` | Official history and rank. Loading, empty, populated and pending | M-08 |
| RoomPanel | `RoomPanel.ts` | Room code, seats and readiness. Join, invalid, full, waiting, ready and disconnected | M-09 |

## Gallery

No separate gallery is required for the prototype. Use a repeatable game state or direct screen fixture. Show both seats, near-edge heroes, center interception, bright water, low health, phase lock, legal activation, future cooldowns and results. Check keyboard focus, two-finger input when supported and the reduced-motion treatment. Link actual evidence when promoting entries.
