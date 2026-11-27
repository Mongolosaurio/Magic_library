// Shows a drawing on a canvas, one canvas pixel for each pixel of the drawing.
import type { Grid } from './art';

export function paintCanvas(canvas: HTMLCanvasElement, { width, height, cells }: Grid) {
  canvas.width = width;
  canvas.height = height;
  const image = new ImageData(width, height);
  const colors = new Map<string, number[]>();
  cells.forEach((color, index) => {
    if (!color) return;
    let rgb = colors.get(color);
    if (!rgb) {
      rgb = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
      colors.set(color, rgb);
    }
    image.data.set([rgb[0], rgb[1], rgb[2], 255], index * 4);
  });
  canvas.getContext('2d')!.putImageData(image, 0, 0);
}
