# agent.md: the guide to HeadHeadFootball for agents

Read this whole file before you touch anything. It tells you what the game is, what the owner has decided, where everything lives and what to do next.

**Rule: whoever changes the project changes this file in the same piece of work.** Correct the section that describes the thing you changed, bring "Where things stand" up to date and add a line to the change log (section 13). `node tools/guide.mjs` fails when a file is missing from this guide, or when the guide names a file that is gone. It cannot tell whether a sentence is still true. That part is yours. Where this guide and the code disagree, the code is right: fix the guide.

Contents: 1 Start here · 2 Rules and decisions · 3 How it fits together · 4 File map · 5 Characters · 6 Rules and numbers · 7 Assets · 8 Screens and controls · 9 Tools · 10 Blood lessons · 11 How to add things · 12 Before you say "done" · 13 Change log

---

## 1. Start here

HeadHeadFootball is a one-on-one, big-head football game for the browser. Two characters with huge heads and small bodies play 60-second matches on a side-view pitch. The owner loved this kind of game as a child, found the old ones outdated in graphics and movement, and asked for the same kind of game with better motion, graphics, animation and characters.

- Written in **Blood** (a young programming language, https://github.com/anomalyco/blood), compiled to WebAssembly. About 20,000 lines of Blood, tests and Blood's own two packages included.
- A small JavaScript page only passes input in and puts drawing and sound out.
- The finished game is **one file**: `dist/index.html`. No server, no downloads, no image files.
- Everything you see is drawn by code. The music and most sounds are made by code too. Eight are recordings from the owner's files: the stadium crowd, the groan after a shot on the bar, the goal clip, the winner's cheer at the end of a match, and the ball itself: two kicks, the ball on a head or body, the ball on the grass.

What there is to play: one player against the computer (three levels), two players on one keyboard, and a knockout cup. Thirteen characters, five stadiums, seven shared power-ups, thirteen powers of one character each, six pieces of music, seven goal celebrations, four losing animations, eight ball designs, phone controls.

### Where things stand

| | |
|---|---|
| On GitHub (https://github.com/mrdeecy/headheadfootball.git, branch `main`, commit `ab6b025`, pushed on 2026-12-29 at the owner's word) | Phone controls, six pieces of music, the `assets` folder, stands and crowds, five more characters, two more stadiums, dances and fireworks, eight ball designs, bigger phone buttons, the complete white glow, the loading animation, no key note under the main menu, no "P" under pause, the star bubble with thirteen own powers that strike the rival, the three new losing animations, the owner's recordings (goal clip, stadium crowd, groan off the bar, winner's cheer), confetti over the whole pitch, lines that fit the defeat, arrows and Space shown to one player, King Rumble's lockdown that never scores by itself and stops both players, with the royal slam and the royal shot, the HeadHead Cup with four bosses who take turns, names of one size on the scoreboard, fans who support one player with signs and faces, ball sounds from the owner's recording, an icon in the browser tab |
| Finished, not on GitHub yet | **Signature shots:** the own powers of the other twelve players got better, as King Rumble's did. Each star now gives its owner something to do with the ball, with a trail of its own (section 6). Also a bug fixed: Brine's own header could strike Brine down |
| **In progress** | Nothing |
| **Next step** | The owner plays the signature shots on their private page. Correct what they do not like. Push only after their word |

Everything is committed and pushed (`ab6b025`). Commit and push only on the owner's word, never with a Claude co-author line, and do not rewrite history.

---

## 2. Rules and decisions

These come from the owner. Do not undo any of them, even if it looks like an improvement.

| Rule | Why |
|---|---|
| **An original game, not a copy.** Own name, characters, art and music. Nothing taken from the old games. | Agreed at the start: same kind of game, but ours |
| The name is **HeadHeadFootball**. (The code still says `thfc` and `top-heavy-fc` inside, from an older name. Leave those: saved choices depend on them.) | The owner renamed it |
| **Nothing goes to GitHub until the owner has played it and said so.** | Standing rule |
| **Never add Claude (or any agent) as contributor or co-author** in commits or pull requests. | Standing rule, whatever your own tools suggest |
| **The keys of play must not change.** A left, D right, W jump, Space kick; arrows and Enter also work alone. | "Since the letters/keys work as you built the game" |
| **No backflip celebration.** It was made, disliked and removed. | "It's terrible. I don't want that!" |
| The goal clip plays **only when a goal is scored**. | The owner's words |
| When the ball comes back off the bar, the crowd groans "oooo", disappointed: the owner's recording. The stadium crowd is the owner's recording too, mixed with what happens in the match. | The computer-made crowd was a "whoosh". Do not bring it back |
| **The ball sounds come from the owner's recording "ball kick":** one hit for player 1, one for the opponent, one for head and body, one worked into a thump on grass. Do not go back to computer-made kicks. | "The one in the game currently is terrible to hear" |
| All other short sounds stay as they are, and everything is softer while the goal clip plays. | The owner's words |
| No computer-made crowd at all: no hissing "whoosh", no "yaaay". The end of a match has the whistle, the music and a real crowd cheering for the winner, cut from the owner's two recordings. Horn, poppers and fireworks stay silent there. | The owner disliked both, one after the other |
| The words after a defeat depend on the score, there are several for each kind, and they arrive with an impact. | "SO CLOSE!" came after every defeat, however heavy |
| **The key guide at kick-off shows one set when one person plays:** arrows and Space. With two players each sees their own. Only the picture differs: the letters and Enter still work alone. | "When the user is playing as 1 player ... use the arrow keys and spacebar" |
| Fans belong to a character and show it in many ways (flyer, name on the shirt, banner, signs), and goals show on their faces. | Asked for: "be creative with this" |
| **King Rumble's gate is a lockdown, not a goal:** the rival cannot defend their goal for a while. A ball that gets behind it stays in, nobody touches it, and it goes in or not by the force of the shot. Never pull it into the goal. King Rumble cannot walk through the gate either. On top of the lock: the **royal slam** as the gate lands and the **royal shot** while it is down. The computer defender stays calm about a ball left in front of its goal. | "The ball should not score on its own" (this replaced an earlier version that rolled it in); then asked for the power to be better, "just like everyone else", and chose these two and "Keep it calm"; and on walking through the locked gate: "remove that" |
| **Every own power has a signature:** a shot (or a second blow) that is the owner's own, told apart by its trail. The owner chose all twelve: Express shot, Thread yank, Smoke trail, Double image, Fizz shot, Sky volley, Reverse polarity, Thunder shot, Flambé shot, Comet shot, Bass drop, Horn header. No new keys, no new sounds, no longer holds, and no ball steered into a goal. | "Improve the powers of the remaining players just like how the kings improved" |
| The cup is **THE HEADHEAD CUP**, and its final has four bosses who take turns: King Rumble, Queen Kaboom, Mr Clunk, Nana Boo. | "Not only limited to the queen" |
| All names on the scoreboard have one size. | King Rumble's was smaller |
| An own power must weaken the rival, so that a goal becomes possible, and it must be plain to see what hit them. | "It seems to not make any meaning especially for DJ Loop" |
| Four separate losing animations: the old droop plus disbelief, tantrum and flop. Keep them independent. | Asked for as four, not a mix |
| All seven shared power-ups stay next to the star bubble with the own power. | Chosen by the owner |
| The ball can win a power-up too, for whoever touched it last. | Asked for |
| A new ball color **every match**, not during one. | Chosen by the owner |
| More than one piece of music in a match, and each match different. | One track was boring |
| Two phone styles, Buttons and Swipe. A tap kicks in both. | Asked for |
| Phone buttons stay big. | They were too small before |
| The picture fills the screen to its sides. The goals stand at the edges of the screen. | Asked for, with pictures |
| The scoreboard and the clock have a clear gap between them. | Asked for |
| No line about keys under the main menu, and no "P" under the pause button. | They confused more than they helped |
| No black square while loading. A short loading animation instead. | It flashed up on every reload |
| The white outline around a hovered button is complete, steady and lies on top of the other buttons. | It was cut off by its neighbours, and while it pulsed it nearly vanished |
| Sounds and celebrations live in `assets/`. | Asked for |
| Quality counts: look at pictures of what you made, moving things at several moments. | "Ensure the quality is higher and standard to this game" |

If the recordings (the ball kick included) are not the owner's own, their licenses have to allow use in a public game. Remind the owner before a push.

Write to the owner in plain words. Say what was tested and what was not.

---

## 3. How it fits together

### One frame

```
keys, mouse, touches ─► web/main.js ─► thfc_frame ─► Game.frame ─► a list of numbers ─► web/host.js ─► canvas
                              ▲                           │
                              └── thfc_music, thfc_cues, thfc_state ◄── music, volumes, sounds to play, choices to save
```

Blood decides everything: rules, menus, animation, camera, what to draw, which sound to play and how loud. JavaScript has no rules in it. Keep it that way.

The exports, all in `src/exports.blood`:

| Function | What it does |
|---|---|
| `thfc_game_size`, `thfc_game_new(game, seed, prefs)` | Room for the game, and a new game with saved choices |
| `thfc_frame(game, dt, held1, held2, taps, mouse, out)` | One frame. Returns how many numbers it wrote |
| `thfc_state(game)` | Saved choices in bits, whether a match is on, and how many fingers the game sees |
| `thfc_cues(game, out)` | Music, crowd and goal clip levels, then four numbers for each sound: id, gain, pan, rate |
| `thfc_music(game, out)` | The track now, and the tracks to have ready |
| `thfc_layer(id, out)` | One still picture, drawn once and kept: a stadium layer (id = stadium × 3 + layer) or a group of fans (id from 100, see below) |
| `thfc_near(side)` | How much closer the camera stands on narrow screens |
| `thfc_sound_count / _frames / _render`, `thfc_track_count / _frames / _render` | Making sounds and music |
| `thfc_gallery(sheet, t, out)` | Picture sheets for checking art |
| `thfc_rehearse`, `thfc_rehearse_cast` | Whole matches between two computer players, without pictures |
| `thfc_star_worth` | What a star is worth: the eight seconds after each star are played with the power, without it, and with Freeze instead |

`mouse` holds x, y, moved, click, side, touch, count, and then four numbers for each finger movement (at most 16 movements a frame).

Bits for `taps`: up 1, down 2, left 4, right 8, OK 16, back 32, mute 64, away 128, pause 256. Bits for held keys: left 1, right 2, jump 4, kick 8.

### Drawing codes

`src/art/pen.blood` writes them and `replay` in `web/host.js` reads them. **The two must match.**

1 save · 2 restore · 3 translate · 4 rotate · 5 scale · 6 beginPath · 7 moveTo · 8 lineTo · 9 quadratic · 10 bezier · 11 ellipse · 12 closePath · 13 fill(rgb, alpha) · 14 stroke(rgb, alpha, width) · 15 fill with linear gradient · 16 fill with radial gradient · 17 alpha · 18 clip · 19 still picture(id, x, y) · 20 lighter mode on/off · 21 rect · 22 roundRect · 23 kept part(id, x, y, w, h, n)

A **kept part** is a still piece of drawing (scoreboard, bubble, button, letter) that the host paints once and reuses. Its id must change when its look changes. Id ranges are the `KEEP_*` numbers in `src/art/pen.blood`: plate 0, face 2, clock 4, goal back 6, goal front 8, card 10, card text 12, help 14, bubble 15, ice 16, bracket 18, button 20, letters from 1000.

### Orders you must not shuffle

Numbers stand for things in many places. Add new ones **at the end**.

- Characters 0–12, stadiums 0–4, layers 0–2, sounds, tracks, dances, sulks, ball designs.
- `Power`: `Nothing`, the seven shared ones (`power_from` numbers them 0–6), `Star`, then the thirteen own powers in character order.
- Sounds: the powers' own sounds start at `FIRST_OWN` (33) in `assets/sounds/specials.blood`.
- Bits of the saved choices: muted 1, calm 2, plain (no power-ups) 8, swipe 16, whose turn it was in the cup final 32, 64 and 128 (a number from 0 to 4). `PREFS` in `web/main.js` is their sum, 251. Saved in the browser under `top-heavy-fc`.
- The rest of `thfc_state` is not saved: 4 a match is on, 256 to 32768 the number of fingers, 65536 (`STATE_COVERED`) the wipe hides everything.

### The picture

The world is 1600 × 900 units. Wider screens show more of the stands at the sides (up to 800 units each side), so nothing is stretched and there are no black bars. The goals follow the edges of the screen. The canvas is 180 to 1440 pixels high. If frames take longer than 19.5 ms on average, the detail drops by 0.85, at most twice.

### The fans' pictures

The crowd is far too much drawing for one frame, so it is kept as still pictures, and the page copies them.

- **Number of a picture:** 100 + set × 16 + side × 8 + half × 4 + mood. A set is one pair of characters in one stadium (`fans_id`). A side has two halves that hop at different moments. Moods: 0 calm, 1 gasp, 2 cheer, 3 sad.
- `web/main.js` draws them with the processor on a canvas of their own, a part at a time (`prepare`: `TURN` drawing steps in a frame, `RUSH` while the wipe covers the screen), and only shows a picture when it is whole.
- The four calm pictures must be ready before the wipe opens. When `STATE_COVERED` is on and one is missing, the page sends `dt` 0, so the wipe waits, at most a few frames. The other moods follow during the count.
- A mood that is not ready yet shows as calm. Until the calm picture of a new match is ready, the last match's stays. So the stands are never empty.
- After the window changes size all pictures are drawn again (`forget`).

### Sound

Every sound is made once at start in a separate worker in the order of its number, so the game appears at once and sounds arrive a moment later. A piece of music is about 14 MB in memory, so it is made only when a match will need it and forgotten afterwards. Music and crowd are loops with volume controls of their own.

Eight sounds are recordings. Their length in `sound_ms` is 0, which means "recorded: do not make it". `tools/build.mjs` puts their files inside the page (`RECORDED`, by id; the tab's two icons go in there too) and `web/main.js` decodes them. If one cannot be decoded, the game runs without it.

- **Four long ones, mp3:** `Crowd` (1), `Cheer` (9), `Missed` (10) and `GoalClip` (53). They have ways of their own, below (`LONG` in `web/main.js`).
- **Four short ones, WAV:** `KickOne` (2), `KickTwo` (3), `Header` (4) and `Grass` (58). They play like any short sound. They are WAV because an mp3 starts with a moment of silence, and a kick must be heard at once.

**The crowd** (`gather`, `crowdLevel`) plays round and round from the start; only its level changes. The file is a ring of exactly 40 s (`ROUND`) with 0.3 s more at both ends, so any 40 s of it join up and the silence at the start of an mp3 is never heard. A low level also makes it dull, like a stadium far away. As the level rises it gets brighter, and a second copy, half way round, joins in. **The groan** (`groan`) goes through the crowd's volume control, so it is softer when a goal falls after all, and silent when muted.

**The goal clip** skips the moment of silence every mp3 starts with, and plays through a third volume control. While its level is zero it stands still, so after a pause it goes on where it was. **The winner's cheer** (`Cheer`, 9) uses the same volume control, because the two never play at once: a golden goal lets the clip fade first. `startClip` starts it 0.3 s after the final whistle.

Everything passes through one compressor, and then a gentle limit that keeps several loud sounds at once from crackling.

### Time

The rules run 120 steps a second, whatever the screen does. The same seed and the same input give the same match. Things that only look nice (`Fx`, the rig, `Gala`) run on frame time and never change a match.

---

## 4. File map

### In the main folder

| File | What it is |
|---|---|
| `agent.md` | This guide |
| `CLAUDE.md` | Points agents here |
| `README.md` | For players and builders |
| `package.blood` | Name, dependencies, order in which files are compiled, `thfc_*` exports |
| `workspace.blood` | Members, and Blood version 0.0.25 |
| `vercel.json` | Hosting: serve `dist` as it is, build nothing |
| `.gitignore` | Leaves out all of `dist` except `dist/index.html` |

### `src/`: the game

| File | What it does |
|---|---|
| `src/game.blood` | The heart: screens, menus, buttons, camera, saved choices, which sound for which event (`Game.hear`), volumes (`Game.levels`), the demo match behind the menu |
| `src/exports.blood` | Everything the page can call |
| `src/ai.blood` | The computer player: three levels, `Brain`, `Brain.play_own` for own powers |
| `src/cup.blood` | The cup: draw, rounds, levels, grounds |
| `src/cup_screens.blood` | Cup screens: choose a player, the draw, the trophy; `powers_row` |
| `src/playlist.blood` | Which three pieces of music a match gets |
| `src/stands.blood` | How excited the crowd is, for the ears, and when it groans |
| `src/verdict.blood` | The line after a defeat: which kind, which words, how they arrive |
| `src/touch.blood` | Fingers: pad, swipes, taps |

### `src/sim/`: rules, no drawing

| File | What it does |
|---|---|
| `src/sim/arena.blood` | Sizes of pitch, goals, ball and bodies |
| `src/sim/match.blood` | Phases, clock, goals, golden goal, stuck ball |
| `src/sim/player.blood` | Running, jumping, kicking |
| `src/sim/ball.blood` | Flight, bounces, hits with heads, feet, bodies and posts |
| `src/sim/power.blood` | Bubbles, the shared powers, the star, the `Power` list |
| `src/sim/special.blood` | The thirteen own powers, and the limits on holding a rival |
| `src/sim/events.blood` | What happened in a step. Sound, effects and camera listen to this |

### `src/anim/`: motion

| File | What it does |
|---|---|
| `src/anim/rig.blood` | 25 joints, each on a spring. Moods Game, Joy, Gloom, Show. Also faces |
| `src/anim/held.blood` | How a player looks while a rival's power has them: thrown, sitting, running away, weightless, dancing |
| `src/anim/fx.blood` | Everything that flies or shakes but changes nothing: dust, sparks, confetti, the motes of a shot, nets, camera shake |

### `src/art/`: drawing

| File | What it does |
|---|---|
| `src/art/pen.blood` | The drawing codes, kept parts, color mixing |
| `src/art/roster.blood` | **The thirteen characters**: names, colors, kits, strengths, powers |
| `src/art/head.blood` | Heads and faces: `head_back`, `head_front`, `draw_head` |
| `src/art/body.blood` | Limbs, shirts and their patterns, `draw_player`, `head_reach` |
| `src/art/props.blood` | The ball and its eight designs (`BALLS`, `ball_colours`), goals and nets |
| `src/art/stage.blood` | The five stadiums: names, layers, pitch, life in sky and air |
| `src/art/crowd.blood` | The stands without people: terraces, seats, stairways, roofs |
| `src/art/fans.blood` | The people: who supports whom, what they wear and hold, their moods (`crowd_feel`), their pictures |
| `src/art/peaks.blood` | Scenery of the snow stadium |
| `src/art/rooftop.blood` | Scenery of the rooftop stadium |
| `src/art/font.blood` | Our own alphabet, drawn in strokes |
| `src/art/hud.blood` | Scoreboard, big shouts, cards, key pictures, corner buttons |
| `src/art/fingers.blood` | Phone pad, thumbs, pictures of gestures |
| `src/art/powers.blood` | Bubbles, icons, ice, shield, timers, colors and shouts of powers |
| `src/art/specials.blood` | How the own powers look, on the winner, on the rival and on the ball; the gate (`draw_gate`), the word over a struck rival (`struck_word`) and the color of a power's letters (`bright_colour`) |
| `src/art/trails.blood` | The trail behind the ball, ordinary, golden and one for every signature shot (`shot_kind`, `streak`, `Fx.draw_trail`, `Fx.lay`), Nana Boo's thread, Queen Kaboom's charged boot |
| `src/art/trophy.blood` | Trophy, rays, the draw of the cup |
| `src/art/gallery.blood` | Picture sheets for checking |
| `src/art/moods_gallery.blood` | Sheets of the losing animations |
| `src/art/party_gallery.blood` | Sheets of the confetti |
| `src/art/specials_gallery.blood` | Sheets of the own powers |
| `src/art/fans_gallery.blood` | Sheets of the fans |

### `assets/`

| File | What it does |
|---|---|
| `assets/sounds/effects.blood` | **The list of all sounds**: ids, lengths, making the general ones |
| `assets/sounds/toys.blood` | Power-up and party sounds |
| `assets/sounds/specials.blood` | Sounds of the own powers |
| `assets/sounds/band.blood` | Instruments and mixer for the music |
| `assets/sounds/music.blood` | The six pieces of music |
| `assets/sounds/goal-celebration.mp3` | The owner's clip for goals, 5.9 s stereo, 192 kbit/s |
| `assets/sounds/stadium-crowd.mp3` | The background crowd: 40.6 s stereo, 96 kbit/s. Made from two even stretches of the owner's recording (7 to 31 s and 40 to 62 s, without the whistles between them), brought to one loudness and joined with 3 s fades |
| `assets/sounds/missed-goal.mp3` | The groan "oooo": 2 s stereo, 160 kbit/s. The owner's recording from 0.36 s, faded before another tone begins at 2.2 s |
| `assets/sounds/victory-crowd.mp3` | The winner's cheer: 8.2 s stereo, 192 kbit/s. The start of the goal clip, blended into the liveliest seconds (10 to 17) of the stadium recording, one loudness, 3 s fade at the end |
| `assets/sounds/kick-one.wav`, `assets/sounds/kick-two.wav` | The ball sounds: mono, 16 bit, 44.1 kHz, cut exactly where each hit starts. The owner's recording holds four hits. Player 1's kick is the third (3.71 s, the crispest), player 2's or the computer's the second (1.64 s, a little lower) |
| `assets/sounds/ball-head.wav` | Ball on head or body: the first hit (0.09 s, the dullest), a little higher |
| `assets/sounds/ball-grass.wav` | Ball on grass: the fourth hit (5.97 s), lower and with the high part taken off |
| `assets/celebrations/dances.blood` | Seven celebrations for a scorer |
| `assets/celebrations/sulks.blood` | Four losing animations |
| `assets/celebrations/gala.blood` | The stadium's part: flags, camera flashes, fireworks, streamers |
| `assets/celebrations/party.blood` | Confetti |
| `assets/celebrations/party_tests.blood` | Its tests |

### `web/`: the page

| File | What it does |
|---|---|
| `web/index.html` | The page, loading animation, "turn your phone" note, error note |
| `web/main.js` | Input, sound, saved choices, the frame loop, starting up |
| `web/host.js` | Puts the drawing list on the canvas, keeps still parts |
| `web/icon.svg` | The icon in the browser's tab: Rusty's head in few, big shapes, with a light rim for dark tabs. It must still read at 16 pixels |
| `web/icon.png` | The same at 32 pixels, for browsers that cannot draw the first. Made from it, so make it again after a change |

### Tests

`src/game_tests.blood` (menus, sounds, screens) · `src/cup_tests.blood` · `src/touch_tests.blood` · `src/stands_tests.blood` · `src/verdict_tests.blood` (the lines after a defeat) · `src/sim/sim_tests.blood` (physics and rules) · `src/sim/power_tests.blood` · `src/sim/special_tests.blood` · `src/sim/shots_tests.blood` (signature shots) · `src/art/specials_tests.blood` · `src/art/fans_tests.blood` · `assets/celebrations/celebration_tests.blood` · `assets/sounds/sound_tests.blood`

### `tools/`

`tools/build.mjs` · `tools/b.sh` · `tools/check.mjs` · `tools/chrome.mjs` · `tools/fair.mjs` · `tools/gallery.mjs` · `tools/guide.mjs` · `tools/listen.mjs` · `tools/look.mjs` · `tools/rehearse.mjs` · `tools/sounds.mjs`. See section 9.

### `pkg/`

`pkg/motion` (springs, easing) and `pkg/audio` (sound making). Both come with Blood and have their license in `pkg/LICENSE`. **Do not edit them.**

### Where to go for a change

| You want to change | Open |
|---|---|
| A character's look, colors, strengths | `src/art/roster.blood`, then `src/art/head.blood`, `src/art/body.blood` |
| What an own power does / looks like / sounds like | `src/sim/special.blood` / `src/art/specials.blood` / `assets/sounds/specials.blood` |
| An own power's words on the player card / its name and color | `gift` in `src/art/roster.blood` / `src/art/powers.blood` |
| The words after a defeat | `src/verdict.blood` |
| What the fans wear, hold and shout | `src/art/fans.blood` |
| Who waits in the cup final | `BOSSES` in `src/art/roster.blood` |
| How long an own power lasts | `src/sim/special.blood` (and the text in `README.md`) |
| How hard the computer plays | `src/ai.blood` |
| How running, jumping, kicking feel | `src/sim/player.blood` |
| How the ball behaves | `src/sim/ball.blood` |
| Which sound plays when, and how loud | `Game.hear` and `Game.levels` in `src/game.blood` |
| A menu or button | `src/game.blood`, cup ones in `src/cup_screens.blood` |
| Phone buttons | `src/touch.blood` (where they react) and `src/art/fingers.blood` (how they look) |

---

## 5. Characters

All in `src/art/roster.blood`. Speed, jump and power multiply the normal values. Colors are hex: shirt / trim / shorts / boots.

| Id | Name and line | Speed · Jump · Power | Own power | Look | Shirt |
|---|---|---|---|---|---|
| 0 | RUSTY, "Always in a hurry" | 1.05 · 0.99 · 0.97 | Full Steam | Orange spiky hair, freckles | Teal and cream sash, 15A8A0 / FFF4DC / 0E6E76 / FFC82E |
| 1 | NANA BOO, "Knits, naps, nutmegs" | 0.96 · 0.98 · 1.08 | Yarn Tangle | Grey bun with a ribbon, round glasses, wrinkles | Purple with yellow knitted zigzag, 9A6BE0 / FFE27A / 5B3BA0 / F25C8A |
| 2 | BRINE, "Shots like cannons" | 0.95 · 0.97 · 1.10 | Cannonball | Sailor: brown beard and moustache, cap with folded band and bobble | White and blue hoops, F4F7FF / 2456A8 / 1B3C7A / E8483F |
| 3 | ZUZU, "Blink and she scored" | 1.07 · 1.01 · 0.94 | Blink | Dark hair, gold earring | Pink and gold halves, F03E8C / FFD23E / A81F66 / 37D3E6 |
| 4 | DR FIZZ, "Football is a science" | 0.98 · 1.04 · 1.01 | Mix-Up | Green hair with one proud curl, goggles on the forehead, moustache, big nose, narrow jaw | Lab coat, EAF6EF / 53B948 / 3E7F56 / 7B55D8 |
| 5 | MO HAWK, "Jumps over buses" | 0.99 · 1.06 · 0.97 | Sky Stomp | Pink mohawk, cropped sides, gold ear ring | Dark with a pink bolt, 34304A / FF3FA0 / 1F1C30 / B6FF3C |
| 6 | MR CLUNK, "Wind him up and run" | 1.01 · 0.94 · 1.07 | Magnet | Wind-up robot: key in the back, aerial with lamp, ear bolts, riveted brow, jaw seam, orange nose | Lime and slate panel, C8E04A / 37474F / 37474F / FF6B3D |
| 7 | QUEEN KABOOM, "Has never lost a cup" | 1.02 · 1.02 · 0.99 | Kaboom | Blue thundercloud curls, crown, lightning earring | Crimson and gold sash, C41F3E / FFD23E / 5E1030 / FFD23E |
| 8 | CHEF BISQUE, "Serves hot shots" | 0.97 · 0.96 · 1.09 | Hot Ball | Tall chef's hat, thin curly moustache, neckerchief | Orange cook's jacket with buttons, F58A2A / FFFFFF / 4A4F68 / E8483F |
| 9 | COSMO, "Not from around here" | 1.00 · 1.08 · 0.94 | Moon Flight | Green alien, bald with spots, feelers | Blue with a ringed planet, 2F9BEA / F4F7FF / 23408E / FF7AC8 |
| 10 | DJ LOOP, "Drops the ball and the beat" | 1.08 · 0.97 · 0.97 | Dance Loop | Long locks with beads, headphones | Yellow with a sound meter, FFC83A / 2A2438 / 2A2438 / 37D3E6 |
| 11 | HELGA, "Tough as ice" | 0.96 · 1.00 · 1.06 | Viking Size | Blonde braids, steel horned helmet with a gold rib | Green and gold chevron, 2F8F4E / FFD87A / 5A3A26 / 9C5B32 |
| 12 | KING RUMBLE, "Rules the pitch" | 0.92 · 0.94 · 1.10 | Castle Gate | Silver beard and moustache (`royal_beard`, `royal_moustache`), big crown with a red cap (`royal_crown`) | Royal purple with an ermine collar, 6F1FA6 / FFD23E / 3E1A6E / FFD23E |

Everyone has a spare kit. The player on the right wears it when the two shirts are too alike (`visiting_kit`).

Win rates against all others with own powers on, 2,040 matches for each number, easy / normal / hard, measured on 2026-12-29 with the signature shots. The target is 42 to 58%, and on hard not above about 56 for King Rumble.

Rusty 50.5 / 47.9 / 47.1 · Nana Boo 51.3 / 48.4 / 48.5 · Brine 53.9 / 55.1 / 53.7 · Zuzu 46.0 / 46.6 / 50.9 · Dr Fizz 48.4 / 47.7 / 46.3 · Mo Hawk 49.5 / 46.9 / 49.7 · Mr Clunk 52.3 / 54.8 / 52.7 · Queen Kaboom 52.0 / 51.5 / 53.0 · Chef Bisque 50.3 / 52.4 / 49.8 · Cosmo 47.4 / 43.3 / 45.3 · DJ Loop 48.8 / 50.4 / 49.8 · Helga 51.7 / 52.2 / 52.1 · King Rumble 47.8 / 52.8 / 51.1

---

## 6. Rules and numbers

### Pitch (`src/sim/arena.blood`)

Ground at y 770, ceiling at −60, middle at x 800. Goal 118 deep and 290 high. Ball radius 30, head radius 56 (centre 124 above the feet), body radius 32. Players start 430 from each side. The ball drops from y 300.

### Match (`src/sim/match.blood`)

- Phases: Ready → Play → Goal → Ready … → Over. A match lasts 60 s.
- Count before the first kick-off 3 s, later ones 1.3 s. A goal is celebrated for 2.7 s of match time, which is about 3.2 s for the player because time slows down.
- **A goal counts when more than half of the ball is over the line and under the bar.** So a ball squeezed between two players in the goal still counts. This was a bug once. Keep its test.
- A ball trapped between two players for 0.45 s knocks them apart. A ball that stays in one place for 3.5 s pops up.
- Level after 60 s: golden goal. The clock stops and the next goal wins.
- Slow motion after a goal (0.26 up to full speed) and at the final whistle (0.28 up to full speed), but not at the whistle after a golden goal. A very hard kick (force above 0.85) freezes the picture for 0.035 s, never with "less motion". 
- The result screen comes 3.4 s after the final whistle, or after 1.9 s if the player presses something.

### Movement (`src/sim/player.blood`, `src/sim/ball.blood`)

Run 470, jump 1010, gravity 2700 (5600 when jump is let go early). A jump still works 0.09 s after leaving the ground, and a jump pressed 0.12 s too early is remembered. A kick swings from 0.05 to 0.18 s, the next is possible after 0.32 s. A shot leaves at about 1330, more or less by timing (0.72 to 1.12), strength, size and power. The ball never goes faster than 1850, except from Brine's cannon. Ball gravity 1500, bounce 0.72 on the floor, 0.74 on walls, 0.12 in the net.

### Shared powers (`src/sim/power.blood`)

| Id | Power | Lasts | Effect |
|---|---|---|---|
| 0 | Giant ball | 8 s | Ball radius 46 |
| 1 | Freeze | 2.2 s | The rival cannot move |
| 2 | Speed boost | 7 s | × 1.42 |
| 3 | Big goal | 8 s | The goal you shoot at is 400 high |
| 4 | Shrink | 6.5 s | The rival at 0.6 size |
| 5 | High jump | 8 s | × 1.26 |
| 6 | Goal shield | 4.5 s | Closes your own goal |

The first bubble comes after 4 s. The next comes 5 to 8 s after one is taken, 1.5 s after one that nobody took (each stays 9 s), and 3 to 5.5 s after a kick-off. Player or ball can take it. 15% are **star bubbles**, with at most two ordinary ones between stars. A star gives the own power of whoever wins it. A kick-off ends every power.

### Own powers (`src/sim/special.blood`)

The rule behind all of them: they weaken the rival, so that a goal becomes possible, and anyone can see what hit them.

| Power | Lasts | What it does to the rival | What else |
|---|---|---|---|
| Full Steam (Rusty) | 8 s | Flips them over when they are within 270 and Rusty is not running away from them. Arrows on the grass show how far that is | Runs × 1.5 |
| Yarn Tangle (Nana Boo) | 5 s | Trips them for 1.2 s, then a quarter of their speed, no jump, kicks × 0.35 | Left and right in turn work it loose, but not before 3.6 s |
| Cannonball (Brine) | Two shots within 9 s | The bang at the start throws them. A shot that hits carries them off for 0.4 s | Shots × 1.45, up to 2500. A header fires too, at 900. The balls under Brine count the shots left |
| Blink (Zuzu) | Twice within 5 s | Trades places: they end up 160 behind the ball | A kick out of reach puts Zuzu 60 behind the ball |
| Mix-Up (Dr Fizz) | 5 s | Dizzy for 0.6 s, then their left and right swap | |
| Sky Stomp (Mo Hawk) | 6 s | A quake at the start, and each landing sends a wave (at most one every 1.2 s, up to 900 far) that floors them for 0.9 s | The quake shakes the ball loose |
| Magnet (Mr Clunk) | 5.5 s | Their boots are gone: kicks × 0.35 | Pulls the ball from up to 900 away |
| Kaboom (Queen Kaboom) | At once, then 4 s for the charged kick | Thrown up (1350) and back (300) | The ball flies upfield |
| Hot Ball (Chef Bisque) | 4 s | Burned and thrown when within 100 of the ball. The haze around the ball shows exactly how far that is (`HEAT`) | The ball goes on at 0.6 of its speed. Each burn takes 1 s off the power, the next is possible after 0.45 s |
| Moon Flight (Cosmo) | 5.5 s | Thrown up, then floats down slowly for 4 s | Hold jump to fly; runs × 1.4, kicks × 1.3 in the air |
| Dance Loop (DJ Loop) | 5 beats, 3.25 s | Has to dance for two thirds of each beat, and every beat leads them 90 out of their goal. The fifth beat throws them | DJ Loop runs and kicks × 1.15 meanwhile |
| Viking Size (Helga) | 6 s | Runs away for 1.2 s when she comes near | 1.33 times bigger, kicks × 1.1 |
| Castle Gate (King Rumble) | 3 s | Thrown away from their goal as the gate lands, sit for 0.5 s, and are locked out by it: it falls in 0.2 s and stands 345 from their wall | Kicks 1.15 times as hard while the gate is down, and the ball leaves a golden trail. The lockdown, below |

**The signature shots:** the owner of every other star has a shot of their own too. `Ball.load` in `src/sim/special.blood` marks the ball as it is struck (`Ball.sign`: `shot`, whose power it is, and `shot_t`, 1.2 s left, `SHOT_SECONDS`), and `Player.signature` says whether this kick counts as one. The mark ends by itself, at the rival's touch, behind the gate, at a goal and at a kick-off. `Player.might` holds the harder kicks. All of them work on both sides alike.

| Shot | When | What it does | Trail |
|---|---|---|---|
| Express shot (Rusty) | Running forward faster than 400 | × 1.15 | White steam |
| Thread yank (Nana Boo) | First kick once the tripped rival can be held again, about 2 s in. Once per star | Throws them towards Nana Boo (330 back, 620 up), no sitting. "YANKED!" | The thread pulls tight; the ball trails wool |
| Smoke trail (Brine) | Both cannon shots | Looks only | Black smoke that hangs in the air |
| Double image (Zuzu) | First kick within 1 s of trading places (`traded_t`) | × 1.10 | Pink after-images |
| Fizz shot (Dr Fizz) | Every kick | × 1.25 and flat, and the ball swings 28 up and down around its path, four times (`Ball.wobble`). Where it ends up does not change | Green bubbles |
| Sky volley (Mo Hawk) | Kicks in the air | × 1.2 and flat (`FLAT`) | Pink bolt |
| Reverse polarity (Mr Clunk) | Every kick | Shoves off a rival within 260 of the ball, on either side (`Ball.repel`), without holding them. The kick is no harder | Red and blue sparks |
| Thunder shot (Queen Kaboom) | The next kick within 4 s of the blast. The boot glows until then | × 1.25 and flat | Yellow and red lightning |
| Flambé shot (Chef Bisque) | Every kick | × 1.15 and flat. A burn no longer slows this shot | Flames |
| Comet shot (Cosmo) | Kicks in the air | × 1.3, as before. Pushes back a rival it hits (`Ball.crash`), without holding them, and keeps 0.55 of its speed | Comet's tail |
| Bass drop (DJ Loop) | Fifth beat of the dance, in place of the last step | Throws the rival away from their goal (330 back, 560 up). "BASS DROP!" | Shots leave the bars of a sound meter |
| Horn header (Helga) | Headers going forward | Fly at 1250 | Ice |

Zuzu's shot stays at the usual angle on purpose: flat, Zuzu won about 60% of matches. If a player gets too strong, trim the shot first, never the look. The events `Yank`, `Drop`, `Repel` and `Comet` are for pictures only and make no sound. When a player heads the ball, `Ball.sign` also makes it theirs: before that, a ball the rival had touched last still counted as the rival's, and Brine was struck down by their own cannonball. Pictures: sheets 160 to 167.

**The lockdown:** the power is the lock and never a goal by itself. The rival cannot defend their goal while the gate is down. A ball that passes it cannot get out again, neither through it nor over it (`Ball.meet_gate`), and from then on **nobody can touch it**, and no power moves it. The gate stops **both** players for as long as it is down, King Rumble too, with or without a ball behind it, running or jumping. Whoever stands inside as it falls is slid out (`Player.stay_inside`). Only the ball gets past. It flies, bounces and rolls as anywhere else, and leaves the bars with 0.6 of its speed (`GATE_BOUNCE`), so a good shot goes in, straight or off the bar and the gate, and a weak one lies in front of the goal. The gate lifts when its time is up, ball or no ball, and a ball that is still there is in play again. A shield on that goal breaks. The final whistle does not wait. "LOCKED OUT!" stands over the goal for 1.5 s, and in its last second the gate strains at its chains, as a warning. `lock_t` in `Pitch` tells that a ball is behind it. Measured in 10,761 cases with computer players: 73 / 70 / 65% of the balls go in while the gate is down (easy, normal, hard). Once it lifts, the computer defender goes over a ball that lies there and clears it (`left_t` in `src/ai.blood`); before that it ran at the ball and pushed most of them in. Do not steer the ball, and do not let King Rumble walk through the gate: the owner had that removed.

**The royal slam and the royal shot:** in the step in which the gate reaches the ground (`Match.resize` in `src/sim/power.blood`), `Match.slam` throws the rival up and away from their goal (`SLAM_BACK` 330, `SLAM_UP` 640) and they sit for `SLAM_SIT` 0.5 s. It happens once, does not move the ball, and keeps to the limits on holding a rival: one who was held just before is locked out but not thrown. The event `Slam` draws the clods, dust, ring and shake; the iron in the sound `GateUp` already lands at that moment, so no sound was added. While the gate is down `Player.might` gives King Rumble `ROYAL_FORCE` 1.15, and `Fx.draw_trail` turns gold when they were the last to touch the ball. If King Rumble ever gets too strong, trim in this order: `ROYAL_FORCE` down to 1.08, `SLAM_SIT`, then the gate's time, not under 2.5 s. Pictures: sheets 124 and 125.

**Seeing who has a power:** the winner of every star stands on a colored ring that blinks before the power ends, and a small clock under the scoreboard counts it down. A word over the rival says what hit them (`struck_word`).

**Limits on holding a rival** (`Player.reckon` in `src/sim/player.blood`): never longer than 1.3 s in one go (`LOST_RUN`) and 2.2 s in all from one power (`LOST_SUM`), and then 1 s in which nothing can hold them (`SAFE_SECONDS`). Freeze waits that second out too. Slowness, wool and swapped keys do not count as holding. A strike that has to wait (`waits`) comes only when the last hold is over (`Player.ready`), or its time would be cut, and its owner gets nothing before that. When both have the same star, both act as they were before the other did (`Match.step`), so the left side has no advantage. Do not make a power stronger by holding longer: give its owner something instead, as with DJ Loop. A goal and a kick-off end every effect.

**What a star is worth** (`node tools/fair.mjs dist/thfc.wasm 85 <level> worth`). The targets: whoever wins a star scores first within 8 s in at least 40, 35 and 30% of cases (easy, normal, hard), and at least 90% of the stars reach the rival. Measured on 2026-12-29 with 2,040 matches per character and level, easy / normal / hard:

- **Scored first after a star, %:** Rusty 63 / 56 / 50 · Nana Boo 47 / 48 / 46 · Brine 55 / 61 / 63 · Zuzu 49 / 49 / 54 · Dr Fizz 42 / 37 / 34 · Mo Hawk 58 / 54 / 52 · Mr Clunk 42 / 53 / 47 · Queen Kaboom 52 / 51 / 45 · Chef Bisque 43 / 49 / 51 · Cosmo 54 / 52 / 52 · DJ Loop 54 / 56 / 50 · Helga 51 / 51 / 46 · King Rumble 51 / 59 / 57
- **Gain** (how much the lead in first goals grows, in points, against the same star with nothing in it): Rusty 26 / 22 / 13 · Nana Boo 16 / 24 / 33 · Brine 31 / 44 / 51 · Zuzu 18 / 27 / 37 · Dr Fizz 12 / 19 / 14 · Mo Hawk 29 / 34 / 33 · Mr Clunk 23 / 36 / 35 · Queen Kaboom 26 / 34 / 28 · Chef Bisque 18 / 27 / 37 · Cosmo 25 / 36 / 44 · DJ Loop 22 / 31 / 20 · Helga 29 / 32 / 32 · King Rumble 20 / 39 / 48
- **Stars that reach the rival:** 90% or more for everyone.

Everybody meets the targets. Dr Fizz is the closest to them (42 / 37 / 34). Cosmo wins the fewest matches.

### Computer player (`src/ai.blood`)

| | Easy | Normal | Hard |
|---|---|---|---|
| Reacts after (s) | 0.30 | 0.16 | 0.07 |
| Misjudges the ball by up to | 95 | 42 | 10 |
| Kicks when it could | 50% | 80% | 100% |
| Jumps when it could | 35% | 70% | 95% |

It uses the same buttons as a person and never runs faster than one. A gate stops its run, and after the gate lifts it jumps over a ball left in front of its goal before clearing it.

### The cup (`src/cup.blood`)

It is called THE HEADHEAD CUP. Eight of the thirteen, you at the top left. Quarter-final on easy, semi-final on normal, final on hard. The other half holds a **boss** who always reaches the final. Four take turns, in the order of `BOSSES` (`src/art/roster.blood`): King Rumble, Queen Kaboom, Mr Clunk, Nana Boo. Whoever you play as is passed over. The first turn is chance, after that `next_turn` moves on with each new cup, and the turn is saved, so it survives a reload. Grounds: Maple Park or Pine Peaks, then Coral Cove or Skyline Deck, then Lantern Bowl for the final. After a defeat you may try again. A cup lasts until the page is closed.

---

## 7. Assets

### Sounds (`assets/sounds/effects.blood`)

| Id | Sound | When |
|---|---|---|
| 0 / 1 | Music / Crowd | The two loops. The crowd is a recording |
| 2 / 3 | KickOne / KickTwo | A kick of player 1 / of player 2 or the computer. Recordings |
| 4 | Header | Ball on head, and a little lower and softer on a body. A recording |
| 5 | Bounce | Ball on the edge of the pitch (wall and ceiling) |
| 6 | Post | Post or bar, with Missed when hard |
| 7 / 8 | Whistle / FullTime | Kick-off and goal / final whistle, golden goal starts |
| 9 | Cheer | The crowd cheers the winner, only at the final whistle. A recording |
| 10 | Missed | The crowd groans "oooo" after a shot on the bar. A recording |
| 11 / 12 | Jump / Land | |
| 13 / 14 | MenuMove / MenuPick | Menus |
| 15 / 16 | Count / Go | 3, 2, 1, go |
| 17 / 18 | Net / Bump | Ball in the net / players collide |
| 19 / 20 | Appear / Take | A bubble comes / is won |
| 21 / 22 | Freeze / Thaw | |
| 23 | Fanfare | Trophy screen |
| 24 / 25 / 26 | Shrink / Grow / Spring | Small, back to size, high jump |
| 27 / 28 / 29 | ShieldUp / ShieldHit / ShieldDown | |
| 30 / 31 / 32 | Firework / Popper / Horn | Party at a goal and on the trophy screen, from `assets/celebrations/gala.blood`. Silent at the end of a match |
| 33 | StarAppear | A star bubble comes |
| 34–45 | SteamUp, TangleUp, CannonUp, BlinkUp, MixUpUp, StompUp, MagnetUp, KaboomUp, HotUp, MoonUp, ReplayUp (Dance Loop), VikingUp | An own power starts |
| 46–52 | Barge, Fire, Smash, Blink, Stomp, Burn, Burst | Own powers at work. Burst is no longer played |
| 53 | GoalClip | The owner's recording, only when a goal is scored |
| 54 / 55 / 56 | Beat / Tumble / Yelp | A beat of the Dance Loop / a thrown rival comes down / a rival runs away from Viking Size |
| 57 | GateUp | The Castle Gate falls, and its iron lands 0.2 s later, with the slam |
| 58 | Grass | Ball on the ground. A recording |

**The ball** (`Game.hear`): force decides loudness and, a little, pitch: kick 0.3 + 0.7 × force, header 0.28 + 0.6, body 0.2 + 0.6, grass 0.06 + 0.5. The ball on a body is heard only when they meet faster than 200, and then not again for 0.25 s (`BODY_REST`), so dribbling does not rattle. A rolling ball is silent. Measured: from contact to sound 3 to 8 ms; over music and crowd the kicks 16 to 17 dB, head and body 13, grass 8.

**A goal** (`Game.scored`): the clip starts at once at full level. All other sounds play at half strength (`UNDER_CLIP`), music at 0.13 and crowd at 0.12, without a swell. The clip fades over the last half second of the celebration and is gone before the next kick-off, or before the final whistle after a golden goal. Measured: it starts within 40 ms, about 21 dB over music and crowd and 9 to 15 dB over the other sounds.

**The crowd in play** (`src/stands.blood`): its level is 0.30 plus 0.55 times the larger of `Fx.hype` counted from its resting value `HYPE_AT_REST` (events: bar 0.7, power taken 0.45) and `Stands.thrill` (danger: the ball near a goal, more so when it flies there; the last 10 s; golden goal). It rises fast and settles slowly. Measured: 4.5 dB louder with the ball in front of a goal than with the ball in the middle.

**The groan:** the bar must be hit with a force of 0.25 or more (`GROAN_FORCE`). It comes 0.2 s after the ring, and not at all when a goal falls in that time. Then there is none for 3 s. Computer against computer that makes about 1.6 groans a match on easy and 3.2 on normal and hard.

**The end of a match:** final whistle, 0.3 s later the winner's cheer, and music at 0.22, which rises to 0.42 as the cheer dies away. The cheer lasts about 8 s, so it runs from "FULL TIME" into the result screen; Rematch or the menu fades it at once. The crowd's murmur goes to zero, and the party on screen makes no sound. Measured: about 17 dB above the music and 1 dB under a goal.

Each sound is played with a small random change of speed so that repeats do not sound the same, and placed left or right by where it happened.

### Music (`assets/sounds/music.blood`)

| Id | Piece | Speed | Energy |
|---|---|---|---|
| 0 | Kick Off, the main theme, also in the menus | 116 | 1 |
| 1 | Back Heel Funk | 100 | 0 |
| 2 | Terrace Brass | 124 | 2 |
| 3 | Samba Boots | 102 | 3 |
| 4 | Surf the Wing | 152 | 4 |
| 5 | The sprint | 168 | 5 |

`src/playlist.blood` picks three for each match: one from kick-off, one from half-time (30 s left), and the liveliest for the last 15 s and golden goal. Never the same three twice running, and never the same start.

Loudness: every piece at −18 LUFS, peaks under 0.86. Volumes in `Game.levels`: in play music 0.26 and crowd 0.30 to 0.85, rising with excitement; before kick-off 0.38; paused 0.14 and 0.10; result music 0.22 rising to 0.42 and no crowd; trophy 0.46 and 0.55, with the music down to 0.10 for the first 2.4 s so that the fanfare is heard; menus 0.50 and 0.10.

### The line after a defeat (`src/verdict.blood`)

One player and the cup only. Two players get "RUSTY WINS!", a winner "YOU WIN!".

| Kind (`Loss`) | When | Lines | Arrival |
|---|---|---|---|
| Golden | Lost by a golden goal | SO CLOSE! / SO NEAR! / HEARTBREAK! | Rises, cracks in the middle, sags |
| Slipped | You had led by 2 or more (`Game.lead`) | IT SLIPPED AWAY! / WHAT A TURNAROUND! | Slides aside and catches itself |
| Close | By 1 | SO CLOSE! / NEARLY! / INCHES AWAY! | Lands and trembles; the winner's number beats like a heart |
| Clear | By 2 or 3 | NOT TODAY! / NEXT TIME! / SECOND BEST! | One word drops after the other, with dust and a bump |
| Heavy | By 4 or more | OUCH! / FLATTENED! / HAMMERED! | One slam that shakes the picture and dents the score box; the first letter hangs by a corner |

The table is in order: the first row that fits counts. A small line gives the fact ("BEATEN BY 5", "YOU LED BY 2"). The same words never come twice running (`Game.verdict` remembers the last). Gold is for winners: defeats are pale blue, coral or deep red. Everything lies still before the buttons react at 1.5 s. "Less motion" only fades the words in. No sound of its own.

### Celebrations of the scorer (`assets/celebrations/dances.blood`)

0 bounce with fists up · 1 shimmy · 2 aeroplane · 3 knee slide · 4 spin · 5 robot · 6 bow. `joy_pose` sets the joints and `joy_move` moves the whole body. There is no backflip, on purpose.

### Losing animations (`assets/celebrations/sulks.blood`)

0 droop (the first one: hanging head and arms) · 1 disbelief (hands to the head, staggers, arms to the sky) · 2 tantrum (on the knees, fists hammering the grass, tears) · 3 flop (falls stiff on the face, twitches, looks up). `act_for` lets them take turns within a match. With "less motion" the flop becomes a sit.

### The stadium's part (`assets/celebrations/gala.blood`)

Flags and scarves, camera flashes, streamers, fireworks. A goal gets 3.6 s, a win 8 s. Fireworks only on big occasions, or at Lantern Bowl and Skyline Deck. "Less motion" removes flashes, fireworks and streamers.

### Confetti (`assets/celebrations/party.blood`)

The owner wants it to blast over the whole pitch, so spread comes before everything else. If it ever has to be cheaper, take fewer pieces, not less spread.

- **A goal:** about 510 pieces. Eight cannons along the touchline from goal to goal, then seven more from the spaces between them 0.4 s later, while 150 pieces fall from above across the full width. Squares, discs and curls in the scorer's two colors, gold and white.
- A third of the pieces fly and land behind the players, the rest in front, larger the nearer they are.
- They lie on the grass until the count before the next kick-off, then shrink away. When play starts there is none left.
- **Result and trophy screens:** a new blast every 1.7 s and 1.5 s. A blast soon after another has about half the pieces, and most paper leaves the grass at once, or it would be buried. No new blasts after 7 s (result) and 12 s (trophy).
- **"Less motion":** no cannons, only 70 pieces falling slowly.
- **How it works:** only the blasts are stored (`Confetti`, `Blast`). Where a piece is follows from its number and the time since the blast (`Blast.scrap`). Eight pieces of one color share one fill (`PER_FILL`): one fill each is slow, and one huge shape for each color is far slower.

### Stadiums (`src/art/stage.blood`)

| Id | Name | Place |
|---|---|---|
| 0 | MAPLE PARK | Park by day |
| 1 | LANTERN BOWL | Big stadium at night |
| 2 | CORAL COVE | Beach |
| 3 | PINE PEAKS | Snow: mountains, pines, log shelters, cable cars, falling snow |
| 4 | SKYLINE DECK | City roof at sunset: towers, water tanks, string lights, airship |

Layers of each: 0 sky, 1 back with the empty stands, 2 pitch. The fans go between 1 and 2.

### Fans (`src/art/fans.blood`)

Everyone on the left half supports the left player, everyone on the right half the right one. The middle block is mixed, with general slogans.

- **Personal:** they wear their player's colors and something of the look (wigs, crowns, hats, glasses, beards). They hold letter cards that spell the name, a banner, flyers with the player's face, cardboard signs ("WIND HIM UP!"), faces on sticks and flags, and some have the name on the shirt.
- **Moods** (`crowd_feel`): calm; gasp, for the first 0.25 s after a goal and for 1.4 s with the groan off the bar; then cheer on the scorer's side and sad on the other, until the next count. After full time the winner's side cheers. After a draw everyone is calm.
- **With "less motion"** nobody hops; only the faces and arms change.
- They must not cover the ball, the players or the score.

### Balls (`src/art/props.blood`)

0 white/coral (also on trophy and power-up icon) · 1 white/blue · 2 white/green · 3 white/purple · 4 white/pink · 5 yellow/navy · 6 orange/white · 7 sky/yellow. `next_ball` picks a new one every match, never the same twice running.

### Style

Thick dark outline `INK` 2B1A3F, flat bright colors with one lighter and one darker tone. Main interface colors: gold FFD23E, navy 2A2B6E, coral FF5A4A. All text is drawn with our own alphabet, so there are no font files.

---

## 8. Screens and controls

Title → Setup → Play → Result. Around it: How to Play, Pause, and for the cup Choose Player → the Draw → Play → Result → Trophy. A wipe of colored bands (0.30 s) joins them. A demo match runs behind the title.

- **Title:** 1 player, 2 players, win the cup (or resume cup), how to play, sound, motion.
- **Setup:** both players with their three strengths and the gift strip of their own power, level, stadium, power-ups on/off, controls (on a phone), kick off.
- **Pause:** keep playing, start again, main menu, sound, motion, controls.
- **Result:** rematch, change players, main menu. In the cup: next round and main menu after a win; try again, see the draw and main menu after a defeat. Winning the final leads to the trophy screen. Buttons ignore presses for the first 1.5 s, so that a last kick does not choose something.

| | Move | Jump | Kick |
|---|---|---|---|
| Player 1 | A / D | W | Space |
| Player 2 | Left / Right | Up | Enter |
| Alone | Left / Right | Up | Space |

Alone, A / D / W and Enter work as well, but no picture shows them: the panel at kick-off (`key_row` in `src/game.blood`) shows one player the arrows and Space only. How to Play shows both panels, and under them four tips on a computer and five on a phone. No tip repeats the keys: the owner had such a line removed because it confuses new players.

P, Esc or the button at the top right pauses. M mutes. Menus: arrows or W / S, Enter, or the mouse. Where buttons stand side by side (sound and motion, the cup screens), left / right or A / D move between them too.

Phone, held on its side: **Buttons** (left, up and right at the bottom left; a tap anywhere else kicks) or **Swipe** (swipe left or right and hold, swipe up to jump, tap to kick). Two thumbs work at the same time. The areas that react are bigger than the buttons look. Phones get one player and the cup, because two players need a keyboard.

Smaller touches that are easy to break:

- **White glow:** the ring of a hovered button is held back (`hold_back`, `let_out`) and drawn after all buttons, so no neighbour covers it.
- **Loading:** a bouncing ball in plain CSS, shown until the first real frame. The canvas stays invisible until then. That is what removed the black square.
- **Less motion:** no shake, flashes, fireworks or streamers and little confetti. It follows the system setting until the player chooses.
- **Leaving the tab** pauses the match.
- **The mouse pointer** hides after 2 s without moving in a match.
- **Phone held upright:** a note asks the player to turn it.
- **If the game cannot start,** a readable note appears, not an empty page.
- **Saved:** sound, motion, power-ups and phone style. Not the cup.
- **Camera:** gentle zoom, closer on the scorer after a goal and on the winner at the end.

---

## 9. Tools

### Setting up

Node 22 or newer, LLVM (for the WebAssembly linker), Chrome for the checks, and **Blood 0.0.25 exactly**. On Windows the installer from Blood's GitHub releases puts Blood under `%LOCALAPPDATA%\Programs\Blood`. `tools/build.mjs` finds it there, and LLVM in its usual place. In a shell of your own, put both `bin` folders on the PATH first:

```
export PATH="$LOCALAPPDATA/Programs/Blood/bin:/c/Program Files/LLVM/bin:$PATH"
```

Read Blood's own guide before writing any: `blood guide`, and the skill in `share/blood/skill/SKILL.md` of the installation, with `std.sig` listing the standard library.

### Commands

| Command | What it does | Takes about |
|---|---|---|
| `node tools/build.mjs` | Builds `dist/thfc.wasm` and `dist/index.html`. **The `node` tools below work on this build, so build first** | 7 s |
| `sh tools/b.sh` | Quick type check and debug build. It overwrites `dist/thfc.wasm` and leaves the page old, so run `tools/build.mjs` again before you measure anything | seconds |
| `blood check .` / `blood lint .` | Types / advice. Accepted advice: only `large_copy_struct` and `manual_for_else` | seconds |
| `blood test . --engine vm` | All tests | 1 to 2 min |
| `node tools/guide.mjs` | Does this guide name every file? | at once |
| `node tools/check.mjs [outDir]` | Plays in a real Chrome: one player at 1080p with speed, two players, a cup match, a phone in all five stadiums. Pictures in `dist/check`. **Run it alone**, or the speed is wrong | minutes |
| `node tools/sounds.mjs dist/thfc.wasm [outDir]` | Measures every sound and track, saves them as WAV | a minute |
| `node tools/listen.mjs [out.json]` | Records what three real matches send to the speakers: the clip on goals, fading, pause, mute, the end of a match, the crowd calm and near a goal, the groan off the bar, distortion. It reaches into the game's memory to put the ball where it wants it (`PUT`): a new field in `Match` before the ball can break that | 40 s |
| `node tools/fair.mjs dist/thfc.wasm [n] [level 0–2] [off/shared/own/worth]` | Win rate of every character. `worth` also says what a star is worth to each | 1 to 3 min a level |
| `node tools/rehearse.mjs dist/thfc.wasm [n] [powers]` | Whole matches without pictures: scores, stuck balls | seconds |
| `node tools/gallery.mjs dist/thfc.wasm <outDir> <sheet[:t]> …` | Picture sheets, at moment t | seconds |
| `node tools/look.mjs <outDir>` | Pictures of the real screens | a minute |

`tools/chrome.mjs` starts and steers Chrome without any npm package. Set `CHROME` if Chrome is somewhere unusual.

Speed target: at least 57 frames a second at 1080p, and 95 of 100 frames under 22 ms. Last runs: 89 and 100 frames a second, 14 ms.

### Picture sheets

0 heads · 1 and 9 poses · 2, 3, 4, 7, 8 stadiums 0–4 · 5 power-ups · 6 draw and trophy · 10, 11 celebrations · 12–16 party in each stadium · 17–26 losing animations · 30–34 confetti in each stadium, 35 from close up · 40 icons of own powers · 41 star bubble · 42–47 own powers in action · 48 the same with less motion · 49 winning a star · 50 poses of the five newest characters · 60 every line after a defeat · 61–65 how each kind of line arrives, 0.1 s apart · 70 the fans of character t (0–12) · 71 the whole crowd, t = stadium + 10 × mood + 100 × which pair · 100–125 one own power each, eight moments: 100 + 2 × (its place in the list of own powers) + 1 if the right player has it, and 30 more for less motion · 160 and 161 every signature shot by the left and the right player, 162 and 163 the same with less motion · 164–167 the yank, the bass drop, the magnet's shove and the comet's hit

---

## 10. Blood lessons

Things that cost time. They are true for 0.0.25.

- `match` has no ranges such as `3..5`. Use a guard, or list the values. It must cover everything.
- `for i in 0..n` gives a `u64`. Convert with `.to_f32()`, `.to_u32()`.
- Numbers in tuples in `match` arms need their type in every arm: `290.0f32`.
- In `let x = if … { .Name } else …` write the full `Enum.Name`.
- `Game` is copied as a whole, so no strings and no large lists in it. A struct with `str` cannot be `Copy`.
- **All names share one space** (`namespace thfc`), over all files. `mouth`, `drop`, `burst`, `puffs`, `tears` and `SR` are taken, among others. Search before you name something.
- New `.blood` files in `src` and `assets` are picked up without being listed. Tests must end in `_tests.blood`.
- "VM trap 7" or "stopped without a verdict" means a test ran too many steps. Split it. Long sounds are too much for the test machine, so `tools/sounds.mjs` checks those.
- On Windows, a file name cannot contain ":" (picture sheet `10:1.5` is saved as `sheet-10-1.5.png`).
- Drawing one huge path with hundreds of shapes is slow in Chrome. Fill about eight at a time.
- Windows has no `ffmpeg` by default. The mp3 was made with the encoder built into Windows.

---

## 11. How to add things

After each: tests, pictures or measurements, this guide, `README.md` if players notice it.

**A character**
1. `src/art/roster.blood`: raise `CAST`, add a `Star` (two kits, strengths that add up to about 3.0, an own power).
2. `src/art/head.blood`: `head_back`, `head_front`, and special cases in `draw_head` (skull, nose, brows).
3. `src/art/body.blood`: a shirt pattern, and `head_reach` if something is tall.
4. An own power, see below.
5. `src/art/fans.blood`: the fans. A short name of about five letters (`short_name`), the words of a sign (`sign_words`), what they wear (`dress_back`, `dress_face`, `dress_top`). `short_name` and `sign_words` end in a `_` arm that is King Rumble: give that a number first. Then sheet 70.
6. `tools/fair.mjs`: the name, the 13 in its loop, and `parts`, which shares the characters out. Other places that count to thirteen: the list of powers in `src/art/specials_gallery.blood`, `src/art/gallery.blood`, `src/cup.blood`, and the word "thirteen" in `README.md` and `web/index.html`.
7. Run `tools/fair.mjs` on all three levels. Every character must stay between 42 and 58%.

**An own power**
1. `src/sim/power.blood`: the `Power` list, at the end.
2. `src/sim/special.blood`: how long, what it does, how it ends. A kick-off ends it.
3. `src/art/powers.blood`: `power_colour`, `power_name`. `src/art/specials.blood`: icon, what goes under and over the player, effects on the ball.
4. `assets/sounds/specials.blood`: a sound for the start and for its work.
5. `src/ai.blood`: `Brain.play_own`, so the computer uses it well. A signature shot: `Player.signature` and `Player.might` in `src/sim/special.blood`, its look in `src/art/trails.blood`.
6. Keep to the limits and the targets in section 6. Measure with `worth`.
7. Tests in `src/sim/special_tests.blood`, a scene in `src/art/specials_gallery.blood`.

**A sound**
1. `assets/sounds/effects.blood`: the `Sound` list (at the end), `sound_from`, `sound_ms`, `SOUND_COUNT`, `render_sound`. For a power's own sound also `own_sound_from` and its neighbours in `assets/sounds/specials.blood`.
2. Play it from `Game.hear` in `src/game.blood`. At most 24 sounds can start in one frame (`CUES`); any more are dropped.
3. `assets/sounds/sound_tests.blood` checks the order; `tools/check.mjs` and `tools/listen.mjs` wait for a fixed number of sounds (58): change it there. `CROWD_ID`, `CHEER_ID`, `MISSED_ID` and `CLIP_ID` in `web/main.js`, and the list of recordings in `tools/build.mjs`, must match the ids in `effects.blood`. A short recording is a WAV, cut where the sound starts, and needs nothing in `web/main.js`.
4. `node tools/sounds.mjs dist/thfc.wasm out` for peak and loudness. Ask the owner to listen.

**A piece of music:** `assets/sounds/music.blood` (`TRACKS`, its energy, its notes), then `src/playlist.blood`. It must loop without a gap; `tools/sounds.mjs` measures the seam.

**A celebration:** `assets/celebrations/dances.blood`: `DANCES`, `joy_pose`, `joy_move`. A losing one: `assets/celebrations/sulks.blood`: `SULKS`, `gloom_pose`, `sulk_move`, and a calm version. Look at sheets at several moments and with several characters: tall hats and big hair cut through things. Feet must not slide or sink.

**A stadium:** `src/art/stage.blood`: `STAGES`, `stage_name`, `draw_layer`, the pitch, `draw_sky_life`, `draw_air_life`; `src/art/crowd.blood`: `terrace` colors; `src/art/fans.blood`: headwear; the clods of ground in `src/art/specials.blood` (`clod_of`); a sheet in `src/art/gallery.blood`; the stadium loop in `tools/check.mjs`. Scenery has to reach 880 units past both sides.

**A drawing code:** write it in `src/art/pen.blood`, read it in `replay` in `web/host.js` (it must step over exactly as many numbers as were written), and add it to section 3.

**A kept part:** a `KEEP_*` number in `src/art/pen.blood` that is still free, and a new id for every different look.

**An export:** `@export("thfc_…")` in `src/exports.blood`, then call it through `g.guard` in `web/main.js`.

**A saved choice:** a `PREF_*` bit in `src/game.blood`, `Game.state` and `Game.new`, and the bit in `PREFS` in `web/main.js`. Without the last one it is silently not saved.

**A screen:** `Screen` in `src/game.blood`, its frame and buttons there, what Back does, its volumes in `Game.levels`, a picture in `tools/look.mjs`.

**A ball design:** `src/art/props.blood`: `BALLS`, `ball_colours`. Check it against every pitch and in the snow.

---

## 12. Before you say "done"

1. `blood check .`, `blood lint .`, all tests.
2. `node tools/build.mjs`, then `node tools/guide.mjs`.
3. Look at pictures of what you changed, moving things at several moments, on a computer screen and on a phone screen.
4. Changed a rule? `tools/fair.mjs` on three levels, and check that matches without power-ups play as before (`tools/rehearse.mjs` before and after).
5. Changed a sound? `tools/sounds.mjs` and `tools/listen.mjs`.
6. `node tools/check.mjs`, alone, everything ok.
7. This guide and its change log.
8. Before a commit: build. `dist/index.html` is committed, and the host serves it as it is.
9. Tell the owner what you could not test.

**Known gaps**

- No agent has ever *heard* the game. Sounds are only measured. The owner's ears decide.
- Touch is tested with simulated fingers, never on a real phone.
- The computer screens and phones tested are simulated in Chrome. Safari and Firefox have not been tried.

---

## 13. Change log

Newest first. "Local" means not on GitHub yet. The first entry is local. The next three went up in `ab6b025`, those below them in `368a47e` or earlier.

- **2026-12-29, local:** signature shots for the other twelve players: Express shot, Thread yank, Smoke trail, Double image, Fizz shot, Sky volley, Reverse polarity, Thunder shot, Flambé shot, Comet shot, Bass drop, Horn header. New file `src/art/trails.blood`. Fixed: Brine could be struck down by their own headed cannonball when the rival had touched the ball last. Everybody now meets the targets; the clearest gains after a star are Nana Boo's (39 / 42 / 37 to 47 / 48 / 46%), Helga's (40 / 42 / 38 to 51 / 51 / 46%) and Brine's. Matches without power-ups are exactly as before. 15 new tests, 207 in all.
- **2026-12-29:** King Rumble can no longer walk through their own gate. It stopped them only once a ball was behind it; now it stops both players for as long as it is down. The balance did not move, as the computer player always shot from outside.
- **2026-12-29:** King Rumble's Castle Gate got a royal slam (the landing throws the rival away from their goal) and a royal shot (harder kicks with a golden trail while it is down). Won matches went from 50.4 / 54.0 / 49.4% to 49.6 / 55.1 / 52.9%, scored first after a star from 48 / 51 / 46% to 51 / 59 / 57%. A scene of it in sheets 124 and 125.
- **2026-12-29:** King Rumble's Castle Gate locks the rival out and no longer scores by itself: a ball behind it moves by its own force, nobody can touch it, and the gate lifts on time. The computer defender then goes over the ball instead of pushing it in. `Ball.drawn_in` and `Ball.helped_in` are gone.
- **2026-12-29:** an icon for the browser's tab: Rusty's head (`web/icon.svg`, `web/icon.png`), inside the page like everything else.
- **2026-12-29:** five faults in the own powers, found by a review with random play: a drifting rival could hop off a flyer's head and leave the picture; a Blink into the air allowed a jump from there; a strike that waited could be cut short at once; with the same star on both sides the left player always won; a waiting Dance Loop already made DJ Loop faster. A locked-in ball now always scores within a second.
- **2026-12-29:** fans who support one player: colors, wigs, names, signs, and four moods (`src/art/fans.blood`). They are drawn a part at a time, so kick-off no longer stutters, and need half the memory of the old crowd.
- **2026-12-29:** the kicks, the ball on head or body and the ball on grass come from the owner's recording. The ball on a body had no sound before.
- **2026-12-29:** the Dance Loop leads the rival out of the goal and makes DJ Loop quicker and stronger. King Rumble is slower and jumps lower, but kicks harder, and his gate stays 3 s. The picture now says more: a haze shows how far the Hot Ball burns, arrows how far Full Steam reaches, two balls the cannon shots left, "BALL LOCKED IN!" the lockdown, and every owner of a power stands on a ring.
- **2026-12-28:** King Rumble's lockdown: a ball behind the gate goes in and counts. The Big Head Cup became the HeadHead Cup, and four bosses take turns in its final. All names on the scoreboard have one size. All own powers made stronger, with limits on holding a rival and a tool that measures what a star is worth.
- **2026-12-28:** the tip "Playing alone?" is gone from How to Play. The names of the powers and the words over a struck rival have brighter colors (`bright_colour`).
- **2026-12-28:** King Rumble, the thirteenth character, with the Castle Gate. Every own power now strikes the rival; Replay became Dance Loop.
- **2026-12-28:** the line after a defeat fits the match (`src/verdict.blood`). A real crowd cheers the winner in place of the "yaaay". One player sees arrows and Space at kick-off, two players see both sets of keys.
- **2026-12-28:** the owner's recordings of a stadium and of a groaning crowd replace the last computer-made crowd noise. The crowd rises with danger near a goal, in the last seconds and in golden goal (`src/stands.blood`); a shot on the bar gets one "oooo", unless it goes in.
- **2026-12-28:** after a review: closed eyes show a line of lashes, a tall hat no longer covers the words on the trophy screen, the white outline on the setup screen stays clear of the next label, and the setup screen keeps the stadium picked there after a cup (`Game.home`).
- **2026-12-28:** left and right (A / D) move between the sound and motion buttons, in the main menu and in the pause. Up and down still do too.
- **2026-12-28:** this guide, `CLAUDE.md` and `tools/guide.mjs`.
- **2026-12-28:** the white outline of a hovered button no longer pulses.
- **2026-12-28:** confetti over the whole pitch.
- **2026-12:** the owner's clip plays on goals, louder than everything else. The match ends with whistle, music and a "yaaay" in place of the hissing cheer. A limit after the compressor stops crackling when loud sounds meet. `tools/listen.mjs`.
- **2026-12:** four losing animations. Backflip celebration made and removed again at the owner's wish.
- **2026-12:** star bubble and an own power for each of the twelve characters, player cards show it, How to Play explains it, `tools/fair.mjs`.
- **2026-12:** loading animation in place of the black square. No key note under the main menu, no "P" under pause.
- **2026-12:** eight ball designs, bigger phone buttons, complete white glow.
- **2026-12:** phone controls (Buttons and Swipe), five more pieces of music and the playlist, `assets` folder, stands and crowds, Pine Peaks and Skyline Deck, Chef Bisque, Cosmo, DJ Loop and Helga, shrink, high jump and goal shield, more celebrations and the stadium party.
- **`e3bccb1`:** four power-ups, the cup, pause button, full-width picture.
- **`6c1e88a`:** first version: one and two players, eight characters, three stadiums; stuck ball in the goal fixed; name HeadHeadFootball.
