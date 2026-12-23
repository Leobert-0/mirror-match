# Mirror Match — 2D River Duel

Two heroes face each other across a river. In this desktop browser prototype, you can move along either bank and switch perspectives without resetting the arena. Your hero always appears on the lower bank.

![A cyan aim arrow sweeps above a knight on the lower bank. A floating shield crosses the river between the knight and the rival mage.](docs/river-arena.png)

**Phase 1 · Item 06** — Choose **Play** to duel a local AI opponent. Move during the three-second countdown. Once **FIGHT!** appears, tap **Space** as the cyan arrow lines up. Aim ahead of the moving rival or catch it during a pause at either end. Dodge the incoming coral bolts. Each hero starts with 100 HP and a clear hit takes 25 HP. Choose **Play Again** to retry.

## Run locally

Install [Node.js](https://nodejs.org/) 24 or newer with npm. Then run the following commands in a terminal.

```sh
git clone https://github.com/Leobert-0/mirror-match.git
cd mirror-match
npm ci
npm run dev
```

Open the local URL printed by Vite in a desktop browser. No account, game server or API key is required.

## Controls

| Input | Action |
| --- | --- |
| Hold **←** or **→** | Move along the lower bank |
| Release the arrows or hold both | Stop |
| Tap **Space** or click **Fire** | Fire once along the current arrow after countdown. Release and press again if you held Space early. |
| Press **V** or click **Switch seat** | Change which hero you control |
| Click **Resume** or Tab to it and press Enter | Continue after switching tabs or losing window focus |

Leaving the game during countdown or combat pauses both heroes, the shield and any shots in flight. On return, choose **Resume** and press your controls again. Reloading the page starts over.

Switching seats transfers the AI to the other hero. Both heroes keep their world positions and HP. The shield, sweeps and bolts continue moving. The mouse cannot steer the arrow.

## How it works

- **Movement** — [Plain TypeScript rules](src/core/arena.ts) keep each hero on a fixed horizontal track and stop the whole body at the edges. [Arena settings](src/content/training.ts) control speed, dimensions and spawns.
- **Timing** — A [fixed clock](src/client/fixed-clock.ts) advances movement, both aim angles and the river blocker in 120 steps per second. It limits catch-up after stalls.
- **Match** — [Match rules](src/core/match.ts) lock early attacks and seal one result after all contacts in a step. Simultaneous eliminations count as a draw. Replay resets combat and keeps the current viewing seat.
- **Shots** — [Projectile rules](src/core/projectiles.ts) follow the bolt and moving targets between steps. The first contact consumes the bolt.
- **Opponent** — The [AI controller](src/ai/opponent.ts) checks its own sweep, your position and the shield. It can miss or get blocked. Both controllers submit the same movement and fire requests.
- **Turns** — The [duel rules](src/core/duel.ts) preserve travel through each reversal. If the arrow is one degree from its limit and travels three degrees, it ends two degrees back into the arc.
- **Perspective** — [Seat projection](src/client/projection.ts) reflects only the vertical coordinate. Phaser draws both views from the same world positions and fits the full arena on resize.

## Development checks

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check the game and tests with strict TypeScript |
| `npm test` | Run movement, sweep, blocker, projectile, timing and perspective tests with Node.js |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally after building |

The [test plan](context/test-plan.md#reproducing-item-06) includes a hands-on check for both seats and tab recovery. The [QA log](context/progress-tracker.md#device-qa-log) records the tested desktop browsers, viewport sizes and limitations.

## Roadmap

The next milestone begins Phase 2 with reusable hero and ability definitions, multiple abilities and cooldowns. Mobile controls and online matches come in later phases.

[Build plan](context/build-plan.md) · [Progress tracker](context/progress-tracker.md) · [Combat rules](context/combat-systems.md) · [Architecture](context/architecture.md) · [Artwork and provenance](src/assets/README.md)
