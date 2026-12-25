# UI Rules

Use the [design guide](../design.md) for visual direction, [tokens](ui-tokens.md) for roles and the [registry](ui-registry.md) before creating a widget. Screen IDs follow the [project overview](project-overview.md). These rules describe intended behavior. Exact controls and layout measurements remain open.

---

## Fonts and Typography Hierarchy

Use the display role for one primary moment such as countdown or outcome. Keep labels, HP and cooldowns legible over any arena by providing a dark plate or outline. Maintain stable digit positions. Keep headings short, let supporting text wrap and retain complete names in detail views. Fall back to a readable system font while original assets are being selected.

## Shells and Layout

### Menu

Keep an obvious Play action on the left, open scenery through the middle and a selected-hero summary on the right. A compact top row can link available sections. The narrow layout prioritizes Play, current hero and settings, with secondary destinations accessible from an overflow menu. Remove unavailable decoration before compressing text.

### Arena

Fit the entire fixed world inside the available landscape area. Place the opponent on top and local hero below in both views. Keep the central channel continuously visible. It must remain possible to see a projectile crossing in front of the obstacle and react to it.

- **Top center** carries countdown and match status. An optional future timer gets this space only after timing rules exist.
- **Above each hero** show a stable identity marker, health fill, readable HP and applicable status icons. Clamp plates within view. Offset an overlapping plate away from the launch anchor.
- **At the local hero** attach the open arrow to the launch point. Keep it visible and moving during active combat, including while a skill is unavailable. Never imply manual steering.
- **Lower left** can hold a two-direction touch pad. **Lower right** can hold the skill group. On desktop show configured bindings and concise hints. A single skill gets a single usable tile.
- **Outer edge** can hold an offline pause action if approved. The pause icon in the reference does not grant control of a live online room.

At either endpoint, if a control covers the hero, aim, health, obstacle or threat path, reserve a control strip and refit the complete arena above it. Avoid shrinking only one player's travel range. On portrait devices propose a landscape prompt, keep menus navigable and clear held controls. In online play communicate that the room can continue.

## Navigation, Cards and Lists

Give each screen a single obvious next action. Back returns to the prior menu without changing a confirmed loadout. Use the same hero summary in browsing, selection and match preparation. Distinguish selected, available, locked and unavailable through text and shape. Show equipment slots from the current rules. A locked entry needs a reason. Skip empty reward, currency or ad surfaces.

## Buttons, Forms and Inputs

| Input | Behavior |
|---|---|
| Desktop keyboard | Hold horizontal movement, release to stop and press the configured skill key independently. Avoid intercepting typing in settings or room-code fields. |
| Mouse | Navigate menus and optionally press enabled UI controls. Pointer coordinates do not determine launch direction. |
| Mobile touch | Track each finger independently. Permit moving with one finger and pressing a skill with another. Support safe cancellation outside the control. |
| Rebinding | Display the current binding, flag conflicts and allow reset. Refresh the HUD when a change is accepted. |
| Focus loss | Clear held movement and pending casts. In an offline countdown or fight, replace controls with Paused and Resume. Keep the arena visible. Require explicit resume and fresh input. |

Buttons provide keyboard focus, press feedback and a named unavailable state. Pressing a disabled tile never queues a launch or consumes a cooldown. A cooldown shows remaining time while positive, then clears only on authoritative readiness. Avoid a rounded zero that appears ready early. During countdown display phase lock instead of a fabricated cooldown.

**Item 07 desktop trial.** Space and F match the two skill tiles. Show the name and Ready, positive tenths rounded up, Locked or Finished. Compact controls stack name and state and omit the glyph. Space and Enter retain native activation when a button has focus. Discard a click begun on a disabled tile and cancel held skill activation when changing seats or pausing.

## Empty, Loading and Error States

| Situation | What the player sees | Action |
|---|---|---|
| Loading assets | Current stage or measured progress | Retry or return if loading fails |
| Waiting for remote readiness | Explicit waiting state, separate from asset progress | Leave room under the active policy |
| Missing or rejected loadout | Affected hero or item and reason | Correct selection |
| Reconnecting | Connection status, no invented result | Rejoin if permitted or return safely |
| Unavailable mode | “Coming later” or a concrete reason | Keep it noninteractive or omit it |
| No history | “No matches yet” | Return to Play |

## Screen Specifications

| ID | Composition and behavior |
|---|---|
| M-01 | Play, current hero and a Shield route radio group. Default to Full river. Allow mouse and arrow-key selection of Fast center before Play. Keep the route across replay. Keep room to see the arena backdrop. |
| M-02 | Player vs AI first. Classic PvP and Ranked PvP stay unavailable until verified. A combined start screen is adequate for Phase 1. |
| M-03 | Master, effects and music volumes, graphics quality, bindings, motion and readability preferences. Add language only with localization. Store valid preferences locally where practical. |
| M-04 | Browse available and locked heroes, review attributes and skill descriptions, then select and confirm. |
| M-05 | Compare available items, show valid slots and stat changes, equip or remove and confirm. Explain mode restrictions before play. |
| M-06 | Show ownership, availability and approved unlock method. Omit invented prices and payment controls. |
| M-07 | Display stored profile and real progression. Provide a recoverable load failure. |
| M-08 | Show official standings and history. Pending changes stay visibly pending. |
| M-09 | Create or enter a code, handle invalid or full rooms, show both readiness states, then hand off to G-01. |
| G-01 | Show actual readiness, selected heroes and arena if available. Optional tip — “Move to line up the arrow. Press your skill to fire.” |
| G-02 | During countdown show moving heroes and blocker, locked skill, and proposed early sweep. At activation remove the lock. Keep block, hit and miss visually distinct. Freeze official results before any ending effects. |
| G-03 | Present VICTORY or DEFEAT from the local seat. Use distinct text for any approved draw, cancellation or interruption. Show only tracked stats. Offer Play Again offline or Rematch and Main menu in Classic. |

### Item 15 · Recovery and rematch

- Explain the running clock, same-window reconnect deadline and exit policy before Ready. During combat show Leave and distinguish a local reconnect from a rival reconnect.
- Keep a received result visible if the room closes. Show whose vote is outstanding. Disable Rematch while waiting, disconnected or missing a rival. Clear both votes on a drop and release focus when the next countdown starts.

### Item 13 · Classic private room

- M-01 offers Play vs AI and Classic PvP. The route choice applies only to AI. M-09 shows Full river, Create room and Join. Display the case-sensitive room code, mark the local hero and show both seat states. Allow returning to the menu or correcting a failed join.
- Enable Ready after the local arena loads and both seats fill. Show the room until the first shared frame arrives. Reset readiness after a lobby departure. Never expose Switch seat in Classic.
- During a Classic duel, Settings and focus loss clear controls while the match continues. Show Main menu after results. If the room closes before the outcome, offer a return without claiming a win.

### Item 10 · Controls and settings trial

- In short portrait menus, shrink the knight preview and omit the gameplay tip as needed. Keep route selection and Play together and allow scrolling when the safe area is too short.
- Match shortcuts to the key label at press time. Releasing the same physical key ends the hold even if Shift changed the character in the meantime.
- M-01 and G-02 share Settings. The sliders button opens M-03. Save applies all five unique shortcuts, effects volume from 0 to 100, reduced motion and dim scenery. Effects are the only audio in the current build. The speaker toggles volume between zero and the last nonzero level in this visit. Save valid preferences locally. Warn if saving fails and allow play.
- Highlight duplicate bindings and disable Save until resolved. Reset defaults edits the draft. Close or Escape discards it. Keep game shortcuts out of the dialog. Refresh the displayed keys after saving. Opening settings during countdown or combat requires explicit Resume afterward.
- G-02 reserves a lower strip on touch screens. Hold a direction on the left while tapping a ready tile on the right. Release inside to cast once. Dragging out cancels that press. Clear contacts on resize. Show a landscape prompt in portrait during a duel and pause until explicit Resume. Keep the menu and settings usable in portrait.

### Item 09 · Combat feedback

- M-01 and G-02 share a speaker button. Show waves when enabled, an × when muted and a disabled control when audio fails. Keep the choice for replays. Return keyboard control to the arena when closing Resume or Play Again.
- G-02 shows the HP change immediately. Use a cross with the amount lost beside the target, a fan and Blocked above the shield, or silent Miss text beside the shooter. Stack close hits in separate rows. Show ! at positive HP up to a provisional 25%.
- Keep cooldown tenths visible until Ready. Under reduced motion omit the launch ring, trailing loss and moving recovery strip. Hold contact marks still until expiry. Pause freezes the display.

## Copy, Motion and Accessibility

- Use direct language. “Blocked” belongs at an interception. “Ready” belongs on a usable skill. Do not show a damage number for a block.
- Give controls accessible names, visible keyboard focus, meaningful order and usable targets. Where needed, provide accessible HTML equivalents for canvas controls without creating duplicate actions.
- Keep critical cues visible without sound or color. Use different shape and timing for a splash against cover and a hit on a hero. Offer reduced decorative motion and configurable audio.
- Announce phase and result changes once. Avoid announcing every render tick. Keep optional haptics outside combat logic.
- Verify both movement extremes, long text, bright and muted themes, input cancellation and reduced motion. Record what was checked in the [test plan workflow](test-plan.md).

## Do Nots

Do not crop the arena to fill the screen, obscure a legal position, use free mouse aim, animate a disabled ability as ready, duplicate a component, invent placeholder account data as real, or let a menu transition decide the start or end of combat.
