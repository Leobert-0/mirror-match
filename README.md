# Mirror Match — 2D River Duel

Two heroes face each other across a river. In this browser prototype, you can move along either bank and switch perspectives without resetting the arena. Your hero always appears on the lower bank.

![A cyan aim arrow sweeps above a knight on the lower bank. A floating shield crosses the river between the knight and the rival mage.](docs/river-arena.png)

**Phase 4 · Classic PvP** — Create a private duel with a second browser or pick a shield route and choose **Play vs AI**. **Full river** covers nearly the entire channel. **Fast center** moves faster and leaves wider openings at the edges.

Move during the three-second countdown. Once **FIGHT!** appears, tap **Space** or **F** as the cyan arrow lines up. Aim ahead of the moving rival or catch it during a pause at either end. Dodge the incoming coral bolts. Each hero starts with 100 HP. The shield can stop every skill. Choose **Play Again** to retry with the same route. Reload to change routes.

## Run locally

Install [Node.js](https://nodejs.org/) 24 or newer with npm. Then run the following commands in a terminal.

```sh
git clone https://github.com/Leobert-0/mirror-match.git
cd mirror-match
npm ci
npm run dev
```

Open the local URL printed by Vite in a desktop browser. Player vs AI works without a game server.

### Play a private Classic duel

1. Keep Vite running and run `npm run server` in a second terminal. The prototype listens on `127.0.0.1:2567`. Use two browser windows on the same computer.
2. In the first window choose **Classic PvP** and **Create room**. Copy the case-sensitive room code.
3. In the second window choose **Classic PvP**, enter the code and choose **Join**. Each player chooses **Ready** once the arena loads. One shared countdown starts.
4. The first player is the knight and the second is the mage. Both see their own hero below. Classic uses Full river. The room controls both heroes, shots and results.

Classic keeps running while you switch windows, change settings or lose connection. If the connection drops, keep the window open. It automatically tries to reclaim your seat for up to 10 seconds of server grace. Press your controls again after reconnecting. Reloading or opening a new window loses the session.

**Leave** or a missed reconnect deadline ends an unfinished duel without a winner. If combat has already decided the outcome, it stands. Choose **Rematch** after the result. Both players must agree, and a disconnect clears both votes. **Main menu** leaves the room. Seat switching, pausing and Play Again are for AI duels only. There is no public deployment or remote matchmaking.

## Controls

**Touch trial** — Turn your device sideways. Hold a direction on the left and tap a ready skill on the right with another finger. Release inside the skill to fire. Slide off a button to cancel that press. In an AI duel, choose **Resume** after rotating back from portrait. Physical phone testing is still pending.

**Settings** — Open the sliders button before Play or during a duel. Assign a different key to each action, adjust effects volume, reduce motion or dim the scenery. Choose **Save** to apply changes or **×** to discard them. **Reset defaults** takes effect on Save. Only AI duels pause during settings changes.

| Default input | Action |
| --- | --- |
| Hold **←** or **→** | Move along the lower bank |
| Release the arrows or hold both | Stop |
| Tap **Space** | Both heroes fire a Bolt for 25 damage. It recovers in 1 second. |
| Tap **F** as the knight | Hammer is slower and wider. It deals 40 damage and recovers in 3 seconds. |
| Tap **F** as the mage | Dart is faster and narrower. It deals 20 damage and recovers in 2 seconds. |
| Press **V** or click **Switch seat** | Change which hero you control |
| Click the speaker or Tab to it and press Enter | Toggle sound effects before Play or during the match |
| Click **Resume** or Tab to it and press Enter | Continue after switching tabs or losing window focus |

You can also click a ready skill. Each skill recovers independently, so you can fire the other one while waiting. Press again after **Ready** appears. Holding a key never repeats a shot. These numbers are provisional.

A cross and **Hit −25** show where a shot landed and how much HP it took. **Blocked** appears above the shield. **Miss** appears beside the shooter. An **!** warns when a hero has 25% HP or less. The gold strip under a recovering skill fills until **Ready**.

Sound starts enabled. Settings and mute are saved in this browser when local storage is available. Reduced motion in the game or your system removes the launch pulse, moving recovery strip and lingering HP loss while keeping damage numbers, skill timers and contact marks visible.

Leaving an AI duel during countdown or combat pauses both heroes, the shield and any shots in flight. On return, choose **Resume** and press your controls again. Reloading the page starts over.

Switching seats transfers the AI to the other hero. Both heroes keep their world positions, HP and cooldowns. The shield, sweeps and bolts continue moving. The mouse cannot steer the arrow.

## How it works

- **Movement** — [Plain TypeScript rules](src/core/arena.ts) keep each hero on a fixed horizontal track and stop the whole body at the edges. [Training definitions](src/content/training.ts) set map dimensions, spawns, hero stats and skills.
- **Timing** — The [offline clock](src/client/fixed-clock.ts) or the [Classic room](server/ClassicRoom.ts) advances movement, both aim angles and the river blocker in 120 steps per second.
- **Match** — [Match rules](src/core/match.ts) lock early attacks and seal one result after all contacts in a step. Simultaneous eliminations count as a draw. Replay resets combat and keeps the current viewing seat.
- **Shots** — [Projectile rules](src/core/projectiles.ts) follow the bolt and moving targets between steps. The first contact consumes the bolt.
- **Opponent** — The [AI controller](src/ai/opponent.ts) checks where the shield will be when its shot crosses the river. It can briefly reverse or stop to dodge a visible threat. A late reaction can still cost it a hit. Both controllers submit the same movement and fire requests.
- **Turns** — The [duel rules](src/core/duel.ts) preserve travel through each reversal. If the arrow is one degree from its limit and travels three degrees, it ends two degrees back into the arc.
- **Perspective** — [Seat projection](src/client/projection.ts) reflects only the vertical coordinate. Phaser draws both views from the same world positions and fits the full arena on resize.

## Development checks

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check the game and tests with strict TypeScript |
| `npm test` | Run movement, sweep, blocker, projectile, timing, AI, skill, perspective and feedback tests with Node.js |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally after building |
| `npm run server` | Start the local Classic room server |

The [test plan](context/test-plan.md#reproducing-item-10) includes checks for keyboard bindings, simultaneous movement and casting, and screen rotation. The [QA log](context/progress-tracker.md#device-qa-log) records the tested desktop browsers, viewport sizes and limitations.

## Roadmap

The private Classic trial covers items 13–15. Next in the build plan is item 16, profiles and persistent inventory. Physical mobile checks, performance profiling and web delivery in Phase 3 are deferred.

[Build plan](context/build-plan.md) · [Progress tracker](context/progress-tracker.md) · [Combat rules](context/combat-systems.md) · [Architecture](context/architecture.md) · [Artwork and provenance](src/assets/README.md)
