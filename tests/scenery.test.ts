import { describe, expect, it } from 'vitest';
import { sceneries } from '../src/lib/theme/scenery';
import { cloudBank, moonPlace } from '../src/lib/theme/scenery/heavens';

describe.each(Object.entries(sceneries))('scenery %s', (_, scenery) => {
  it.each([[960, 540], [195, 422]])('fills a window of %i x %i with sky', (width, height) => {
    const pixels = new Uint32Array(width * height);
    scenery.paintSky(width, height, pixels);
    expect(pixels.every((color) => color >>> 24 === 255)).toBe(true);
  });

  it('has complete drawings with valid colors', () => {
    for (const grid of [scenery.edge(), ...scenery.layers.map((layer) => layer.draw())]) {
      expect(grid.cells.length).toBe(grid.width * grid.height);
      expect([...new Set(grid.cells)].every((color) => /^(#[0-9a-f]{6})?$/.test(color))).toBe(true);
    }
  });

  it('has no holes where a layer joins the color under it', () => {
    for (const layer of scenery.layers) {
      if (!layer.below) continue;
      const { width, cells } = layer.draw();
      expect(cells.slice(-width).every(Boolean)).toBe(true);
    }
  });
});

describe('heavens', () => {
  it('repeats the clouds sideways without a seam', () => {
    const { width, height, cells } = cloudBank(['#111111', '#222222', '#333333', '#444444', '#555555'], 90, 9, 1);
    const top = (x: number) => {
      for (let y = 0; y < height; y++) if (cells[y * width + x]) return y;
      return height;
    };
    expect(Math.abs(top(0) - top(width - 1))).toBeLessThan(9);
  });

  it('keeps the moon inside the window, lower on upright screens', () => {
    for (const [width, height] of [[960, 540], [195, 422], [750, 560]]) {
      const { x, y, radius } = moonPlace(width, height);
      expect(x - radius).toBeGreaterThan(0);
      expect(y - radius).toBeGreaterThan(0);
    }
    expect(moonPlace(195, 422).y - moonPlace(195, 422).radius).toBeGreaterThan(80);
  });
});
