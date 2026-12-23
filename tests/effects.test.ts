import { describe, expect, it } from 'vitest';
import { EFFECTS } from '../src/lib/data/types';
import type { Grid } from '../src/lib/paint/art';
import { drawEffect, DRAWN_EFFECTS, EFFECT_COLORS, effectPictures, RISE, SIDE } from '../src/lib/theme/effectArt';
import { framesOf, makeFilm } from '../src/lib/theme/film';
import { INK_BOX, INK_STEPS, inkSpot, type Spot } from '../src/lib/theme/inkArt';

const size = { width: 36, height: 120, area: { top: 12, bottom: 14, left: 4, right: 4 } };
/** Pictures drawn over the book, which must leave the title free. */
const IN_FRONT = ['frost', 'front'];
/** Effects that may cross the title, leaving every other pixel free. */
const SEE_THROUGH: string[] = ['flames', 'lightning', 'shadow', 'wisps'];
const SHEET = { width: size.width + SIDE * 2, height: size.height + RISE };
/** The effects that are films around the book, and how long a turn takes. The ink is told apart: it has a film for each character. */
const FILMS = { flames: 0.9, shadow: 3.6, lightning: 2.6, galaxy: 2.8, circle: 2.4, vines: 6, wisps: 3.2 } as const;

it('every effect but glow and sparkles is drawn', () => {
  expect([...DRAWN_EFFECTS].sort()).toEqual(EFFECTS.filter((e) => e !== 'glow' && e !== 'sparkles').sort());
});

describe.each(DRAWN_EFFECTS)('%s', (effect) => {
  const { pictures, film } = drawEffect(effect, size, EFFECT_COLORS[effect] ?? '#f4c95d');
  const grids = Object.entries(pictures);

  it('draws something, in real colors', () => {
    for (const [name, grid] of grids) {
      expect(grid.cells, name).toHaveLength(grid.width * grid.height);
      expect(grid.cells.some(Boolean), name).toBe(true);
      expect(grid.cells.every((cell) => cell === '' || /^#[0-9a-f]{6}$/i.test(cell)), name).toBe(true);
    }
  });

  it('leaves the title readable', () => {
    for (const [name, grid] of grids.filter(([key]) => IN_FRONT.includes(key)).flatMap(([key, g]) => (film ? framesOf(g, film) : [g]).map((f) => [key, f] as const))) {
      const over = new Set<number>();
      grid.cells.forEach((cell, i) => {
        const x = (i % grid.width) - SIDE;
        const y = Math.floor(i / grid.width) - RISE;
        const { area, width, height } = size;
        if (cell && x >= area.left && x < width - area.right && y >= area.top && y < height - area.bottom) over.add(i);
      });
      if (!SEE_THROUGH.includes(effect)) expect([...over], name).toEqual([]);
      // Some effects may pass over the title, but see-through: never two pixels side by side.
      else expect([...over].filter((i) => over.has(i + 1) || over.has(i + grid.width)), name).toEqual([]);
    }
  });

  it('is made once for each color and size', () => {
    const first = effectPictures(effect, size, '#112233');
    expect(effectPictures(effect, size, '#112233')).toBe(first);
    expect(effectPictures(effect, size, '#112234')).not.toBe(first);
  });
});

describe('ink', () => {
  const { pictures, film } = drawEffect('ink', size, EFFECT_COLORS.ink!);
  const characters = Object.entries(pictures).filter(([name]) => name.startsWith('character'));
  const inked = (frame: Grid) => frame.cells.filter(Boolean).length;

  it.each(characters)('%s is written little by little, from nothing', (_, strip) => {
    const amounts = framesOf(strip, film!).map(inked);
    expect(amounts).toHaveLength(INK_STEPS);
    expect(amounts[0]).toBe(0);
    const total = amounts.at(-1)!;
    for (let i = 1; i < INK_STEPS; i++) {
      expect(amounts[i], `picture ${i}`).toBeGreaterThanOrEqual(amounts[i - 1]);
      // The brush never jumps: no picture adds a big piece at once.
      expect(amounts[i] - amounts[i - 1], `picture ${i}`).toBeLessThan(total / 5);
    }
  });

  it('puts every character on the book or just beside it, away from the others', () => {
    for (const [width, height] of [[24, 90], [48, 140]]) {
      const spots: Spot[] = [];
      for (let i = 0; i < 200; i++) {
        const { x, y } = inkSpot(width, height, spots.slice(-2));
        expect(x).toBeGreaterThanOrEqual(-SIDE);
        expect(x + INK_BOX).toBeLessThanOrEqual(width + SIDE);
        expect(y).toBeGreaterThanOrEqual(-RISE);
        expect(y + INK_BOX).toBeLessThanOrEqual(height);
        spots.push({ x, y });
      }
      expect(new Set(spots.map(({ y }) => y)).size).toBeGreaterThan(20);
    }
  });
});

it('flames take every tone from the chosen color', () => {
  const tones = (color: string) => {
    const { back, front } = drawEffect('flames', size, color).pictures;
    return new Set([...back.cells, ...front.cells].filter(Boolean));
  };
  const blue = tones('#2a6cff');
  expect(blue.size).toBeGreaterThanOrEqual(6);
  for (const tone of blue) {
    const [r, , b] = [1, 3, 5].map((at) => parseInt(tone.slice(at, at + 2), 16));
    expect(b, tone).toBeGreaterThanOrEqual(r);
  }
  // Also from colors with no room for darker or lighter ones.
  for (const color of ['#000000', '#ffffff', '#808080']) expect(tones(color).size, color).toBe(blue.size);
});

it('only these effects are films', () => {
  const films = DRAWN_EFFECTS.filter((effect) => drawEffect(effect, size, '#8a1030').film);
  expect(films.sort()).toEqual([...Object.keys(FILMS), 'ink'].sort());
});

describe.each(Object.keys(FILMS) as (keyof typeof FILMS)[])('the film of %s', (effect) => {
  const { pictures, film } = drawEffect(effect, size, '#8a1030');

  it('has a label that matches its strips', async () => {
    expect(film).toMatchObject({ seconds: FILMS[effect] });
    expect((await effectPictures(effect, size, '#8a1030')).film).toEqual(film);
    expect(Object.keys(pictures).every((name) => name === 'back' || name === 'front')).toBe(true);
    for (const strip of Object.values(pictures)) {
      expect(strip.height).toBe(film!.tall);
      for (const frame of framesOf(strip, film!)) expect(frame).toMatchObject(SHEET);
    }
  });

  it('moves smoothly, also from the last picture to the first', () => {
    // With fewer than about 12 pictures a second the movement looks laggy.
    expect(film!.frames / film!.seconds).toBeGreaterThanOrEqual(12);
    // Lightning is meant to flash: its pictures may differ a lot.
    if (effect === 'lightning') return;
    for (const [name, strip] of Object.entries(pictures)) {
      const frames = framesOf(strip, film!);
      const changes = frames.map((frame, i) => {
        const after = frames[(i + 1) % frames.length].cells;
        return frame.cells.filter((cell, at) => cell !== after[at]).length;
      });
      const usual = Math.max(...changes.slice(0, -1));
      expect(changes.at(-1), name).toBeLessThanOrEqual(usual * 1.1 + 5);
    }
  });

  it('keeps each picture apart from the next with empty rows', () => {
    // On a scaled shelf a sliver of the picture before may show at the top. It must be
    // empty, or a thin line blinks over the book (the pool of the shadow did this).
    const step = film!.tall / film!.frames;
    for (const strip of Object.values(pictures)) {
      const between = strip.cells.filter((_, i) => Math.floor(i / strip.width) % step >= SHEET.height);
      expect(between.length).toBeGreaterThan(0);
      expect(between.every((cell) => cell === '')).toBe(true);
    }
  });
});

it('a film needs the same number of pictures in every layer', () => {
  const picture: Grid = { width: 1, height: 1, cells: ['#000000'] };
  expect(() => makeFilm({ back: [picture], front: [picture, picture] }, 1)).toThrow();
});
