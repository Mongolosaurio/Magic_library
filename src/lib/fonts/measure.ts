// Measuring text in the browser, to fit titles on spines.
import { readable } from 'svelte/store';
import type { Measure } from '../layout/spineTitle';

let context: CanvasRenderingContext2D | null | undefined;
const widths = new Map<string, number>();
// Titles change rarely; this keeps memory small in a big library.
const KEEP = 20_000;

/** Changes each time the browser finishes loading fonts: sizes must be measured again. */
export const fontsLoaded = readable(0, (set) => {
  if (typeof document === 'undefined' || !document.fonts) return;
  let count = 0;
  const done = () => {
    widths.clear();
    set(++count);
  };
  document.fonts.addEventListener('loadingdone', done);
  document.fonts.ready.then(done);
  return () => document.fonts.removeEventListener('loadingdone', done);
});

/**
 * A way to measure text in a CSS font family. It is measured at the very size it will be
 * written: pixel fonts snap to whole pixels, so small text is a little wider than its
 * share of big text. `spacing` is extra space after each letter, as a share of the size
 * (CSS letter-spacing in em).
 */
export function measurer(family: string, spacing = 0): Measure {
  return (text, size) => {
    const key = `${family}|${size}|${text}`;
    let width = widths.get(key);
    if (width === undefined) {
      context ??= document.createElement('canvas').getContext('2d');
      if (!context) return text.length * size * 0.6;
      context.font = `${size}px ${family}`;
      width = context.measureText(text).width;
      widths.set(key, width);
      if (widths.size > KEEP) widths.clear();
    }
    // A little room to spare, for the edge drawn around the letters.
    return width * 1.04 + 1 + [...text].length * spacing * size;
  };
}
