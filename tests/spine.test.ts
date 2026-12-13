import { describe, expect, it } from 'vitest';
import { BINDINGS, BOOK_KINDS, KIND_PATTERNS, KIND_SHAPES, SHAPES, SPINE_HEIGHT, SPINE_PATTERNS, SPINE_WIDTH, type SpecialKind } from '../src/lib/data/types';
import { drawSpine, type SpineLook } from '../src/lib/theme/spine/draw';
import { spineLook, spinePicture } from '../src/lib/theme/spine';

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

describe.each(Object.keys(KIND_SHAPES) as SpecialKind[])('%s shapes and patterns', (kind) => {
  const shapes = KIND_SHAPES[kind];
  const patterns = KIND_PATTERNS[kind];
  const extras = { emblem: 'dragon', metal: 'iron', fittings: 'both', volume: 9999 } as const;

  it('leave room for the title and stand on the shelf', () => {
    for (const kindShape of shapes) {
      for (const kindPattern of patterns) {
        for (const [width, height] of sizes) {
          const { grid, area } = drawSpine(look({ kind, kindShape, kindPattern, width, height }));
          const name = `${kindShape} ${kindPattern} ${width}×${height}`;
          expect(grid.cells, name).toHaveLength(width * height);
          expect(grid.cells.every((cell) => cell === '' || /^#[0-9a-f]{6}$/i.test(cell)), name).toBe(true);
          expect(grid.cells.slice(-width).some(Boolean), name).toBe(true);
          expect(height - area.top - area.bottom, name).toBeGreaterThanOrEqual(24);
          expect(width - area.left - area.right, name).toBeGreaterThanOrEqual(12);
        }
        const [width, height] = sizes[0];
        const { area } = drawSpine(look({ kind, kindShape, kindPattern, width, height, ...extras }));
        expect(height - area.top - area.bottom).toBeGreaterThanOrEqual(12);
      }
    }
  });

  it('are all different, at any size', () => {
    for (const [width, height] of sizes) {
      const drawings = shapes.flatMap((kindShape) =>
        patterns.map((kindPattern) => drawSpine(look({ kind, kindShape, kindPattern, width, height })).grid.cells.join()),
      );
      expect(new Set(drawings).size).toBe(shapes.length * patterns.length);
    }
  });

  it('draw the first choice like no choice', () => {
    const normal = drawSpine(look({ kind }));
    expect(drawSpine(look({ kind, kindShape: shapes[0], kindPattern: patterns[0] }))).toEqual(normal);
  });
});

it('ignores a shape or pattern of another form', () => {
  const book = {
    title: '', author: '', spineColor: '#112233', accentColor: '#445566', spineHeight: 100, spineWidth: 30,
    spinePattern: 'plain', kind: 'paper', kindShape: 'crowned', kindPattern: 'waves',
  } as const;
  expect(spineLook(book)).toMatchObject({ kindShape: undefined, kindPattern: 'waves' });
  expect(spineLook({ ...book, kind: 'book' }).kindPattern).toBeUndefined();
});

it('draws each kind differently', () => {
  const drawings = BOOK_KINDS.map((kind) => drawSpine(look({ kind })).grid.cells.join());
  expect(new Set(drawings).size).toBe(BOOK_KINDS.length);
});

it('draws each pattern differently', () => {
  const drawings = SPINE_PATTERNS.map((pattern) => drawSpine(look({ pattern })).grid.cells.join());
  expect(new Set(drawings).size).toBe(SPINE_PATTERNS.length);
});

describe.each(BINDINGS)('a cover of %s', (binding) => {
  it.each(SPINE_PATTERNS)('keeps room for the title with the %s pattern', (pattern) => {
    for (const [width, height] of sizes) {
      const { grid, area } = drawSpine(look({ binding, pattern, width, height, shape: 'raised' }));
      expect(grid.cells.every((cell) => cell === '' || /^#[0-9a-f]{6}$/i.test(cell))).toBe(true);
      expect(height - area.top - area.bottom).toBeGreaterThanOrEqual(24);
    }
  });
});

it('draws each material differently, and leather like no choice', () => {
  for (const pattern of SPINE_PATTERNS) {
    const drawings = BINDINGS.map((binding) => drawSpine(look({ binding, pattern })).grid.cells.join());
    expect(new Set(drawings).size, pattern).toBe(BINDINGS.length);
  }
  expect(drawSpine(look({ binding: 'leather' }))).toEqual(drawSpine(look({})));
});

it('keeps pictures once made', () => {
  const first = spinePicture(look({ volume: 4 }));
  expect(spinePicture(look({ volume: 4 }))).toBe(first);
  expect(spinePicture(look({ volume: 5 }))).not.toBe(first);
});
