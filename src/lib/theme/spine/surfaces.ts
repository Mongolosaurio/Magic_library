// What bound books can be covered with, besides leather.
import { mix } from '../../paint/color';
import { noise, OUTLINE, roundness, tint, type Canvas } from './canvas';

/** Boards with long grain and knots, in the color of the book. */
export function wood(c: Canvas, color: string) {
  const { width: w, height: h } = c;
  const warm = mix(color, '#8a5a2c', 0.3);
  const knots = [0.3, 0.72].map((at, i) => ({
    x: Math.round(w * (0.28 + noise(i, w, 51) * 0.44)), y: Math.round(h * at + noise(i, h, 52) * 8),
  }));
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      // The grain goes down the board and bends around the knots.
      let bend = Math.sin(y / 17 + x / 9) * 1.6;
      let ring = 9;
      for (const knot of knots) {
        const [dx, dy] = [x - knot.x, (y - knot.y) / 2.4];
        const d = Math.hypot(dx, dy);
        ring = Math.min(ring, d);
        bend += Math.sign(dx || 1) * 5 * Math.exp(-((d / 5) ** 2));
      }
      const line = Math.floor(x - bend + 40);
      const grain = noise(line, 0, 53);
      let light = roundness(x - 1, w - 2, 0.7) + (grain < 0.28 ? -0.3 : grain > 0.82 ? 0.16 : 0);
      // Short dark pores along the grain.
      if (noise(line, y >> 3, 54) < 0.07) light -= 0.22;
      if (ring < 1.3) light = -0.6;
      else if (ring < 2.4) light = 0.08;
      else if (ring < 3.3) light = -0.38;
      c.set(x, y, tint(warm, light));
    }
  }
}

/** Uneven scales like pebbles, with a ridge of big plates down the middle. */
export function dragonHide(c: Canvas, color: string) {
  const { width: w, height: h } = c;
  const mid = (w - 1) / 2;
  const cell = 5;
  const dark = mix(color, OUTLINE, 0.55);
  /** The middle of the scale in a square of the hide: never quite in its center. */
  const seed = (col: number, row: number) => [
    (col + (row % 2 ? 0.5 : 0) + 0.2 + noise(col, row, 61) * 0.6) * cell, (row + 0.25 + noise(col, row, 62) * 0.5) * cell,
  ];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const round = roundness(x - 1, w - 2, 0.8);
      const side = Math.abs(x - mid);
      const plate = y % 9;
      const half = 4 - Math.abs(plate - 5) * 0.75;
      if (side <= half) {
        c.set(x, y, tint(color, side > half - 0.8 ? -0.55 : x < mid ? 0.42 : plate > 5 ? -0.12 : 0.14));
        continue;
      }
      let [first, second, dx, dy, shade] = [99, 99, 0, 0, 0];
      const [col, row] = [Math.floor(x / cell), Math.floor(y / cell)];
      for (let r = row - 1; r <= row + 1; r++) {
        for (let k = col - 2; k <= col + 1; k++) {
          const [sx, sy] = seed(k, r);
          const d = Math.hypot(x - sx, y - sy);
          if (d < first) [second, first, dx, dy, shade] = [first, d, x - sx, y - sy, noise(k, r, 63)];
          else if (d < second) second = d;
        }
      }
      if (second - first < 0.9) c.set(x, y, tint(dark, round * 0.5));
      else c.set(x, y, tint(color, round + (shade - 0.5) * 0.2 + (dx + dy < -1 ? 0.22 : dx + dy > 1.4 ? -0.2 : 0)));
    }
  }
}
