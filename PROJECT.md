# One More Loop

## Product brief

One More Loop is a short top-down browser puzzle game. Each time you start a new loop, a ghost replays your previous moves. Your goal is to get to the exit by using ghosts to hold pressure plates and open doors.

**Audience.** Someone opening a shared link who has never seen the game. Teach the first mechanic on the board with a short hint and visible feedback.

**Weekend release.** Three polished rooms, an optional fourth, an ending with a replay button, and a shareable link. Build and playtest Room 1 before building the other rooms. The game should take about five minutes once the player understands the controls.

| Room | What it teaches |
| --- | --- |
| First Echo | End a loop on a plate. Your ghost holds it while you take the other path. |
| The Crossing | A ghost passing over a plate opens a door briefly. Use Wait to time the crossing. |
| Two Echoes | Record two routes so two ghosts can hold separate plates. |
| The Last Door (optional) | Combine a held plate with a timed crossing. |

**Controls.** Arrow keys move, Space waits, and R creates a ghost and starts a new loop. Use on-screen buttons for the same actions on touch. Restart Level clears all attempts in the current room. Completing a room reveals an explicit Next Room button or the ending.

## First room

```text
#########
#S.P#####
#.#######
#...D..E#
#########
```

`#` wall · `.` floor · `S` spawn · `P` plate · `D` door controlled by that plate · `E` exit

**On-screen hint.** The green exit is behind the door. Stand on the amber plate and start a loop so your ghost can hold the door open.

**Winning sequence.** Right ×2, R, Down ×2, Right ×6. The ghost reaches the plate on turn 2 of the second loop. The player enters the door on turn 5 and reaches the exit on turn 8. With no recorded ghost, Down ×2, Right ×3 leaves the player immediately before the closed door.

## Later rooms

The sequences below are for playtesting. Each one starts from a fresh room.

| Room | Winning sequence |
| --- | --- |
| The Crossing | Right ×5, R, Down ×2, Right, Wait, Right ×5. The ghost reaches the plate on turn 4. The player enters the door on turn 5 as it closes and can step out on turn 6. |
| Two Echoes | Up ×2, Right ×3, R, Down ×2, Right ×2, R, Right ×7. The second plate powers up on turn 4 and the first on turn 5. |
| The Last Door | Down ×2, Right, R, Up ×2, Wait ×2, Right ×3, R, Right ×4, Wait, Right ×4. The lower ghost holds its plate from turn 3. The upper ghost powers the first door on turn 5 and the second on turn 7. |

## Game rules

1. A move or Wait advances the simulation by one turn. Walking into a wall or closed door uses a turn and records the current tile again. Holding a key should not generate extra turns through the browser's key repeat.
2. Each recording is a list of actual tile positions from spawn at turn 0. On turn `n`, every ghost takes position `min(n, lastRecordedTurn)`. Ghosts follow their recording even if doors now have different states. They can overlap the player or each other.
3. Use the door state at the start of a turn to validate the player's destination. Move the player and advance all ghosts, then compute which plates are occupied and which doors open for the next turn. The player can leave a door tile even when it closes under them. A door with several linked plates requires all of them.
4. Start Loop saves the current path as a new ghost recording and moves the player and all ghosts to spawn at turn 0. Each room supports two ghosts. An attempt with zero turns leaves state unchanged. At the limit, show “Both ghost slots are full. Restart Level to clear them.” Start Loop and Restart Level do not advance a turn.
5. Reaching the exit ends the room. Movement and loop inputs stop until the player chooses Next Room or Restart Level. Moving to a new room clears all recordings and resets the turn counter.

## Architecture

Use plain HTML, CSS, and JavaScript ES modules. Render the board as a CSS grid. Small levels fit the DOM, and the game can run from a static server with no build step or backend. Use CSS transitions for motion and keep the turn logic independent of rendering.

```text
Keyboard / touch → dispatch action → game engine → next state → render board + HUD
                                        ↑                            ↓
                                     level data                play sound cues
```

| File | Responsibility |
| --- | --- |
| `index.html` | Board container, status, controls, hint, and completion screen. |
| `styles.css` | Responsive grid, tile shapes, high-contrast styling, and reduced-motion styles. |
| `levels.mjs` | Tile maps and explicit plate-to-door links. Each room lives in data. |
| `game.mjs` | `createState(level)` and `applyAction(level, state, action)`. Owns turn order, movement, replay, restart, and win detection. Runs without the DOM. |
| `main.mjs` | Maps input to actions, renders state, moves between rooms, and triggers audio from state changes. |

The engine state holds `turn`, `path`, `ghostPaths`, and `won`. The current player tile is the last item in `path`. Ghost positions come from `ghostPaths` and `turn`. Derive plate occupancy and door state from those positions so the engine and UI use the same rules. Timers and animation callbacks never drive a turn.

The board previews ghost destinations with dashed outlines. The status beneath it reports any door changes that would occur if the player waits. Both previews use a hypothetical Wait through `applyAction`. Undo restores the snapshot before the last turn or Start Loop. Restart Level and room changes clear the undo history.

Room instructions begin with a goal. Show Hint reveals the room's mechanic, and Suggest a Move checks the current turn and recordings before giving a next step. Completed rooms are stored in the browser. Continue starts the next unfinished room and Replay opens a completed room from its starting tile.

## Visual and interaction target

Use a dark chamber with a solid warm-white player, cyan outlined ghosts, inset amber plates, visibly barred doors, and a luminous exit. Show the plate-to-door connection. Pressing a plate should visibly change both the plate and its linked door. Keep the board readable when a ghost and player share a tile. Show turn and ghost count near the controls. Include a mute toggle when sound goes in.

## Build and verification

1. **First milestone.** Implement Room 1 and its controls. Verify the winning sequence, blocked move, and restart. Capture a screenshot of the door open with a ghost on the plate.
2. **Puzzle pass.** Add the next two rooms in `levels.mjs`. Record a winning sequence for each. Replay those sequences against the engine when the rules change. Check Wait, two ghosts, the ghost limit, a door closing beneath the player, and advancing to the next room with a clean state.
3. **Polish and release.** Finish the visual states, sounds, and ending. Ask Antigravity to start from a fresh load and finish Room 1 using only on-screen guidance. Have it check keyboard and touch at desktop width and at 390 px, and report issues with reproduction steps and screenshots. Play the deployed version through to the ending.

## First prompt for Codex

> Read PROJECT.md and implement only First Echo. Follow the turn and replay rules and use the supplied map. Keep the game logic independent of the DOM. Start a local server and verify the winning sequence, blocked movement, and Restart Level in the browser. Show me how to run it and capture the state with the ghost on the plate and the door open.
