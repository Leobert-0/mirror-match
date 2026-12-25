# Library Docs

Use this file before introducing a library or platform API. It records intended usage, official starting points and integration checks. A link to a guide does not establish the project's installed version.

---

## Authority Order

1. For product behavior use the [overview](project-overview.md) and [combat rules](combat-systems.md). For dependency boundaries use [architecture](architecture.md).
2. For API behavior identify the exact version from the project manifest and lockfile. Consult official references for that version, the installed declarations and a minimal reproducible check.
3. Use this file to preserve integration choices and pitfalls. Record any version-specific correction alongside the change that required it.

## Before Using Any Library

Check whether the active item needs the dependency. Verify its supported runtime, browser targets, types, licensing and build impact. Keep the initial dependency set small. Prefer one testable integration over several experimental frameworks. Update the [pinned versions](progress-tracker.md) after installation and verification.

## Versions

| Tool | Timing | Verify when adopted |
|---|---|---|
| Node.js and npm | Item 01 | Supported versions across chosen packages and reproducibility with the committed lockfile |
| Phaser | Item 01 | Installed major, scale mode, scene lifecycle, loader and input behavior |
| TypeScript and Vite | Item 01 | Compatible configuration, separate type check, production build and asset base |
| Unit and browser test runners | Item 01 | Node test runner for TypeScript rules. Playwright CLI is an external browser QA tool. |
| Colyseus | Phase 4 | Compatible server, schema and client packages, protocol and reconnection behavior |
| PostgreSQL | Phase 5 | Supported version, server driver, schema migrations and transaction handling |
| Capacitor | Phase 7 or earlier trial | Compatible CLI, core, Android platform, native tooling and web output directory |

See [pinned versions](progress-tracker.md#pinned-versions) and `package-lock.json` for the installed toolchain.

---

## Phaser

### Scenes and object lifetime

Use a thin scene to manage asset readiness, drawing, input subscriptions and cleanup. Start with only the scenes needed by the current item. A screen in the UI registry can be a panel within a scene.

- Let the offline host advance the TypeScript simulation. Read its output to position sprites, draw health and aim, and play deduplicated effects.
- Release handlers, schedules, sound and transient graphics on scene shutdown. Check three consecutive replays for duplicate input or events.
- Keep the authoritative collision calculation in the shared rules. A Phaser visual overlap cannot establish an official hit.
- Reference the [Phaser scenes guide](https://phaser.io/oss/docs/phaser/concepts/scenes) and compare shutdown and restart behavior with the selected version.

### Scale and camera

Evaluate `Phaser.Scale.FIT` for the fixed world. It preserves aspect ratio and can leave space on one axis. Fit the available gameplay area after reserving controls. Do not also apply a second manual fit to the same coordinates. Project the local seat before mapping the resulting world to the displayed canvas. Check DOM overlay offsets after every resize.

Reference the [Phaser scale manager guide](https://phaser.io/oss/docs/phaser/concepts/scale-manager). Validate both seat views and the smallest intended landscape viewport.

## TypeScript, Vite and npm

Use a [strict TypeScript configuration](https://www.typescriptlang.org/tsconfig/strict.html) for the shared rules. The core tests import those rules without starting a browser. Vite's [TypeScript transform](https://vite.dev/guide/features.html#typescript) requires a separate type-checking step. The typecheck script runs `tsc --noEmit` on both `src/` and `tests/`.

| Script | Responsibility |
|---|---|
| `npm run dev` | Start local browser development |
| `npm run typecheck` | Check the selected TypeScript projects |
| `npm test` | Run deterministic TypeScript rule tests using Node 24 |
| `npm run build` | Type-check and build `dist/` with relative asset URLs |
| `npm run preview` | Inspect the local production build |
| `npm run server` | Start the local Classic server in Node 24 |

Inspect actual scripts before running or documenting them as available. Reproduce installation from the manifest and committed npm lockfile. Commit the lockfile and exclude generated build output from version control.

Use the [static deployment guide](https://vite.dev/guide/static-deploy.html) to verify the actual build directory and base path, especially under a subdirectory. Check textures, audio and fonts from the built site. Keep preview local. Treat [client-exposed Vite variables](https://vite.dev/guide/env-and-mode) as public. Database credentials and server secrets have no place in the bundle.

## Browser APIs

| Concern | Project pattern | Reference |
|---|---|---|
| Backgrounding | On visibility change clear inputs, suspend offline timing safely and rebase on return. Rejoin an online room from authoritative state. | [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) |
| Touch | Give each movement or skill contact an owner. Handle release and cancellation. Verify multiple active pointers in the chosen Phaser configuration. | [Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) |
| Audio | Offer audio after a user interaction. Handle blocked playback and preserve visual cues while muted. | [Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay) |

Keep HTML controls and canvas input from consuming the same press twice. Test focus changes and the actual displayed canvas bounds.

## Colyseus, Phase 4

**Items 13–15.** Use the [WebSocket transport](https://docs.colyseus.io/server/transport/ws) and [room lifecycle](https://docs.colyseus.io/room) from Colyseus 0.18. The Node entry point binds only to IPv4 loopback. The browser loads the SDK on demand for Classic. Use `create` and `joinById` with a private room, `setFixedTimestep` in Hz and explicit frame messages. [Integration checks](../tests/classic.test.ts) start an isolated server on an ephemeral port.

Enable [SDK reconnection](https://docs.colyseus.io/room/reconnection) only after the first shared frame. Keep the rotating token in the open window and disable outgoing message buffering. Use `allowReconnection` on drop and resume input only after the server restores the seat and sends its current frame.

The SDK 0.18.10 declarations for `HTTP.del` at lines 93–94 fail TS 7.1.2 with TS2344. Use `skipLibCheck` provisionally to skip declaration-file internals. Keep strict checking of project source, server, tests and calls to SDK APIs. Recheck after SDK upgrades.

Use [state synchronization](https://docs.colyseus.io/state) as a starting point. A proposed server adapter accepts actions, runs the existing simulation and publishes the room's official state. Keep transport schemas at the boundary. Distinguish durable state such as HP from transient presentation such as a splash.

Verify initial synchronization, message ordering, resumption, clock offsets and view consistency with two clients. Measure the arrival of a timed skill press before selecting prediction and reconciliation behavior. The [architecture](architecture.md) describes the authority boundary.

## PostgreSQL, Phase 5

Read the [transaction guide](https://www.postgresql.org/docs/current/tutorial-transactions.html) for the adopted version. Group dependent changes such as match settlement and inventory credit into a transaction. Add unique business keys to reject duplicate attempts. Test rollback and repeated delivery independently. Keep connection credentials and writes on the backend.

## Capacitor, Phase 7

Consult the [Capacitor documentation](https://capacitorjs.com/docs) for compatible tooling. Point the native shell at the verified web output and keep platform adapters separate from the match. Check Android lifecycle, safe areas, multitouch, interrupted audio and app-to-browser play. Revalidate iOS separately if selected.

## Recipes and Known Pitfalls

| Symptom | First check |
|---|---|
| Hero moves faster on a high-refresh monitor | Look for movement applied per render or inconsistent time units. |
| Guide and shot disagree | Compare release step, anchor, angle units and the transform used for each. |
| Right goes left for seat B | Check for a horizontal inversion in addition to vertical reflection. |
| A fast bolt passes through the blocker | Check relative paths, reversals and expiry ordering. |
| One press fires twice after replay | Count active handlers, duplicate binding paths and unconsumed press edges. |
| A phone loses movement during casting | Check pointer ownership, number of active pointers and cancellation. |
| Local preview works but deployed textures fail | Inspect base path, filename case and built asset requests. |

## Verified APIs

**Item 01, Windows 10.** From the project root with Node 24, run `npm ci`, `npm test`, `npm run build` and `npm run preview`. For a development session run `npm run dev`. No lint script is configured.

- Phaser 4.3.0 Canvas uses the [scene lifecycle](https://phaser.io/oss/docs/phaser/concepts/scenes), image and sprite sheet preload, and [FIT with CENTER_BOTH](https://phaser.io/oss/docs/phaser/concepts/scale-manager). Use a flow-root parent to contain canvas margins. The HTML controls track the displayed height on resize. Window keyboard events are the sole movement input source.
- TypeScript 7.1.2 checks source and tests separately from [Vite transpilation](https://vite.dev/guide/features.html#typescript). Vite 8.4.5 preview loaded both local PNGs. Explicit `.ts` imports and erasable type syntax allow the same code to run with [Node 24 type stripping](https://nodejs.org/docs/latest-v24.x/api/typescript.html).
- Reproduce with [T01–T03](test-plan.md#reproducing-item-01). Results and remaining coverage are in the [device log](progress-tracker.md#device-qa-log).

**Item 02.** Phaser 4.3.0 Canvas loads `shield.svg?no-inline` via `load.svg`. The [Graphics API](https://phaser.io/oss/docs/phaser/concepts/gameobjects/graphics) draws the guide once in local coordinates. Update only its position and rotation each frame. Include the stroke join when checking the arrow tip at both endpoints. Verified in production preview with [T04 and T18](test-plan.md#reproducing-item-02).

**Item 09.** The browser client uses [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) independently of Phaser audio. Create or resume the context from a gesture and schedule oscillators with per-note gain envelopes. See [T22](test-plan.md#reproducing-item-09) for the mute and startup failure checks.

**Item 10.** Use DOM [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) and [pointer capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) for simultaneous contacts. Phaser input stays disabled. The arena CSS subtracts [safe area insets](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) before fitting. A [modal dialog](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) isolates the settings form. Guard access to [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) as well as reads and writes. See [desktop and emulated checks](test-plan.md#reproducing-item-10).

Resolve shortcuts with [KeyboardEvent.key](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key) at keydown. Pair keyup by [KeyboardEvent.code](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code) so a modifier change cannot strand a held digit. When the browser supplies no usable code, fall back to the normalized character.
