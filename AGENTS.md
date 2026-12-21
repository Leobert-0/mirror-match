# AGENTS.md

Read this first in each working session. It tells coding assistants and contributors where to find the current rules, what to build next and how to verify a change. Keep this file short. Detailed requirements belong in the linked documents.

<!-- BEGIN:arena-agent-rules -->

## Do Not Assume You Know This Stack

The intended first client uses Phaser, TypeScript, Vite and npm. Check the actual files, installed versions and scripts before using a library or claiming a command works. See [library docs](context/library-docs.md). An intended dependency is not evidence of an installation.

<!-- END:arena-agent-rules -->

---

## What the Game Is

An original real-time, skill-based 2D 1v1 hero duel across a narrow channel. Move left and right, time a skill with an automatically sweeping arrow, dodge incoming shots and read the moving blocker. The fixed camera shows the complete arena. Every local player sees their own hero below the rival.

Start with a playable Player vs AI duel in a desktop browser. Learn from small, testable changes. Online competition, persistent progression and mobile packaging have separate later phases. Build only the requested scope.

## Read Order

| When | Read |
|---|---|
| Every session | [Current status and decisions](context/progress-tracker.md), then the relevant [build item](context/build-plan.md) |
| Before feature or scope decisions | [Project overview](context/project-overview.md) |
| Before movement, aim, skills, AI, items, collision or match timing | [Combat systems](context/combat-systems.md) |
| Before adding modules or changing ownership | [Architecture](context/architecture.md) |
| Before writing code | [Code standards](context/code-standards.md) and [test plan](context/test-plan.md) |
| Before using a dependency or platform API | [Library docs](context/library-docs.md) |
| Before visual work | [Design](design.md), [UI rules](context/ui-rules.md), [UI tokens](context/ui-tokens.md) and [UI registry](context/ui-registry.md) |
| Before reporting completion | Verify against the item, update the tracker and revise affected registry entries and specifications. |

### Which file wins

The current user instruction guides the task. For existing decisions, the overview owns scope, combat systems owns gameplay behavior, architecture owns technical boundaries, the build plan owns ordering and the tracker owns verified progress and open decisions. The design guide owns visual intent and candidate values. UI rules own interactions. The registry owns component reuse.

Where a proposal conflicts with a confirmed rule, preserve the confirmed rule. Record significant changes in the tracker and adjust related documents together. If a decision remains open, take a small reversible step when possible and identify it as provisional.

## Session Workflow

1. Inspect the working tree and current task. Preserve unrelated work. Unless directed otherwise, use the next unchecked item in the tracker.
2. Read its acceptance checks and related specifications. State the intended behavior and applicable verification.
3. Make the smallest useful change. Prefer observable gameplay and independently testable rules. Leave future systems deferred.
4. Run the checks available for this item. For a failure, reproduce it with the smallest stable fixture before changing unrelated code.
5. Check the player-facing result, including both seat views when relevant. Distinguish measured outcomes from assumptions and note missing coverage.
6. Record evidence and remaining work. Update the registry after a component changes. Do not mark a task complete based only on a specification.

---

## Golden Rules

### Gameplay

- One fixed arena, opposing horizontal tracks and a moving central blocker. Ordinary movement cannot cross the channel.
- The indicator sweeps automatically at constant configurable angular speed, reversing at its limits. A player decides when to cast. Never add manual rotation or auto-target the rival.
- Use the launch direction and origin at the defined release instant. Projectiles have independent speed. A blocked ordinary shot cannot damage the hero behind the blocker.
- Allow both heroes and the blocker to move in countdown. Reject attacks without damage, resource use, cooldown cost or a deferred shot.
- Use the same rules for human and AI. Seal one result and show the correct local outcome.

### Architecture

- Keep core simulation in plain TypeScript. Rendering, UI, input, AI, transport and storage have separate responsibilities.
- Both player views project a single match. No client-specific combat state, frame-driven damage, UI-owned cooldowns or outcome changes from animation.
- Keep data and balance settings configurable. Preserve provisional values as experiments. Never infer a final timer, equipment count, skill count or economy from a screenshot.
- Offline play needs no server. For future multiplayer, the room validates actions and owns combat and results. Keep persistent writes behind trusted services.

### Interface and assets

- Use original or appropriately authorized assets. Record provenance. The three reference screenshots inform layout and legibility only.
- Keep the entire fight visible with readable HP, aim, skill state and phase. Pair important colors with shape or text. Verify that controls cannot hide a legal hero position.
- Keep one component per responsibility. Scope page-specific changes to that page unless a shared pattern has changed.

## Git Hygiene and Pull Requests

Check the repository's actual development branch and contribution rules before branching. Where the template convention is adopted, work from `dev` and reserve `main` for releases. Keep changes focused, inspect the staged diff and include verification evidence. Preserve unrelated edits. Avoid force pushes, committed secrets, generated output and unrequested publishing.

## Repository Map

| Location | Purpose |
|---|---|
| `AGENTS.md` | Session entry point |
| `design.md` | Visual guide and proposed design values |
| `context/` | Product, rules, engineering, planning, tests and UI documents |
| `src/`, `tests/` | Proposed browser source and checks once implementation begins |
| `server/` | Proposed later online host and services |

## Commands and Documentation Tools

Inspect `package.json` and its lockfile first. The [proposed npm scripts](context/library-docs.md) are planning guidance. Use version-matched official references, installed declarations and a minimal check. Do not report an unrun command, browser check or device test as successful.

## Environment Notes

Begin with desktop browser development using Node.js and npm. No Android SDK, database, authentication service or multiplayer credentials are needed for the offline prototype. Do not assume a particular editor extension, local skill or remote integration is installed.

## When Unsure

Check the [decision log](context/progress-tracker.md) and closest applicable test. Distinguish confirmed, proposed, future, open and verified information. Keep the current scope moving when a provisional choice is safe. Ask for a decision when it materially affects the user's requested outcome and cannot be resolved from the project's sources.
