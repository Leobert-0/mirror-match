# Code Standards

Use these conventions when implementing a [build-plan item](build-plan.md). Keep the rules easy to read, change and test. Where a convention is proposed, verify it against the actual repository before adopting it.

---

## Engineering Mindset

- Read the current item, [combat rules](combat-systems.md), [architecture](architecture.md) and relevant [tests](test-plan.md) first.
- Prefer a small working change with a visible result or reproducible test. Avoid unrelated cleanup and premature infrastructure.
- Explain significant choices in terms of player experience, correctness or measurable performance. Label experiments and record unresolved decisions.
- Preserve original work and asset provenance. Use shapes or owned assets as placeholders.

## Repository Conventions

| Thing | Proposed convention | Example |
|---|---|---|
| Functions and local values | Descriptive camelCase | `advanceSweep`, `releaseDirection` |
| Types and reusable views | PascalCase | `MatchState`, `HeroStatus` |
| Rule filenames | Lowercase kebab case by responsibility | `projectile-contact.ts` |
| View filenames | Match the exported view name | `AimGuide.ts` |
| Tests | Name the behavior under test | `projectile-contact.test.ts` |
| Units | Include the unit where ambiguous | `speedUnitsPerSec`, `angleRad`, `readyStep` |
| Stable content IDs | Independent of localized display names | `training-bolt` as an illustrative fixture |

Keep related changes together. Use named imports and consistent paths. Do not introduce a workspace, alias scheme, UI framework or code generator without a concrete use.

## TypeScript

- Prefer strict type checking, discriminated phase and event types, read-only definitions and explicitly owned mutable match state.
- Treat external payloads and stored preferences as unknown until validated. Narrow before use. Avoid `any`, broad casts and ignored errors.
- Make impossible actions difficult to express. A player command specifies movement or a skill request. The command must never include authoritative damage, target HP, forced aim, ownership or a claimed win.
- Validate numeric data for finite values, proper signs, legal bounds and consistent units. Convert between milliseconds and seconds at one documented boundary.
- Prefer small functions with explicit inputs and outputs. Avoid deep inheritance and general-purpose event buses for a single interaction.

## Module Authoring Standard

| Module | Owns | Must avoid |
|---|---|---|
| Core rule | Defined state changes, rejection reasons and events | Phaser, DOM, storage, frame callbacks and wall-clock reads |
| Content | Definitions, validation and tuning revision | Mutating a live match by editing a shared definition |
| Input or AI | Legal action requests | Changing positions, choosing a free aim angle or applying damage |
| View | Projection, animation, input affordances and audio | Resolving collision or advancing a cooldown |
| Future room | Authentication boundary, validation, step scheduling and result authority | Trusting client calculations |
| Future persistence | Verified ownership and repeat-safe result storage | Accepting result mutations directly from a browser |

### Template for a new rule

Document the owning module, triggering action, allowed phases, inputs with units, state affected, emitted events, rejection behavior, reset behavior and a boundary test. For an ability also define its targeting, sampling moment, cooldown, projectile behavior, interception eligibility and exceptions.

Example for the ordinary shot — a valid active press samples the owner's release anchor and sweep, spawns one projectile, and emits one launch event. A countdown press returns a phase rejection with no state cost. A blocker contact retires the shot and emits one block with zero damage to the hero behind it.

## Timing-Critical Code

Use the match clock for countdown, movement, AI cadence, aim, travel, cooldowns and outcomes. Render frames display state. Never multiply a movement amount by the number of frames rendered. Keep position, angle and direction consistent at turnarounds.

- Specify the order of input, movement, contact and release in [architecture.md](architecture.md). Test the last disabled step and first legal step.
- Preserve previous positions for swept contact. Resolve the earliest valid event and mark consumed projectiles before subsequent effects can apply.
- Avoid changing iteration order by removing items inside a traversal. Use stable identities for tie cases and event deduplication.
- Inject a repeatable random source when behavior requires variation. Never use animation or visual randomness to select damage or a winner.
- A reset clears all input edges, held controls, timers, listeners, transient effects, pooled state and AI memory for that match.

## UI and Styling

Check the [registry](ui-registry.md) and [UI rules](ui-rules.md). Use [token roles](ui-tokens.md) consistently across Phaser and HTML. Compute world positions through the seat projection once. Keep labels upright. Decorative motion must remain optional. Use a single owner for each pointer and for each sound event.

## Error Handling and Logging

Expected refusals such as locked phase or cooldown should return an understandable reason with no partial state change. Invalid configuration prevents match initialization and offers a safe return. A failed optional audio or preference operation falls back without corrupting gameplay.

Log reproducible diagnostics such as rules revision, step, event ID and reason. Avoid frame-by-frame console output. Strip personal data, secrets and room credentials from diagnostics. Keep development overlays separate from player-facing builds.

## Data Access, Security and Privacy

Keep content definitions separate from inventory instances. Local storage is suitable for preferences. It cannot establish competitive ownership. In later phases, validate session, room, action, inventory and loadout on the server. Use parameterized storage operations and repeat-safe transactions for official results. Keep privileged credentials out of the web build, logs and repository.

## Testing Standards

- For each rule change include a normal case, a boundary and an invalid or repeated action where applicable. Test rules without Phaser.
- Reproduce a bug before fixing it and keep a regression case. Compare step-indexed inputs across render schedules. Never use visual inspection alone to sign off on timing.
- For UI changes check both positions, edge visibility, keyboard focus and the supported input devices. Test important cues muted and without color.
- Record the actual commands, environments, observed outcomes and checks skipped with reasons. Follow the [test matrix](test-plan.md).

## Performance Budgets

Prioritize smooth desktop play and work toward sustained 60 FPS on supported mobile hardware. Measure frame pacing, update cost, allocations, asset load and device behavior before setting budgets. Use pooling for observed hot paths and reset every reused field. Keep network messages compact when rooms exist. Simulation and rendering rates are independent.

## Dependencies and Git Conventions

Check [library docs](library-docs.md) before introducing a dependency. Prefer existing project tools. Explain additions and commit the matching lockfile. Keep future dependencies out of the prototype.

Follow verified branch policy. Where the template workflow is retained, create a focused task branch from `dev` and target it for review. Reserve `main` for releases. Check the actual repository before assuming either branch. Use coherent commits such as `test(combat): cover blocker reversal`. Preserve unrelated work, inspect staged changes and exclude generated builds, credentials and local configuration.

## Pull Request Review Checklist

- [ ] Scope and acceptance checks match the selected item.
- [ ] Both seats and human or AI controllers obey the same rules.
- [ ] Phase, timing, units, contact order and reset behavior are explicit.
- [ ] New data and UI states are validated and documented.
- [ ] No future dependency, secret or unlicensed asset entered the build.

## Definition of Done

- [ ] Demonstrate the requested behavior and covering tests for the item's intended scope.
- [ ] Run available type, lint, test and build checks. Investigate failures and disclose missing coverage.
- [ ] Verify affected screen states on applicable devices. Do not describe emulation as physical testing.
- [ ] Update the [tracker](progress-tracker.md), affected specifications and registry with actual evidence. Leave unverified work unchecked.
