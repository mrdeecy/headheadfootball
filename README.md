# HeadHeadFootball

An original big-head football game for the browser, for one player against the computer or two players on one keyboard. The game itself (rules, computer players, animation, drawing and sound) is written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly. A small JavaScript host only passes key presses in and puts the drawing and sound on screen.

## Play

Open `dist/index.html` in a browser. It is one self-contained file.

| | Move | Jump | Kick |
|---|---|---|---|
| Player 1 | A / D | W | Space |
| Player 2 | Left / Right | Up | Enter |

Menus: arrow keys or W / S to move, Enter to choose. Esc pauses, M mutes.

## Build from source

You need Node, LLVM and Blood 0.0.25.

```
node tools/build.mjs          # writes dist/index.html
blood test . --engine vm      # unit tests
node tools/check.mjs          # full playthrough in headless Chrome (also measures speed)
```

## Layout

- `src/` the game, in Blood (`sim/` physics and rules, `art/` drawing, `game.blood` menus and screens)
- `web/` the thin browser host
- `pkg/` Blood's motion and audio packages
- `tools/` build and check scripts
- `dist/index.html` the built game, hosted as a static page
