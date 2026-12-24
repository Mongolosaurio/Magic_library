// Shows a drawing on a canvas, one canvas pixel for each pixel of the drawing.
import type { Grid } from './art';

// Each color is translated once: drawings have many pixels but few colors.
const numbers = new Map<string, number>();
const KEEP = 20_000;

/** "#rrggbb" as the single number a canvas keeps for a pixel; 0 is transparent. "#rrggbbaa" is see-through. */
export function pixelNumber(color: string): number {
  if (!color) return 0;
  let number = numbers.get(color);
  if (number === undefined) {
    const [r, g, b, solid = 255] = (color.length > 7 ? [1, 3, 5, 7] : [1, 3, 5]).map((at) => parseInt(color.slice(at, at + 2), 16));
    // Canvas pixels are stored as red, green, blue, opacity, from the lowest part up.
    number = ((solid << 24) | (b << 16) | (g << 8) | r) >>> 0;
    if (numbers.size >= KEEP) numbers.clear();
    numbers.set(color, number);
  }
  return number;
}

/** Paints a canvas from one number for each pixel (see `pixelNumber`). */
export function paintNumbers(
  canvas: HTMLCanvasElement, width: number, height: number, fill: (pixels: Uint32Array) => void,
) {
  canvas.width = width;
  canvas.height = height;
  const image = new ImageData(width, height);
  fill(new Uint32Array(image.data.buffer));
  canvas.getContext('2d')!.putImageData(image, 0, 0);
}

/** The pixels of a drawing, ready for a canvas. */
export function gridPixels({ width, height, cells }: Grid): ImageData {
  const image = new ImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  // Neighbours often share a color: the last one is remembered.
  let last = '';
  let number = 0;
  for (let i = 0; i < cells.length; i++) {
    const color = cells[i];
    if (color !== last) number = pixelNumber((last = color));
    pixels[i] = number;
  }
  return image;
}

export function paintCanvas(canvas: HTMLCanvasElement, grid: Grid) {
  canvas.width = grid.width;
  canvas.height = grid.height;
  canvas.getContext('2d')!.putImageData(gridPixels(grid), 0, 0);
}

/** Browsers cannot make canvases much longer than this. */
export const LONGEST = 32_000;
let spare: HTMLCanvasElement | undefined;

/**
 * The drawing as a PNG picture usable in CSS. Browsers show many small PNGs faster than
 * the same drawings as SVG. Outside a browser (tests), or if it is too long, it returns nothing.
 */
export function pngUrl(grid: Grid): string | undefined {
  if (typeof document === 'undefined' || grid.height > LONGEST) return undefined;
  if (!spare) {
    spare = document.createElement('canvas');
    // It is read back every time, so it is better kept out of the graphics card.
    spare.getContext('2d', { willReadFrequently: true });
  }
  paintCanvas(spare, grid);
  return `url("${spare.toDataURL('image/png')}")`;
}
