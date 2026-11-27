import { describe, expect, it } from 'vitest';
import { themeIds } from '../src/lib/theme/definitions';
import { furniture } from '../src/lib/theme/furniture';

describe('furniture', () => {
  it.each(themeIds)('%s: every drawing is a rectangle using known colors', (id) => {
    const set = furniture[id];
    for (const piece of ['chair', 'table', 'lamp', 'ladder'] as const) {
      const { art, colors } = set[piece];
      expect(new Set(art.map((line) => line.length)).size, `${piece} line lengths`).toBe(1);
      const unknown = [...new Set(art.join(''))].filter((char) => char !== '.' && !colors[char]);
      expect(unknown, `${piece} letters`).toEqual([]);
    }
  });
});
