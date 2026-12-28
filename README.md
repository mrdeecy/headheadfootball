# HeadHeadFootball

An original big-head football game for the browser, for one player against the computer or two players on one keyboard, with power-ups and a knockout cup. The game itself (rules, computer players, animation, drawing and sound) is written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly. A small JavaScript host only passes key presses in and puts the drawing and sound on screen.

## Play

Open `dist/index.html` in a browser. It is one self-contained file.

| | Move | Jump | Kick |
|---|---|---|---|
| Player 1 | A / D | W | Space |
| Player 2 | Left / Right | Up | Enter |

Playing alone, use the letters or the arrow keys: both sets work.

**Power-ups** float over the pitch in bubbles during a match. Run into one, or kick the ball at it, to win it. The ball wins it for whoever touched it last:

| Bubble | What it does |
|---|---|
| Giant ball | The ball grows, so it is harder to miss |
| Freeze | Your rival is stuck in ice for a moment |
| Speed boost | You run faster |
| Big goal | The goal you are shooting at gets taller |

They can be switched off before a match.

**The Big Head Cup** (one player) is a knockout for all eight characters: quarter-final, semi-final and final, each harder than the last. After a defeat you can try the same match again. A cup in progress waits in the main menu until the page is closed.

Menus: arrow keys or W / S to move, Enter to choose. P, Esc or the button at the top right pauses a match; M mutes.

## Build from source

You need Node, LLVM and Blood 0.0.25.

```
node tools/build.mjs          # writes dist/index.html
blood test . --engine vm      # unit tests
node tools/check.mjs          # full playthrough in headless Chrome (also measures speed)
```

## Layout

- `src/` the game, in Blood (`sim/` physics and rules, `art/` drawing, `game.blood` menus and screens, `cup.blood` the knockout cup)
- `web/` the thin browser host
- `pkg/` Blood's motion and audio packages
- `tools/` build and check scripts
- `dist/index.html` the built game, hosted as a static page
