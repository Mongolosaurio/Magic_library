import { describe, expect, it } from 'vitest';
import { EFFECTS } from '../src/lib/data/types';
import { drawEffect, DRAWN_EFFECTS, EFFECT_COLORS, effectPictures, RISE, SIDE } from '../src/lib/theme/effectArt';

const size = { width: 36, height: 120, area: { top: 12, bottom: 14, left: 4, right: 4 } };
/** Pictures drawn over the book, which must leave the title free. */
const IN_FRONT = ['frontA', 'frontB', 'frost', 'wisp'];

it('every effect but glow and sparkles is drawn', () => {
  expect([...DRAWN_EFFECTS].sort()).toEqual(EFFECTS.filter((e) => e !== 'glow' && e !== 'sparkles').sort());
});

describe.each(DRAWN_EFFECTS)('%s', (effect) => {
  const grids = Object.entries(drawEffect(effect, size, EFFECT_COLORS[effect] ?? '#f4c95d'));

  it('draws something, in real colors', () => {
    for (const [name, grid] of grids) {
      expect(grid.cells, name).toHaveLength(grid.width * grid.height);
      expect(grid.cells.some(Boolean), name).toBe(true);
      expect(grid.cells.every((cell) => cell === '' || /^#[0-9a-f]{6}$/i.test(cell)), name).toBe(true);
    }
  });

  it('leaves the title free', () => {
    for (const [name, grid] of grids.filter(([key]) => IN_FRONT.includes(key))) {
      const over = grid.cells.filter((cell, i) => {
        const x = (i % grid.width) - SIDE;
        const y = Math.floor(i / grid.width) - RISE;
        const { area, width, height } = size;
        return cell && x >= area.left && x < width - area.right && y >= area.top && y < height - area.bottom;
      });
      expect(over, name).toEqual([]);
    }
  });

  it('is made once for each color and size', () => {
    const first = effectPictures(effect, size, '#112233');
    expect(effectPictures(effect, size, '#112233')).toBe(first);
    expect(effectPictures(effect, size, '#112234')).not.toBe(first);
  });
});
