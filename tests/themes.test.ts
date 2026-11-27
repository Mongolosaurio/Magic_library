import { describe, expect, it } from 'vitest';
import { toArt } from '../src/lib/paint/art';
import { themeIds, themes } from '../src/lib/theme/definitions';
import { contrast } from '../src/lib/theme/spines';
import { texture } from '../src/lib/theme/textures';

describe('themes', () => {
  it.each(themeIds)('%s: text is readable', (id) => {
    const c = themes[id].colors;
    const pairs = [
      ['text', c.text, c.bg], ['text on panels', c.text, c.panel],
      ['quiet text', c.muted, c.panel], ['quiet text on the wall', c.muted, c.bg],
      ['titles', c.accent, c.panel], ['row names', c.accent, c.back],
      ['main buttons', c['accent-text'], c.accent],
    ] as const;
    for (const [what, front, behind] of pairs) {
      expect(contrast(front, behind), what).toBeGreaterThanOrEqual(4.5);
    }
    // Large white names on the bookcase and on display case frames.
    expect(contrast('#ffffff', c['wood-light']), 'case names').toBeGreaterThanOrEqual(3);
  });

  it.each(themeIds)('%s: has a 32 x 32 wall and bookcase pattern', (id) => {
    const { wallpaper, texture: kind, colors } = themes[id];
    for (const grid of [wallpaper, texture(kind, colors)]) {
      expect([grid.width, grid.height, grid.cells.length]).toEqual([32, 32, 1024]);
      expect(toArt(grid).palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
    }
  });
});
