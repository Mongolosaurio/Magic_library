import { describe, expect, it } from 'vitest';
import { blank, toArt, type Grid } from '../src/lib/paint/art';
import { ellipse, outline, polygon, rect } from '../src/lib/paint/shapes';
import { themeIds } from '../src/lib/theme/definitions';
import { bookPile, PILE_LIMIT } from '../src/lib/theme/room/bookPile';
import { ladder, LADDER_WIDTH } from '../src/lib/theme/room/ladder';
import { PIECE_LIMIT } from '../src/lib/theme/room/piece';
import { pieces } from '../src/lib/theme/room/pieces';

const show = (grid: Grid) =>
  Array.from({ length: grid.height }, (_, y) =>
    grid.cells.slice(y * grid.width, (y + 1) * grid.width).map((c) => (c ? 'x' : '.')).join(''),
  );

describe('shapes', () => {
  it('fills rectangles, ignoring what sticks out', () => {
    const grid = blank(4, 3);
    rect(grid, 2, 1, 5, 5, '#000000');
    expect(show(grid)).toEqual(['....', '..xx', '..xx']);
  });

  it('fills polygons and ellipses', () => {
    const triangle = blank(5, 4);
    polygon(triangle, [[0, 0], [5, 4], [0, 4]], '#000000');
    expect(show(triangle)).toEqual(['x....', 'xx...', 'xxx..', 'xxxx.']);
    const round = blank(5, 5);
    ellipse(round, 2.5, 2.5, 2.5, 2.5, '#000000');
    expect(show(round)).toEqual(['.xxx.', 'xxxxx', 'xxxxx', 'xxxxx', '.xxx.']);
  });

  it('outlines what is drawn', () => {
    const grid = blank(3, 3);
    rect(grid, 1, 1, 1, 1, '#ffffff');
    outline(grid, '#000000');
    expect(show(grid)).toEqual(['.x.', 'xxx', '.x.']);
  });
});

/** Rows of the grid that have something drawn. */
const used = (grid: Grid) => show(grid).flatMap((row, y) => (row.includes('x') ? [y] : []));

describe.each(Object.entries(pieces))('%s candles', (_id, { candle }) => {
  // The wall one fits beside the ladder; the other one on its spot of the table.
  it.each([['wall', 46, 69], ['table', 17, 30]] as const)('%s: two moments of the flame', (place, width, height) => {
    const [first, second] = [candle[place](0), candle[place](1)];
    expect(first.width).toBeLessThanOrEqual(width);
    expect(first.height).toBeLessThanOrEqual(height);
    expect([second.width, second.height]).toEqual([first.width, first.height]);
    expect(first.cells).not.toEqual(second.cells);
    // Only the flame moves: the lower half stays still.
    const lower = (grid: Grid) => grid.cells.slice(Math.ceil(grid.height / 2) * grid.width);
    expect(lower(first)).toEqual(lower(second));
    expect(used(first).at(-1), 'nothing empty underneath').toBe(first.height - 1);
    expect(toArt(first).palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
  });
});

it('gives each theme candles of its own', () => {
  for (const place of ['wall', 'table'] as const) {
    const drawings = Object.values(pieces).map((set) => set.candle[place](0).cells.join());
    expect(new Set(drawings).size).toBe(themeIds.length);
  }
});

it('gives every theme its furniture', () => {
  expect(Object.keys(pieces)).toEqual(themeIds);
});

describe.each(Object.entries(pieces))('%s pieces', (_id, set) => {
  it.each([['seat', set.seat], ['table', set.table]] as const)('%s fits and stands on the floor', (_name, make) => {
    const { grid, candle, books } = make();
    expect(grid.width).toBeLessThanOrEqual(PIECE_LIMIT.width);
    expect(grid.height).toBeLessThanOrEqual(PIECE_LIMIT.height);
    expect(used(grid).at(-1), 'feet touch the bottom').toBe(grid.height - 1);
    expect(toArt(grid).palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
    if (candle) expect(grid.cells[candle.y * grid.width + candle.x], 'candle rests on something').not.toBe('');
    if (books) expect(grid.cells[books.y * grid.width + books.x], 'books rest on something').not.toBe('');
  });

  it('leaves room on the table for the books to read, apart from the candle', () => {
    const { grid, candle, books } = set.table();
    const pile = bookPile(PILE_LIMIT, set.books);
    expect(books).toBeDefined();
    expect(books!.x + pile.width / 2).toBeLessThanOrEqual(grid.width);
    const candleEnd = candle!.x + set.candle.table(0).width / 2;
    expect(books!.x - pile.width / 2).toBeGreaterThanOrEqual(candleEnd);
  });

  it('has a lamp that fits, hanging from the top', () => {
    const grid = set.lamp();
    expect(grid.width).toBeLessThanOrEqual(PIECE_LIMIT.width);
    expect(grid.height).toBeLessThanOrEqual(PIECE_LIMIT.height);
    expect(used(grid)[0], 'the chain reaches the top').toBe(0);
    expect(toArt(grid).palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
  });

  it('has a magic object that fits', () => {
    const grid = set.relic();
    expect(grid.width).toBeLessThanOrEqual(PIECE_LIMIT.width);
    expect(grid.height).toBeLessThanOrEqual(PIECE_LIMIT.height);
    expect(toArt(grid).palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
  });

  it.each([40, 151, 700])('ladder of %i rows reaches from the top to the floor', (rows) => {
    const grid = ladder(rows, set.ladder);
    expect([grid.width, grid.height]).toEqual([LADDER_WIDTH, rows]);
    expect(used(grid)).toHaveLength(rows);
  });
});

it('piles up one book for each on the list, up to a few', () => {
  const heights = [1, 2, 3, 4, 50].map((count) => bookPile(count, pieces.tower.books).height);
  expect(heights[0]).toBeLessThan(heights[1]);
  expect(heights[1]).toBeLessThan(heights[2]);
  expect(heights.slice(3)).toEqual([heights[2], heights[2]]);
});
