# Mirror Match — 2D River Duel

Two heroes face each other across a river. In this desktop browser prototype, you can move along either bank and switch perspectives without resetting the arena. Your hero always appears on the lower bank.

![A blue knight on the lower bank faces a red mage across a forest river. The controls show the arrow keys and V to switch seats.](docs/river-arena.png)

**Current build · 0.1.0** — Phase 1, Item 01 is complete. The rival stays still while you practice movement. Aiming, projectiles, the moving blocker, AI and online play are planned.

## Run locally

Install [Node.js](https://nodejs.org/) 24 or newer with npm. Then run the following commands in a terminal.

```sh
git clone https://github.com/Leobert-0/mirror-match.git
cd mirror-match
npm ci
npm run dev
```

Open the local URL printed by Vite in a desktop browser. The arena loads immediately. No account, game server or API key is required.

## Controls

| Input | Action |
| --- | --- |
| Hold **←** or **→** | Move along the lower bank |
| Release the arrows or hold both | Stop |
| Press **V** or click **Switch seat** | Change which hero you control |

Try moving the knight to the far right and switching seats. The knight stays on the right, now on the upper bank. You control the mage below. Press **→** again and the mage moves right too.

## How it works

- **Movement** — [Plain TypeScript rules](src/core/arena.ts) keep each hero on a fixed horizontal track and stop the whole body at the edges. [Arena settings](src/content/training.ts) control speed, dimensions and spawns.
- **Timing** — A [fixed clock](src/client/fixed-clock.ts) advances movement in 120 steps per second, independent of how often the browser renders. It limits catch-up after stalls.
- **Perspective** — [Seat projection](src/client/projection.ts) reflects only the vertical coordinate. Phaser draws both views from the same world positions and fits the full arena on resize.

## Development checks

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check the game and tests with strict TypeScript |
| `npm test` | Run the movement, timing and perspective tests with Node.js |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally after building |

The [test plan](context/test-plan.md#reproducing-item-01) includes a hands-on check for both seats. The [QA log](context/progress-tracker.md#device-qa-log) records the tested desktop browsers, viewport sizes and limitations.

## Roadmap

The next milestone adds an automatically sweeping aim indicator and a moving river blocker. The first complete duel will pit a player against a local AI opponent. Mobile controls and online matches come in later phases.

[Build plan](context/build-plan.md) · [Progress tracker](context/progress-tracker.md) · [Combat rules](context/combat-systems.md) · [Architecture](context/architecture.md) · [Artwork and provenance](src/assets/README.md)
