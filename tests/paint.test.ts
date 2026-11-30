import { describe, expect, it } from 'vitest';
import { BOOK_KINDS, EMBLEMS, SHAPES, type BookDetails } from '../src/lib/data/types';
import { spineStarter } from '../src/lib/paint/starters';
import { emblemArt } from '../src/lib/theme/emblems';
import { artUrl, blank, resize, toArt, toGrid, type Grid } from '../src/lib/paint/art';
import {
  change,
  fill,
  line,
  paint,
  rectangle,
  redo,
  startHistory,
  undo,
} from '../src/lib/paint/tools';

const R = '#ff0000';
const B = '#0000ff';
/** Draws a grid as text: "." transparent, "r" red, "b" blue. */
const show = (grid: Grid) =>
  Array.from({ length: grid.height }, (_, y) =>
    grid.cells
      .slice(y * grid.width, (y + 1) * grid.width)
      .map((c) => (c === R ? 'r' : c === B ? 'b' : '.'))
      .join(''),
  );

describe('paint tools', () => {
  it('paints, ignoring points outside', () => {
    const grid = paint(blank(3, 2), [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: -1, y: 1 }], R);
    expect(show(grid)).toEqual(['r..', '...']);
  });

  it('mirrors left and right', () => {
    expect(show(paint(blank(4, 1), [{ x: 0, y: 0 }], R, true))).toEqual(['r..r']);
  });

  it('draws lines without holes, in any direction', () => {
    const grid = paint(blank(4, 4), line({ x: 3, y: 3 }, { x: 0, y: 0 }), R);
    expect(show(grid)).toEqual(['r...', '.r..', '..r.', '...r']);
    expect(line({ x: 0, y: 0 }, { x: 5, y: 2 })).toHaveLength(6);
  });

  it('draws the outline of a rectangle', () => {
    const grid = paint(blank(4, 3), rectangle({ x: 3, y: 2 }, { x: 0, y: 0 }), R);
    expect(show(grid)).toEqual(['rrrr', 'r..r', 'rrrr']);
  });

  it('fills only the touching area of the same color', () => {
    const wall = paint(blank(3, 3), line({ x: 1, y: 0 }, { x: 1, y: 2 }), R);
    expect(show(fill(wall, { x: 0, y: 0 }, B))).toEqual(['br.', 'br.', 'br.']);
    expect(show(fill(wall, { x: 0, y: 0 }, B, true))).toEqual(['brb', 'brb', 'brb']);
    expect(fill(wall, { x: 9, y: 9 }, B)).toBe(wall);
  });

  it('undoes and redoes', () => {
    let history = change(change(startHistory(1), 2), 3);
    history = undo(undo(undo(history)));
    expect(history.present).toBe(1);
    expect(redo(history).present).toBe(2);
    expect(change(history, 9).future).toEqual([]);
  });
});

describe('saved drawings', () => {
  const grid = paint(paint(blank(3, 2), [{ x: 0, y: 0 }], R), [{ x: 2, y: 1 }], B);

  it('round trips through the saved form', () => {
    const art = toArt(grid);
    expect(art).toEqual({ width: 3, height: 2, palette: [R, B], pixels: [1, 0, 0, 0, 0, 2] });
    expect(toGrid(art)).toEqual(grid);
  });

  it('stretches with hard edges', () => {
    expect(show(resize(grid, 6, 2))).toEqual(['rr....', '....bb']);
    expect(show(resize(resize(grid, 6, 4), 3, 2))).toEqual(show(grid));
  });

  it('becomes an image', () => {
    const url = decodeURIComponent(artUrl(toArt(grid)));
    expect(url).toContain(`fill="${R}" d="M0 0h1v1h-1z"`);
    expect(url).toContain('viewBox="0 0 3 2"');
  });
});

describe('starting drawings', () => {
  const book: BookDetails = {
    title: 't', author: '', spineColor: '#884422', accentColor: '#ffcc00',
    spineHeight: 120, spineWidth: 32, spinePattern: 'bands',
  };

  it('every emblem is a 9 by 9 drawing', () => {
    for (const name of EMBLEMS) {
      expect(emblemArt[name].map((row) => row.length), name).toEqual(Array(9).fill(9));
    }
  });

  it('follows every kind, shape and emblem, down to the smallest spine', () => {
    for (const kind of BOOK_KINDS) {
      for (const shape of SHAPES) {
        for (const [width, height] of [[12, 45], [24, 70]]) {
          const grid = spineStarter({ ...book, kind, shape, emblem: 'dragon' }, width, height);
          expect(grid.cells).toHaveLength(width * height);
          expect(toArt(grid).palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
        }
      }
    }
  });

  it('rounded books have transparent corners', () => {
    const empty = (grid: Grid) => grid.cells.filter((cell) => !cell).length;
    expect(empty(spineStarter({ ...book, shape: 'rounded' }, 16, 60))).toBeGreaterThan(empty(spineStarter(book, 16, 60)));
  });
});
