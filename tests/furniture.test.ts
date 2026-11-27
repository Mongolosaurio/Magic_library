import { describe, expect, it } from 'vitest';
import { themeIds } from '../src/lib/theme/definitions';
import { furniture } from '../src/lib/theme/furniture';

describe('floors and rugs', () => {
  it.each(themeIds)('%s: has real colors for both', (id) => {
    const { floor, rug } = furniture[id];
    for (const color of [...Object.values(floor.colors), ...rug.colors]) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
