# One More Loop

**A short puzzle game where a ghost repeats your last moves.**

**[Play it in your browser](https://one-more-loop.vercel.app/)**. There is nothing to install.

![A ghost stands on a pressure plate and holds the door open while the player walks through](first-echo-door-open.png)

The exit is behind a locked door, and the door only opens while someone stands on the plate. So stand on it, start a new loop, and let your ghost do the standing.

## Rooms

| Room | What it teaches |
|---|---|
| First Echo | Your ghost can hold a plate while you take the other path |
| The Crossing | A ghost walking over a plate opens the door only briefly |
| Two Echoes | Two ghosts can hold two plates |
| The Last Door | Everything at once |

## Controls

| Key | Action |
|---|---|
| Arrow keys | Move |
| Space | Wait one turn |
| R | Start a new loop with a ghost |
| Z | Undo |

There are on-screen buttons for touch.

## Run it

It is plain HTML, CSS and JavaScript, with no build step.

```sh
git clone https://github.com/sujaljangde22/one-more-loop.git
cd one-more-loop
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

The full rules are in [PROJECT.md](PROJECT.md).
