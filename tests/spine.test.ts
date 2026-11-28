import { describe, expect, it } from 'vitest';
import { BOOK_KINDS, SHAPES, SPINE_HEIGHT, SPINE_PATTERNS, SPINE_WIDTH } from '../src/lib/data/types';
import { drawSpine, type SpineLook } from '../src/lib/theme/spine/draw';
import { spinePicture } from '../src/lib/theme/spine';

const look = (more: Partial<SpineLook>): SpineLook => ({
  width: 36,
  height: 120,
  kind: 'book',
  pattern: 'plain',
  shape: 'straight',
  color: '#8e2f3c',
  accent: '#f4c95d',
  ...more,
});

const sizes = [
  [SPINE_WIDTH.min, SPINE_HEIGHT.min],
  [SPINE_WIDTH.max, SPINE_HEIGHT.max],
] as const;

describe.each(BOOK_KINDS)('%s spines', (kind) => {
  it.each(SPINE_PATTERNS)('draw with the %s pattern and every shape, leaving room for the title', (pattern) => {
    for (const shape of SHAPES) {
      for (const [width, height] of sizes) {
        const { grid, area } = drawSpine(look({ kind, pattern, shape, width, height }));
        expect([grid.width, grid.height]).toEqual([width, height]);
        expect(grid.cells.every((cell) => cell === '' || /^#[0-9a-f]{6}$/i.test(cell))).toBe(true);
        // It stands on the shelf: something is drawn on the bottom row.
        expect(grid.cells.slice(-width).some(Boolean)).toBe(true);
        const length = height - area.top - area.bottom;
        const thickness = width - area.left - area.right;
        expect(length, `${shape} ${width}×${height}`).toBeGreaterThanOrEqual(24);
        expect(thickness).toBeGreaterThanOrEqual(12);
      }
    }
  });

  it('keep room for the title with every extra on the smallest book', () => {
    const { area } = drawSpine(
      look({ kind, width: SPINE_WIDTH.min, height: SPINE_HEIGHT.min, emblem: 'dragon', metal: 'iron', fittings: 'both', volume: 9999 }),
    );
    expect(SPINE_HEIGHT.min - area.top - area.bottom).toBeGreaterThanOrEqual(12);
  });
});

it('draws each kind differently', () => {
  const drawings = BOOK_KINDS.map((kind) => drawSpine(look({ kind })).grid.cells.join());
  expect(new Set(drawings).size).toBe(BOOK_KINDS.length);
});

it('draws each pattern differently', () => {
  const drawings = SPINE_PATTERNS.map((pattern) => drawSpine(look({ pattern })).grid.cells.join());
  expect(new Set(drawings).size).toBe(SPINE_PATTERNS.length);
});

it('keeps pictures once made', () => {
  const first = spinePicture(look({ volume: 4 }));
  expect(spinePicture(look({ volume: 4 }))).toBe(first);
  expect(spinePicture(look({ volume: 5 }))).not.toBe(first);
});
