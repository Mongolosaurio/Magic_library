import { describe, expect, it } from 'vitest';
import { sceneries } from '../src/lib/theme/scenery';
import { cloudBank, moonPlace } from '../src/lib/theme/scenery/heavens';

describe.each(Object.entries(sceneries))('scenery %s', (_, scenery) => {
  it.each([[960, 540], [195, 422]])('fills a window of %i x %i with sky', (width, height) => {
    const pixels = new Uint32Array(width * height);
    scenery.paintBack({ width, height, pixels });
    expect(pixels.every((color) => color >>> 24 === 255)).toBe(true);
  });

  it('keeps its living things inside their pictures, always moving', () => {
    const living = [
      ...(scenery.visitors?.actors ?? []).map((actor) => ({ actor, width: actor.width, height: actor.height })),
      ...(scenery.fixtures ?? []).map(({ actor, place }) => ({ actor, ...place(960, 540) })),
    ];
    for (const { actor, width, height } of living) {
      const paint = actor.make(3, width, height);
      const at = (seconds: number) => {
        const pixels = new Uint32Array(width * height);
        paint(seconds, pixels);
        return pixels;
      };
      const pictures = [0, 1.3, 2.9].map(at);
      expect(pictures.some((picture) => picture.some(Boolean))).toBe(true);
      if (!actor.still) expect(pictures[0]).not.toEqual(pictures[1]);
    }
  });

  it('has complete drawings with valid colors', () => {
    for (const grid of [scenery.edge(), ...scenery.layers.map((layer) => layer.draw(300))]) {
      expect(grid.cells.length).toBe(grid.width * grid.height);
      expect([...new Set(grid.cells)].every((color) => /^(#[0-9a-f]{6})?$/.test(color))).toBe(true);
    }
  });

  it('has no holes where a layer joins the color under it', () => {
    for (const layer of scenery.layers) {
      if (!layer.below) continue;
      const { width, cells } = layer.draw(300);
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
