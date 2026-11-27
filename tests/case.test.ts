import { describe, expect, it } from 'vitest';
import { CASE_FRAMES, CASE_GLASSES, CASE_TOPS, SPINE_HEIGHT } from '../src/lib/data/types';
import { CASE_WIDTH, ROW_HEIGHT } from '../src/lib/layout/sizes';
import {
  CASE_BASE, CASE_POST, caseHeight, casePaint, drawCabinet, drawDoor, topSize,
} from '../src/lib/theme/case';
import { themes } from '../src/lib/theme/definitions';

const hex = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;

describe.each(CASE_TOPS)('display case with a %s top', (top) => {
  const height = caseHeight(top);

  it('fits on a row and keeps room for the tallest book', () => {
    expect(height).toBeLessThanOrEqual(ROW_HEIGHT);
    expect(height - topSize(top) - CASE_BASE).toBeGreaterThanOrEqual(SPINE_HEIGHT.max);
  });

  it.each([CASE_WIDTH.min, 141, 300, CASE_WIDTH.max])('is complete at width %i', (width) => {
    const grid = drawCabinet(width, height, top, casePaint({ top }, undefined, themes.tower));
    expect(grid.cells.every((color) => color === '' || hex.test(color))).toBe(true);
    const at = (x: number, y: number) => grid.cells[y * width + x];
    // Everything below the crest is solid, except between the feet.
    for (let y = topSize(top); y < height - 2; y++) {
      for (let x = 0; x < width; x++) expect(at(x, y), `${x},${y}`).not.toBe('');
    }
    // The top reaches the upper edge, at least in the middle.
    expect(at(Math.floor(width / 2), 0)).not.toBe('');
    // Feet at both ends.
    expect(at(2, height - 1)).not.toBe('');
    expect(at(width - 3, height - 1)).not.toBe('');
  });
});

describe('display case materials', () => {
  it('follow the case, then the bookcase', () => {
    const color = (style: object, look?: object) =>
      casePaint(style, look, themes.tower).material(5, 5);
    expect(color({}, { frame: 'gold' })).toBe(color({ frame: 'gold' }));
    expect(color({ frame: 'iron' }, { frame: 'gold' })).toBe(color({ frame: 'iron' }));
    expect(color({ frame: 'wood' }, { frame: 'gold' })).toBe(color({}));
  });

  it('give every frame and glass real colors', () => {
    for (const frame of CASE_FRAMES) {
      for (const glass of CASE_GLASSES) {
        const paint = casePaint({ frame, glass }, undefined, themes.divine);
        expect(paint.material(0, 0)).toMatch(hex);
        expect(paint.glass).toMatch(/^#[0-9a-f]{8}$/i);
      }
    }
  });

  it('draws doors that let the books show through', () => {
    const paint = casePaint({}, undefined, themes.tower);
    const width = 62;
    const door = drawDoor(width, 140, 'left', paint);
    const middle = door.cells[70 * width + CASE_POST + 4];
    expect(middle).toHaveLength(9);
    expect(parseInt(middle.slice(7), 16)).toBeLessThan(128);
  });
});
