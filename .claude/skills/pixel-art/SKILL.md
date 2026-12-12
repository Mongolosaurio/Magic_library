---
name: pixel-art
description: Pixel art craft for this project's drawings - palettes, hue shifting, dithering, outlines, animation frames. Use when drawing, restyling or reviewing book spines, magic effects, furniture, room art or any other pixel art in src/lib/theme.
---

# Pixel art

Craft advice for the art of this library, which is drawn in code.

## What comes first

1. What the owner asks for and likes.
2. The look the project already has. Existing books must keep theirs: `tests/spineBaseline.test.ts` checks it, and its snapshots are not updated to make a test pass.
3. The advice in this skill. It is general and partly written for games, so leave it aside when it does not suit the drawing. Do not restyle existing art just to follow it.

## How to work

1. Read the drawing to change and one similar to it, to match its pixel size, colors and light.
2. Read the parts of [references/craft.md](references/craft.md) that fit the task (search for the `###` headings).
3. Draw the shape first, then the colors, then the movement. Make animated effects with `makeFilm` in `src/lib/theme/film.ts`.
4. Look at the result in the trial app (port 5173), at normal size and enlarged. For an effect, look at several of its pictures and at how the last one joins the first. Show the owner, or say plainly that it has not been looked at.

## Short checklist

- The shape is clear at normal size.
- All pixels have the same size, and edges are hard: no blur.
- Few colors, easy to tell apart. Shadows lean cooler and highlights warmer.
- Light comes from the same side as in the art around it.
- Dithering only on large areas, in one style.
- Each picture of an animation earns its place, and the loop has no visible jump.
- Moving things go in whole pixels. Turned shapes are redrawn, not rotated.
- The book's title stays readable under an effect.

## Source

Adapted from `skills/pixel-art` in https://github.com/omer-metin/skills-for-antigravity (commit e8dcf4e, Apache License 2.0, see `LICENSE`). Changed: new instructions, game-only sections removed, notes reformatted. It is a checked copy: do not update it automatically.
