// Draws magic effects beside the page (see drawAway.ts). It runs in a worker, which has no
// page: it paints on a canvas that is never shown and answers with the finished pictures.
import type { Grid } from '../paint/art';
import { gridPixels } from '../paint/canvas';
import type { Answer } from './drawAway';
import { drawEffect, type EffectOrder } from './effectArt';

async function picture(grid: Grid): Promise<string> {
  const canvas = new OffscreenCanvas(grid.width, grid.height);
  canvas.getContext('2d', { willReadFrequently: true })!.putImageData(gridPixels(grid), 0, 0);
  const file = await canvas.convertToBlob({ type: 'image/png' });
  const url = await new Promise<string>((done, failed) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result as string);
    reader.onerror = failed;
    reader.readAsDataURL(file);
  });
  return `url("${url}")`;
}

onmessage = async ({ data: { id, order } }: MessageEvent<{ id: number; order: EffectOrder }>) => {
  const answer: Answer = { id };
  try {
    const { pictures, ...how } = drawEffect(order.effect, order.size, order.color);
    const urls = await Promise.all(Object.entries(pictures).map(async ([name, grid]) => [name, await picture(grid)]));
    answer.drawing = { pictures: Object.fromEntries(urls), ...how };
  } catch (error) {
    // Without a drawing in the answer, the page draws it by itself.
    console.error(error);
  }
  postMessage(answer);
};
