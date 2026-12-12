import { describe, expect, it } from 'vitest';
import { EFFECTS } from '../src/lib/data/types';
import type { Grid } from '../src/lib/paint/art';
import { drawEffect, DRAWN_EFFECTS, EFFECT_COLORS, effectPictures, FRAME_GAP, RISE, SIDE } from '../src/lib/theme/effectArt';
import { INK_STEPS } from '../src/lib/theme/inkArt';
import source from '../src/lib/components/BookEffect.svelte?raw';

const size = { width: 36, height: 120, area: { top: 12, bottom: 14, left: 4, right: 4 } };
/** Pictures drawn over the book, which must leave the title free. */
const IN_FRONT = ['frost', 'front'];
/** Effects that may cross the title, leaving every other pixel free. */
const SEE_THROUGH: string[] = ['flames', 'lightning', 'shadow'];
const SHEET = { width: size.width + SIDE * 2, height: size.height + RISE };

/** From the top of one picture in a strip to the top of the next. */
const STEP = SHEET.height + FRAME_GAP;

/** The pictures in a grid: one, or several one under the other (a strip). */
function framesOf(grid: Grid): Grid[] {
  if (grid.width !== SHEET.width || grid.height % STEP) return [grid];
  const cells = SHEET.width * SHEET.height;
  return Array.from({ length: grid.height / STEP }, (_, i) => ({ ...SHEET, cells: grid.cells.slice(i * STEP * SHEET.width, i * STEP * SHEET.width + cells) }));
}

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

  it('leaves the title readable', () => {
    for (const [name, grid] of grids.filter(([key]) => IN_FRONT.includes(key)).flatMap(([key, g]) => framesOf(g).map((f) => [key, f] as const))) {
      const over = new Set<number>();
      grid.cells.forEach((cell, i) => {
        const x = (i % grid.width) - SIDE;
        const y = Math.floor(i / grid.width) - RISE;
        const { area, width, height } = size;
        if (cell && x >= area.left && x < width - area.right && y >= area.top && y < height - area.bottom) over.add(i);
      });
      if (!SEE_THROUGH.includes(effect)) expect([...over], name).toEqual([]);
      // Flames, lightning and shadow may pass over the title, but see-through: never two pixels side by side.
      else expect([...over].filter((i) => over.has(i + 1) || over.has(i + grid.width)), name).toEqual([]);
    }
  });

  it('is made once for each color and size', () => {
    const first = effectPictures(effect, size, '#112233');
    expect(effectPictures(effect, size, '#112233')).toBe(first);
    expect(effectPictures(effect, size, '#112234')).not.toBe(first);
  });
});

describe('ink', () => {
  const grids = drawEffect('ink', size, EFFECT_COLORS.ink!);
  const layers = [grids.back, grids.front].map(framesOf);
  const inked = (frame: Grid) => frame.cells.filter(Boolean).length;

  it('has the finished writing first, then the brush at work', () => {
    for (const frames of layers) {
      expect(frames).toHaveLength(INK_STEPS + 1);
      expect(frames[0].cells).toEqual(frames.at(-1)!.cells);
    }
  });

  it('is written stroke by stroke: the ink only grows', () => {
    const total = (i: number) => layers.reduce((sum, frames) => sum + inked(frames[i]), 0);
    for (let i = 2; i <= INK_STEPS; i++) expect(total(i), `picture ${i}`).toBeGreaterThan(total(i - 1));
    expect(total(1)).toBeLessThan(total(INK_STEPS) / 4);
  });
});

it('every moving strip on the screen knows how many pictures it has', () => {
  // Without it the strip has no height and the effect is invisible.
  const strips = source.match(/<i class="sheet[^"]*\bfilm\b[^"]*"[^>]*>/g) ?? [];
  expect(strips.length).toBeGreaterThanOrEqual(6);
  for (const strip of strips) expect(strip).toContain('style:--frames=');
});

it.each(['flames', 'shadow', 'lightning', 'ink'] as const)('%s: empty rows keep each picture apart from the next', (effect) => {
  // On a scaled shelf a sliver of the picture before may show at the top. It must be
  // empty, or a thin line blinks over the book (the pool of the shadow did this).
  expect(FRAME_GAP).toBeGreaterThan(0);
  for (const [name, grid] of Object.entries(drawEffect(effect, size, '#8a1030'))) {
    expect(grid.height % STEP, name).toBe(0);
    const between = grid.cells.filter((_, i) => Math.floor(i / grid.width) % STEP >= SHEET.height);
    expect(between.length, name).toBeGreaterThan(0);
    expect(between.every((cell) => cell === ''), name).toBe(true);
  }
});
