import { describe, expect, it } from 'vitest';
import { shade } from '../src/lib/paint/color';
import { themeIds } from '../src/lib/theme/definitions';
import { furniture } from '../src/lib/theme/furniture';
import { drawGround, GROUND_HEIGHT, rugPlace } from '../src/lib/theme/room/ground';
import { DEPTH, scaleAt, toFloor } from '../src/lib/theme/room/projection';
import { RUG_FRINGE, rugColor } from '../src/lib/theme/room/rug';

const WIDTHS = [190, 400, 640, 960];

describe('perspective', () => {
  it('goes from the front edge to the back, narrower and further', () => {
    expect(toFloor(0, GROUND_HEIGHT - 1, 400, GROUND_HEIGHT).z).toBeLessThan(2);
    expect(toFloor(0, 0, 400, GROUND_HEIGHT).z).toBeGreaterThan(DEPTH - 2);
    expect(scaleAt(0, GROUND_HEIGHT)).toBeLessThan(scaleAt(GROUND_HEIGHT, GROUND_HEIGHT));
  });
});

describe.each(themeIds)('%s ground', (id) => {
  const { floor, rug } = furniture[id];

  it('covers the whole strip with floor', () => {
    const grid = drawGround(300, { floor, rug });
    expect(grid.cells.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
  });

  it('draws nothing where there is neither floor nor rug', () => {
    expect(drawGround(100, {}).cells.every((color) => color === '')).toBe(true);
  });

  it.each(WIDTHS)('keeps the rug borders complete at width %i', (width) => {
    const { width: across, depth } = rugPlace(width);
    const color = rugColor(rug.motif, rug.colors, across, depth);
    const [, border] = rug.colors;
    // All four outer edges, point by point.
    for (let a = RUG_FRINGE; a < across - RUG_FRINGE; a++) {
      expect(color(a, 1)).toBe(border);
      expect(color(a, depth - 1)).toBe(border);
    }
    for (let b = 0; b < depth; b++) {
      expect(color(RUG_FRINGE + 1, b)).toBe(border);
      expect(color(across - RUG_FRINGE - 1, b)).toBe(border);
    }
    // And on screen the rug narrows towards the back, staying in one piece per row.
    const grid = drawGround(width, { rug });
    const spans = Array.from({ length: GROUND_HEIGHT }, (_, y) => {
      const row = grid.cells.slice(y * width, (y + 1) * width);
      const solid = row.flatMap((cell, x) => (cell ? [x] : []));
      return solid.length ? solid.at(-1)! - solid[0] : 0;
    }).filter((span) => span > 0);
    expect(spans.length).toBeGreaterThan(30);
    expect(spans[0]).toBeLessThan(spans.at(-1)!);
  });
});

describe('shading', () => {
  it('lightens and darkens', () => {
    expect(shade('#808080', -1)).toBe('#000000');
    expect(shade('#808080', 1)).toBe('#ffffff');
  });
});
