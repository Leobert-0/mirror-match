# Combat Systems

Read this before changing movement, aim, abilities, AI, collision or match results. It defines what players can do. The [architecture](architecture.md) owns coordinate transforms and simulation order. Decisions marked Q refer to the [open questions](progress-tracker.md). Examples describe proposed fixtures, never tuned balance.

---

## Match Contract

Two heroes occupy opposing horizontal tracks. Each sees themselves on the lower track. One central obstacle moves independently. The two training kits share Bolt and each adds a different second projectile. Both controllers submit legal actions to the same rules.

| Phase | Heroes | Obstacle | Aim | Cast and damage |
|---|---|---|---|---|
| Preparation | Confirm mode and default or valid loadout | Select map definition | Initialize | Disabled |
| Loading | Place heroes when ready | Initialize once | Initialize once | Disabled |
| Countdown | Both may move within bounds | Moves continuously | Early sweep proposed in Q06 | Reject attacks, spend nothing, deal no damage |
| Active | Both may move within bounds | Continues without reset | Visible, automatic sweep | Validate and resolve |
| Ending | Lock new combat | No further hits | Hide guide | Seal result once |
| Results | No match input | No combat | Hidden | No changes to outcome |

**Start boundary.** One match clock decides the first active step. The item 04 trial runs movement, sweep and shield for three seconds before enabling attacks. Discard every early press and require a fresh press after activation. Held movement crosses the boundary uninterrupted. The countdown and FIGHT! cue reflect simulation state.

**Finish boundary.** Resolve the final permitted damage, identify eliminated heroes and seal the outcome before showing poses, sound or summary. Ignore later impacts, repeated requests and delayed presentation events. On a fresh duel reset positions, sweep phases, cooldowns, health, inputs, active shots, events and AI memory.

## Movement and Arena

- Accept left, right or neutral. Clamp the hero's playable body to its own track. Keep its vertical coordinate fixed. Release or loss of input returns to neutral. Proposed rule for opposing inputs is neutral.
- Apply configured speed over elapsed simulation time. Decorative running, leaning or casting cannot shift the collision body. Define future dashes and speed modifiers explicitly and keep them within permitted territory.
- Each map specifies both tracks, legal extents, spawns, the channel and the obstacle's path. Moving between visual themes should preserve reaction time, cover and reachable angles. Test both viewpoints.
- The channel separates movement areas. Its open surface permits ordinary projectiles. The moving object is the physical blocker. A moving wake, splash or snowflake is decorative.

## Automatic Oscillating Aim

**Confirmed.** Anchor a directional marker to the moving hero. Sweep left to right and back around the direction facing the other bank. Angular speed stays constant until the sign changes at either configured limit. Only time and the rules advance aim. A cast request contains no cursor location, target position or angle.

### Proposed sweep convention

Measure a signed angle from straight across the channel. Negative points toward screen left, positive toward screen right. Use symmetrical bounds for the first experiment and keep the forward component toward the opponent. Magnitude, starting phase and whether both heroes begin in sync remain tuning choices.

1. Advance by angular speed times simulation step duration in the current direction.
2. When the sweep reaches a limit, reverse. Reflect any distance left over in that step back into the allowed interval. Handle more than one crossing if necessary.
3. At an exact endpoint, keep the endpoint for that instant and set the next direction inward. Do not hold at the end or ease into a turn.
4. Use the same angle and launch anchor for the visible guide and the firing calculation. Preserve sweep phase when the hero moves or the window resizes.

**Boundary example.** If the angle is one degree short of its right limit and advances three degrees, it finishes two degrees inside the limit, traveling left. These numbers illustrate reflection only.

### Activation and release

| Case | Required behavior or proposal |
|---|---|
| Ordinary skill | Launch on a valid press using the current simulated direction. The proposed prototype has no wind-up. |
| In flight | Keep the sampled direction. Walking, reversing the sweep or pressing again cannot bend that shot. |
| Invalid request | Reject before spawning effects, spending resources or starting a cooldown. |
| Cooldown, when present | Use the simulation's ready time. A repeated edge before readiness fails. First eligible fresh press at or after readiness may succeed. |
| Delayed skill, future | Q07 proposes sampling on actual release and telegraphing it. Decide cancellation, stun and cost timing per skill. |
| Non-directional skill, future | Explicitly declare self, area or other targeting. Keep the standard projectile on automatic aim. |
| Incapacitation, future | Q08 proposes continuing aim while stunned, blocking casts until recovery, then hiding the indicator at elimination. |

The sweep rate describes rotation. Projectile speed describes distance traveled over time. Changing one must leave the other unchanged.

---

## Projectiles and Interception

### Ordinary shot

**Item 07 trial.** All three skills in `src/content/training.ts` are ordinary projectiles. A fresh, ready press fires once, with an independent cooldown and no resource or wind-up. Both heroes must have positive HP. Ordinary shots pass through one another. Tangent contact and contact exactly at the travel limit count. The blocker wins an exact tie. See [trial values](progress-tracker.md#decisions-made-during-build).

| Stage | Rule |
|---|---|
| Validate | Check match, owner, phase, living state, skill membership, availability and any cost. AI uses this same check. |
| Spawn | Assign a unique shot ID, owner, launch point, direction and skill parameters. Aim is captured once. |
| Travel | Advance by simulated time. Watch the segment actually crossed, including motion of possible targets. |
| Find contact | Consider only eligible targets within remaining lifetime, range and playable bounds. Resolve the earliest contact along the valid path. |
| Block | Consume an eligible shot at the moving blocker. Emit distinct feedback. A hero behind it takes no damage from it. |
| Hit | Apply the configured effect to the opponent once. Clamp health at zero, report the HP actually lost in one hit event and consume the ordinary shot. |
| Miss | Report one miss on expiry, range limit or exit without contact. Deal no damage and play no impact cue. Discard shots cleared at match end silently. |

**Proposed tie handling.** If the same projectile reaches a blocker and a hero at precisely the same time, favor the blocker. Use stable target IDs for remaining equal-time ties. Keep this separate from two different shots eliminating both heroes. See Q15 and Q16.

**Crossing example.** A bolt is launched while the blocker is left of its path. During flight the blocker moves right. If both occupy the crossing together, the shot is blocked. If the blocker has passed by the time the bolt arrives, the shot can continue. A line-of-sight check only at launch would give the wrong answer.

### Central obstacle

Use a single visible body traveling automatically at a constant default speed along a predefined horizontal path. Reverse predictably at its ends for Phase 1, preserving overrun distance. Keep its path, speed, starting position, direction, collision dimensions and artwork configurable. It moves during countdown and combat independent of input, frame rate and camera.

**Item 08 trial.** Choose one of two routes before Play. Full river starts at x 360 heading right at 210 units/s between 80 and 1200. Fast center starts at x 880 heading left at 300 units/s between 280 and 1000. Both use the same radius 36 shield at y 360 and reflect at constant speed. A replay starts the chosen route from its initial pose.

One optional visual concept is a small ferry carrying a bright sail. A floating rock, an ice formation or a drone can serve other themes. Its collision silhouette must remain legible. Destruction, health, rewards, variable paths, looping and additional hazards need separate decisions. Never infer obstacle health from a reference label.

### Future exceptions

Define per-ability rules for shields, block immunity, piercing, multiple contacts, status effects, areas and projectile interactions. Record eligible targets, maximum contacts, re-hit policy and expiration. An ordinary shot always retains its standard interception behavior. Q11 proposes that shots pass each other in the first prototype.

## Hero and Item Model

**Item 07 trial.** The knight and mage each start with 100 HP, radius 42 and a speed of 360 world units/s. Each hero defines its own stats and ordered skill IDs. The following values are experiments.

| Skill | Hero and key | Damage | Speed in units/s | Radius | Cooldown |
|---|---|---|---|---|---|
| Bolt | Both · Space | 25 | 600 | 11 | 1 s |
| Hammer | Knight · F | 40 | 440 | 18 | 3 s |
| Dart | Mage · F | 20 | 900 | 8 | 2 s |

Each release samples the sweep and launch origin after movement and earlier contacts. Only an accepted cast starts that slot's cooldown, including on a subsequent miss or block. Other slots stay available. The first legal press per seat in a step wins. Discard further presses in that step, held keys, unavailable slots and early requests. Pause freezes recovery. A seat swap leaves cooldowns with their heroes. Replay resets both kits.

**Future.** Compose each hero’s kit from reusable effects in the shared combat loop.

| Family | Possible variation | Counterplay to evaluate |
|---|---|---|
| Projectile | Fast narrow shot, slow heavy shot, spread or delayed volley | Telegraph, width, speed, recovery and blocker interaction |
| Defense | Shield or temporary resistance | Duration, visible break or expiry and opportunity cost |
| Control | Slow, displacement or a brief status | Warning, recovery and a legal position after the effect |
| Mobility | Horizontal dash | Endpoint limits, clear recovery and whether travel grants protection |
| Utility | Buff or area effect | Targeting rule, readable area and time to respond |

Review damage, survivability, mobility, reliability, cooldown, projectile size and defense together. A hero should have an identifiable weakness. Test mirrored and mixed matchups before adopting values.

Items may eventually modify health, damage, defense, movement speed, projectile speed, cooldown or conditional shields. Separate an item definition from an owned instance and a selected loadout. Validate ownership, slot category, duplicates and mode restrictions when equipping and again before the match. Proposed order is base attributes, approved flat changes, approved relative modifiers, then documented caps. Freeze the accepted starting loadout for the match. Formulas and caps remain open.

For Ranked, compare normalized stats, a restricted set of equivalent options and mode-specific item rules. Favor equal competitive opportunity. No purchase or persistent upgrade implies an unrestricted advantage.

## AI Opponent

**Item 05 trial.** Strafe right from spawn, rest at the track boundary, reverse and repeat. Sample the previous completed state at fixed decision intervals and hold movement between them. The AI moves throughout countdown under the same movement rules as the player, including its planned pauses. It requests attacks only during active play.

Estimate alignment from the perpendicular distance between the rival center and the current aim line. Allow the combined hero and bolt radii plus a configurable error margin. Withhold fire when the same line passes within the combined shield and bolt radii of the current shield center. Fire once per alignment, then wait for the aim to leave that window before trying again. In item 05 the bot predicted neither movement nor the shield's arrival. A legal release can miss or be intercepted. See [Q14 trial settings](progress-tracker.md#decisions-made-during-build).

**Item 07.** At a decision, check the kit in slot order. Choose the first ready skill whose radius allows alignment and clears the current shield. Fire once until the aim leaves all skill windows. The same slot check runs again in the simulation.

**Item 08 trial.** Every 22 steps the bot estimates how long each ready projectile would take to reach the closest point on its current aim line to the rival. Skip shots beyond range or lifetime and check the moving shield over that time, including turns. The first aligned, clear skill can fire once per pass. Walking and sweep movement before release can still change the outcome.

During active play, check already launched enemy shots for contact within 125 ms. Compare continuing patrol with moving left, moving right or stopping. Include track limits, shield interception, world exit and shot expiry. Prefer the path that avoids or most delays the first hit. Keep patrol on ties. A dodge may interrupt an endpoint rest. Reconsider at the next observation. The bot can miss the window entirely between decisions.

**Fairness.** Keep human and AI rules identical. Never grant the bot hidden input, unrestricted rotation, free cooldown resets or direct damage. Record a seed for repeatable scenarios if randomness is introduced.

## Outcomes and Interruptions

| Situation | Required handling | Proposed policy where open |
|---|---|---|
| One hero reaches zero | End once. Show victory for the surviving side and defeat for the eliminated side. | Brief pose, then offer replay or menu. |
| Both reach zero | Resolve once under a documented same-step policy. | Item 04 trials a draw when both reach zero within one simulation step, regardless of shot order. Q16 remains provisional. |
| Background tab or interruption | Clear held controls and prevent time jumps. | Offline play pauses until Resume. Classic continues, including existing shots and cooldowns. Both modes require fresh input on return. |
| Disconnect or leave | Distinguish interruption, deliberate exit and an official result. | Classic reserves a dropped seat for 10 seconds. Stop movement and discard pending presses. A connected Leave or expired reservation ends unfinished combat without a winner. A sealed result stands. |
| Inactivity | Communicate state and let the authority decide. | In Classic an unrefreshed direction expires after one second. An idle hero stays in play and can take damage. No automatic kick or penalty. |
| Room canceled or server lost | Never invent a win, reward or rank change. | Recover a recorded result if available, otherwise show interruption and return safely. |
| Time expires | Applies only if a time limit is adopted. | Leave untimed for the prototype. Decide ties and clock semantics before adding a timer. |

See [test cases](test-plan.md) for repeatable checks of these boundaries.
