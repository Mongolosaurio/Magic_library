// Films: effects drawn as several pictures shown one after another, like a flipbook. The
// pictures of each layer go in one tall strip, and the label says how to play it. The
// screen (BookEffect.svelte) follows the label, so it never has to know how a strip is made.
import type { Grid } from '../paint/art';

/**
 * Empty rows under each picture of a strip. On a scaled shelf a sliver of the picture
 * before can show at the top; with these rows that sliver is empty.
 */
const GAP = 2;

export interface FilmLabel {
  /** How many pictures there are. */
  frames: number;
  /** Height of the whole strip, in shelf units. */
  tall: number;
  /** How long one turn takes. */
  seconds: number;
  /**
   * `loop` shows the pictures over and over. `writing` has the finished picture first, for
   * screens without animations: it shows the others once, waits, fades and starts again.
   */
  motion: 'loop' | 'writing';
}

/** Where each strip goes: behind the book or in front of it. */
export const LAYERS = ['back', 'front'] as const;
type Layer = (typeof LAYERS)[number];

export interface Film {
  pictures: Partial<Record<Layer, Grid>>;
  film: FilmLabel;
}

/** Several pictures of the same size, one under the other. */
function strip(frames: Grid[]): Grid {
  const { width, height } = frames[0];
  const gap: string[] = Array(width * GAP).fill('');
  // `concat` copies whole pictures at once: strips have up to 200,000 pixels.
  const cells = ([] as string[]).concat(...frames.flatMap((frame) => [frame.cells, gap]));
  return { width, height: (height + GAP) * frames.length, cells };
}

/** Makes a film. All its layers need the same number of pictures: they play together. */
export function makeFilm(
  layers: Partial<Record<Layer, Grid[]>>, seconds: number, motion: FilmLabel['motion'] = 'loop',
): Film {
  const strips = LAYERS.flatMap((name) => (layers[name] ? [[name, strip(layers[name])] as const] : []));
  const counts = new Set(Object.values(layers).map((frames) => frames.length));
  if (counts.size !== 1) throw new Error('The layers of a film need the same number of pictures');
  const [frames] = counts;
  return { pictures: Object.fromEntries(strips), film: { frames, tall: strips[0][1].height, seconds, motion } };
}

/** The pictures of a strip again, one by one. */
export function framesOf(strip: Grid, { frames }: FilmLabel): Grid[] {
  const { width } = strip;
  const step = strip.height / frames;
  const height = step - GAP;
  return Array.from({ length: frames }, (_, i) => ({
    width, height, cells: strip.cells.slice(i * step * width, (i * step + height) * width),
  }));
}
