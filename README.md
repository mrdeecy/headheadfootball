# HeadHeadFootball

An original big-head football game for the browser, for one player against the computer (on a computer or a phone) or two players on one keyboard. It has thirteen characters, five stadiums, power-ups, a knockout tournament and a record of your wins and losses. The game itself (rules, computer players, animation, drawing and sound) is written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly. A small JavaScript host only passes key presses and touches in and puts the drawing and sound on screen.

## Play

Open `dist/index.html` in a browser. It is one self-contained file.

| | Move | Jump | Kick |
|---|---|---|---|
| Player 1 | A / D | W | Space |
| Player 2 | Left / Right | Up | Enter |

Playing alone: the arrow keys move and jump, Space kicks. (A / D, W and Enter work as well.)

### On a phone

Hold the phone on its side. There are two styles of control. Switch between them with "Controls" before a match, in the pause menu or in How to Play; the game remembers your choice.

| | Move | Jump | Kick |
|---|---|---|---|
| Buttons | Left and right buttons, bottom left corner | Up button between them | Tap anywhere else |
| Swipe | Swipe left or right and hold; lift to stop | Swipe up | Tap anywhere |

Use both thumbs to run, jump and kick at the same time. Phones play one-player matches and the tournament; two players need a keyboard.

### Power-ups

They float over the pitch in bubbles during a match. Run into one, or kick the ball at it, to win it. The ball wins it for whoever touched it last:

| Bubble | What it does |
|---|---|
| Giant ball | The ball grows, so it is harder to miss |
| Freeze | Your rival is stuck in ice for a moment |
| Speed boost | You run faster |
| Big goal | The goal you are shooting at gets taller |
| Shrink | Your rival gets smaller for a few seconds |
| High jump | You jump higher |
| Goal shield | A barrier guards your own goal for a short time |
| Power shot | Every kick of yours flies at full power for 6 seconds |
| Slow kick | Your rival's kicks are weak and slow, and they cannot jump as high, for 6 seconds |
| Slime | Your rival slides about in slime and slips over for 6 seconds |
| Power header | Every header of yours flies forward at full power for 6 seconds |
| Gold star | You get the power that only your player has |

Each player's own power:

| Player | Power | What it does | Lasts |
|---|---|---|---|
| Rusty | Full Steam | Runs much faster and flips a rival who is in the way. **Express shot:** a kick at full run is harder and leaves steam | 8 s |
| Nana Boo | Yarn Tangle | Wool trips the rival, who is then slow and cannot jump. Pressing left and right in turn works it loose. **Thread yank:** once the rival is up again, kick to pull the wool tight and yank them off their feet, away from their goal (once) | 5 s |
| Brine | Cannonball | Two far harder shots that carry off a rival they hit, with a trail of black smoke | Two shots, within 9 s |
| Zuzu | Blink | Kick while the ball is out of reach to appear behind it, with the rival left on the wrong side. **Double image:** the first kick within a second of that is a little harder and leaves pink after-images | Twice, within 5 s |
| Dr Fizz | Mix-Up | Makes the rival dizzy and swaps their left and right. **Fizz shot:** kicks are harder, and the ball wobbles up and down in a stream of bubbles | 5 s |
| Mo Hawk | Sky Stomp | Shakes the ground, and every landing sends a wave that floors the rival. **Sky volley:** kicks in the air are harder and flatter, with a pink bolt behind them | 6 s |
| Mr Clunk | Magnet | Pulls the ball to his feet, and the rival's boots off theirs, so they hardly kick. **Reverse polarity:** a kick shoves away a rival who stands close | 5.5 s |
| Queen Kaboom | Kaboom | Blasts the rival sky high and the ball upfield. **Thunder shot:** the next kick is charged, much harder and flatter, with lightning behind it | At once, the charged kick for 4 s |
| Chef Bisque | Hot Ball | The ball burns a rival who comes near it. **Flambé shot:** kicks are harder, with a tail of flames, and burning the rival does not slow them | 4 s |
| Cosmo | Moon Flight | Hold jump to fly, while the rival floats helplessly. **Comet shot:** kicks in the air leave a comet's tail and push back a rival they hit | 5.5 s |
| DJ Loop | Dance Loop | The rival has to dance out of their goal, and DJ Loop runs faster and kicks harder. **Bass drop:** the fifth beat throws the rival up and away from their goal | 5 beats, about 3 s |
| Helga | Viking Size | Grows so big that the rival runs away, and kicks harder. **Horn header:** a header going forward flies like a shot | 6 s |
| King Rumble | Castle Gate | Lands with a thud that throws the rival away, and locks them out of their own goal. Neither player gets through it, only the ball. King Rumble kicks harder while it is down, and the ball leaves a golden trail. A ball that gets behind the gate stays there, out of everybody's reach, and goes in if the shot was good enough | 3 s |

All of these can be switched off before a match.

### Tournament: the HeadHead Cup

Choose Tournament in the main menu. A one-player knockout for eight of the thirteen characters: quarter-final, semi-final and final, each harder than the last. King Rumble, Queen Kaboom, Mr Clunk and Nana Boo take turns waiting in the final. After a defeat you can try the same match again. A tournament in progress waits in the main menu until the page is closed.

### Wins and losses

After every match, a row of boxes shows how this session is going: a green W for a win, a red L for a loss, and your win rate in percent. Record in the main menu shows more: matches played, won and lost, for this session and for all time. Matches against the computer (the tournament included) and matches between two players are counted apart, and two players each get their own row.

The session starts anew each time the page opens. The all-time record stays in your browser on this device. Only matches played to the end count.

### Menus and music

Every match gets a new ball: there are eight color designs, and never the same one twice running. The color changes only how the ball looks.

Can't decide? The round arrow beside a player's name spins to a random one, and after the last stadium comes RANDOM: you find out where you play when the match begins, and a rematch goes somewhere else. The R key does both, for whatever is highlighted.

Menus: arrow keys or W / S to move, Enter to choose. P, Esc or the button at the top right pauses a match; M mutes.

Each match plays three of the six pieces of music, chosen at random: one from kick-off, one from half-time, and the liveliest for the last 15 seconds and golden goal.

## Build from source

You need Node, LLVM and Blood 0.0.25.

```
node tools/build.mjs          # writes dist/index.html
blood test . --engine vm      # unit tests
node tools/sounds.mjs dist/thfc.wasm   # measures every sound and piece of music
node tools/fair.mjs dist/thfc.wasm     # win rate of every player against the others, with their own powers
node tools/listen.mjs         # records the sound of three matches and checks it
node tools/check.mjs          # full playthrough in headless Chrome (also a phone with touches; measures speed)
```

## Layout

- `src/` the game, in Blood (`sim/` physics and rules, `art/` drawing, `game.blood` menus and screens, `cup.blood` the tournament, `record.blood` wins and losses, `touch.blood` fingers on a screen, `playlist.blood` the music of each match)
- `assets/` the sounds and music (`sounds/`) and the goal celebrations (`celebrations/`), also in Blood: they are made by code, not recorded or drawn. The exceptions are eight recordings: `stadium-crowd.mp3` (the crowd during a match), `missed-goal.mp3` (its groan after a shot on the bar), `goal-celebration.mp3` (a goal), `victory-crowd.mp3` (the cheer for the winner at the end), `kick-one.wav` and `kick-two.wav` (each player's kick), `ball-head.wav` (the ball on a head or body) and `ball-grass.wav` (the ball on the ground)
- `agent.md` a detailed guide to the whole project, for agents and anyone else who works on it
- `web/` the thin browser host
- `pkg/` Blood's motion and audio packages
- `tools/` build and check scripts
- `dist/index.html` the built game, hosted as a static page
