// Sends effects to be drawn by a worker: a part of the app that runs beside the page, so
// scrolling and clicking stay smooth while it draws.
import type { Drawing, EffectOrder } from './effectArt';

export type Answer = { id: number; drawing?: Drawing<string> };
interface Waiting {
  done: (drawing: Drawing<string>) => void;
  failed: () => void;
}

const orders = new Map<number, Waiting>();
let count = 0;
let worker: Worker | undefined;
let broken = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined';

function start(): Worker {
  const made = new Worker(new URL('./effectWorker.ts', import.meta.url), { type: 'module' });
  made.onmessage = ({ data: { id, drawing } }: MessageEvent<Answer>) => {
    const order = orders.get(id);
    orders.delete(id);
    if (drawing) order?.done(drawing);
    else order?.failed();
  };
  // The worker could not start: from now on the page draws by itself.
  made.onerror = () => {
    broken = true;
    for (const order of orders.values()) order.failed();
    orders.clear();
  };
  return made;
}

/** The pictures of an effect, drawn by the worker. It fails if this browser cannot do it. */
export function drawAway(order: EffectOrder): Promise<Drawing<string>> {
  return new Promise((done, failed) => {
    if (broken) return failed();
    worker ??= start();
    const id = ++count;
    orders.set(id, { done, failed });
    worker.postMessage({ id, order });
  });
}
