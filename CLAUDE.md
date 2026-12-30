# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Browser Arkanoid-style game in plain HTML, CSS and JavaScript with **zero dependencies**, meant to be playable by people. `readme.md` (in Spanish) states the goal. The game is not implemented yet: only the assets exist.

## Running

There is no build, lint or test tooling, and no package manager. Do not add dependencies.

Open the game's HTML file in a browser, or serve the project root:

```
python -m http.server 8000
```

## Assets

`assets/spritesheet.js` is the existing API over `assets/spritesheet-breakout.png`. Use it rather than redefining sprite coordinates.

- It is a classic script (global declarations, no `export`), so load it with a `<script>` tag before the game code.
- The image path `assets/spritesheet-breakout.png` resolves against the HTML page, so the HTML entry point belongs in the project root.
- Call `loadSpritesheet(cb)` before drawing. `drawSprite` and `drawFrame` silently do nothing until the image has loaded.
- `drawSprite(ctx, name, x, y, w, h)` takes `'paddle'`, `'ball'` or `'block_<color>'`. Unknown names are silently ignored.
- Block colors are `gray`, `red`, `yellow`, `cyan`, `magenta`, `hotpink`, `green`.
- Break animations are `EXPLOSION_FRAMES[color]`, drawn with `drawFrame`, with `EXPLOSION_DURATION` = 150. `gray` reuses the red frames.
- The PNG has more sprites (other paddle sizes, power-up pieces) that `SPRITES` does not map yet.
- The sprite sheet is by Petraheim and is marked "Credits Appreciated", so credit the author in the game.

Sounds are in `assets/sounds/`: `ball-bounce.mp3` and `break-sound.mp3`.

`__MACOSX/` and `.DS_Store` are leftovers from unzipping on macOS. Ignore them.
