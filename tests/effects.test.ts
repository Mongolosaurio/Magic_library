import { describe, expect, it } from 'vitest';
import { EFFECTS, KIND_SHAPES, SHAPES, type BookKind, type SpecialKind } from '../src/lib/data/types';
import type { Grid } from '../src/lib/paint/art';
import { drawEffect, DRAWN_EFFECTS, EFFECT_COLORS, effectPictures, RISE, SIDE } from '../src/lib/theme/effectArt';
import { contourOf, outlineOf, restOn, wayAround } from '../src/lib/theme/contour';
import { framesOf, makeFilm } from '../src/lib/theme/film';
import { INK_BOX, INK_STEPS, inkSpot, type Spot } from '../src/lib/theme/inkArt';
import { GLOW_REACH } from '../src/lib/theme/glowArt';
import { drawSpine } from '../src/lib/theme/spine/draw';

const size = { width: 36, height: 120, area: { top: 12, bottom: 14, left: 4, right: 4 } };
/** Pictures drawn over the book, which must leave the title free. */
const IN_FRONT = ['frost', 'front'];
/** Effects that may cross the title, leaving every other pixel free. */
const SEE_THROUGH: string[] = ['flames', 'lightning', 'shadow', 'wisps'];
const SHEET = { width: size.width + SIDE * 2, height: size.height + RISE };
/** The effects that are films around the book, and how long a turn takes. The ink is told apart: it has a film for each character. */
const FILMS = { flames: 0.9, shadow: 3.6, lightning: 2.6, galaxy: 2.8, circle: 2.4, vines: 6, wisps: 3.2, fireflies: 3.2, butterflies: 4, hologram: 3, glitch: 2, current: 2.4 } as const;

it('every effect but sparkles is drawn', () => {
  expect([...DRAWN_EFFECTS].sort()).toEqual(EFFECTS.filter((e) => e !== 'sparkles').sort());
});

describe.each(DRAWN_EFFECTS)('%s', (effect) => {
  const { pictures, film } = drawEffect(effect, size, EFFECT_COLORS[effect] ?? '#f4c95d');
  const grids = Object.entries(pictures);

  it('draws something, in real colors', () => {
    for (const [name, grid] of grids) {
      expect(grid.cells, name).toHaveLength(grid.width * grid.height);
      expect(grid.cells.some(Boolean), name).toBe(true);
      expect(grid.cells.every((cell) => cell === '' || /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(cell)), name).toBe(true);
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
    if (effect === 'lightning' || effect === 'glitch') return;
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

/** Books of the same size with every outline there is. */
const BOOKS = [
  ...SHAPES.map((shape) => ({ name: `book ${shape}`, kind: 'book' as BookKind, shape, kindShape: undefined })),
  ...(Object.keys(KIND_SHAPES) as SpecialKind[]).flatMap((kind) =>
    KIND_SHAPES[kind].map((kindShape) => ({ name: `${kind} ${kindShape}`, kind: kind as BookKind, shape: SHAPES[0], kindShape }))),
].map(({ name, ...look }) => {
  const { grid, area } = drawSpine({ ...look, width: 36, height: 120, pattern: 'plain', color: '#8e2f3c', accent: '#f4c95d' });
  return { name, grid, size: { width: 36, height: 120, area, outline: outlineOf(grid) } };
});

describe.each(BOOKS)('the outline of $name', ({ grid, size: book }) => {
  const contour = contourOf(book);
  /** The points of a picture that are drawn, counted from the book's corner. */
  const points = (picture: Grid, side: number, rise: number) => picture.cells.flatMap((cell, i) =>
    cell ? [{ x: (i % picture.width) - side, y: Math.floor(i / picture.width) - rise, cell }] : []);
  /** How far a point is from the book: 0 on it, 1 if it touches it. */
  const away = (x: number, y: number) =>
    contour.inside(x, y) ? 0 : Math.min(...contour.border.map(([bx, by]) => Math.max(Math.abs(bx - x), Math.abs(by - y))));

  it('is kept exactly', () => {
    grid.cells.forEach((cell, i) => expect(contour.inside(i % 36, Math.floor(i / 36))).toBe(!!cell));
  });

  it('has frost on it, never floating beside it', () => {
    for (const { x, y } of points(drawEffect('frost', book, '#a8e4ff').pictures.frost, SIDE, RISE)) expect(away(x, y)).toBeLessThanOrEqual(2);
  });

  it('has its bookmark resting on it', () => {
    const rest = restOn(book, 22, 5);
    // Its end (5 points long over the book) lies on the book, and it starts in the air.
    for (let x = 22; x < 27; x++) expect(contour.inside(x, rest)).toBe(true);
    expect([22, 23, 24, 25, 26].some((x) => contour.top[x] === rest)).toBe(true);
  });

  it('glows all around without a gap', () => {
    const { line, light } = drawEffect('glow', book, '#f4c95d').pictures;
    const lit = new Set(points(line, GLOW_REACH, GLOW_REACH).map(({ x, y }) => `${x},${y}`));
    for (const [x, y] of contour.border) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!contour.inside(x + dx, y + dy)) expect(lit.has(`${x + dx},${y + dy}`), `${x + dx},${y + dy}`).toBe(true);
      }
    }
    // The soft light is gone before its picture ends, or a box would show around the book.
    for (const { x, y, cell } of points(light, GLOW_REACH, GLOW_REACH)) {
      if (x === -GLOW_REACH || y === -GLOW_REACH) expect(parseInt(cell.slice(7), 16)).toBeLessThan(16);
    }
  });

  it('has the galaxy right behind its edge', () => {
    // Seen over a whole turn, the dust reaches every point that touches the book.
    const { pictures, film } = drawEffect('galaxy', book, '#7a48e0');
    const seen = new Set(framesOf(pictures.back, film!).flatMap((frame) => points(frame, SIDE, RISE)).map(({ x, y }) => `${x},${y}`));
    for (const [x, y] of contour.border) {
      if (x > 0 && y > 0 && !contour.inside(x, y - 1)) expect(seen.has(`${x},${y - 1}`), `${x},${y - 1}`).toBe(true);
    }
  });

  it('has a way around it that stays close and has no jumps', () => {
    const way = wayAround(contour);
    way.forEach(([x, y], i) => {
      expect(away(Math.round(x), Math.round(y))).toBeLessThanOrEqual(4);
      const [nx, ny] = way[(i + 1) % way.length];
      expect(Math.hypot(nx - x, ny - y)).toBeLessThan(5);
    });
  });
});

it('a full rectangle needs no outline, and its places are not moved', () => {
  expect(outlineOf({ width: 2, height: 2, cells: Array(4).fill('#000000') })).toBeUndefined();
  const { hug, head } = contourOf(size);
  for (const x of [-5, 0, 12, 35, 40]) expect(hug(x, 50)).toBe(x);
  expect(head(10)).toBe(0);
});

it('books with different outlines do not share their pictures', () => {
  const [one, other] = [BOOKS[0].size, { ...BOOKS[0].size, outline: BOOKS.at(-1)!.size.outline }];
  expect(effectPictures('frost', one, '#112233')).not.toBe(effectPictures('frost', other, '#112233'));
});
