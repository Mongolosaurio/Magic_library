// How a title is written on a spine: which lines, how big, and which way round.
// Plain functions: the screen gives a way to measure text, tests give a fake one.

/** Width of `text` written at `size` pixels. */
export type Measure = (text: string, size: number) => number;

/** The space the spine leaves for the title, in pixels. */
export interface TitleRoom {
  /** Along the spine (its height, minus the decorations). */
  length: number;
  /** Across the spine (its width, minus the edges). */
  thickness: number;
}

export type Direction = 'auto' | 'down' | 'up' | 'across';

export interface TitleFit {
  lines: string[];
  size: number;
  /** Written across the spine instead of along it. */
  across: boolean;
}

export const LINE_HEIGHT = 1.1;
export const MIN_SIZE = 8;
/** Short titles go across only if they can be this big. */
const ACROSS_MIN = 10;
// Whole pixels: pixel fonts look sharp and measure true only at whole sizes.
const STEP = 1;

/**
 * Splits words into `count` lines whose longest is as short as possible, keeping the
 * words in order. Returns undefined if there are fewer words than lines.
 */
export function balance(words: string[], count: number, measure: Measure, size: number): string[] | undefined {
  if (words.length < count) return undefined;
  if (count === 1) return [words.join(' ')];
  let best: { lines: string[]; widest: number } | undefined;
  // Try every place for the first break, then balance the rest (titles are short).
  for (let cut = 1; cut <= words.length - count + 1; cut++) {
    const first = words.slice(0, cut).join(' ');
    const rest = balance(words.slice(cut), count - 1, measure, size);
    if (!rest) continue;
    const widest = Math.max(measure(first, size), ...rest.map((line) => measure(line, size)));
    if (!best || widest < best.widest) best = { lines: [first, ...rest], widest };
  }
  return best?.lines;
}

/** How many lines of `size` fit side by side in `thickness`; at most 3. */
function lineCount(thickness: number, size: number): number {
  return Math.min(3, Math.floor(thickness / (size * LINE_HEIGHT)));
}

/** The biggest size, from `largest` down, at which the words fit in `room`. */
function fitIn(
  words: string[],
  room: TitleRoom,
  measure: Measure,
  largest: number,
  smallest: number,
): TitleFit | undefined {
  for (let size = largest; size >= smallest; size -= STEP) {
    const most = lineCount(room.thickness, size);
    for (let count = 1; count <= Math.min(most, words.length); count++) {
      const lines = balance(words, count, measure, size)!;
      if (lines.every((line) => measure(line, size) <= room.length)) {
        return { lines, size, across: false };
      }
    }
  }
  return undefined;
}

/** Shortens `text` until it fits in `width`, ending with "…". */
function shorten(text: string, width: number, measure: Measure, size: number): string {
  if (measure(text, size) <= width) return text;
  let end = text.length;
  while (end > 1 && measure(`${text.slice(0, end).trimEnd()}…`, size) > width) end--;
  return `${text.slice(0, end).trimEnd()}…`;
}

/**
 * Chooses the lines and size for a title. Words are never split, unless one word alone
 * is longer than the spine; the end is cut with "…" only if nothing else works.
 */
export function fitTitle(
  text: string,
  room: TitleRoom,
  measure: Measure,
  options: { preferred?: number; direction?: Direction } = {},
): TitleFit {
  const preferred = Math.max(MIN_SIZE, options.preferred ?? 12);
  const direction = options.direction ?? 'auto';
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return { lines: [], size: preferred, across: false };

  // Across the spine, the two sides of the room swap.
  const crossways = { length: room.thickness, thickness: room.length };
  if (direction === 'across') {
    const fit = fitIn(words, crossways, measure, preferred, MIN_SIZE);
    if (fit) return { ...fit, across: true };
  }
  if (direction === 'auto') {
    // Short titles are easier to read across, if they stay big enough.
    const fit = fitIn(words, { ...crossways, thickness: Math.min(crossways.thickness, 2.4 * preferred) }, measure, preferred, ACROSS_MIN);
    if (fit && fit.lines.length === 1) return { ...fit, across: true };
  }

  const along = fitIn(words, room, measure, preferred, MIN_SIZE);
  if (along) return along;

  // Nothing fits whole at the smallest size: use every line it allows, and cut the end.
  const size = MIN_SIZE;
  const across = direction === 'across';
  const space = across ? crossways : room;
  const most = Math.max(1, lineCount(space.thickness, size));
  const lines: string[] = [];
  let left = [...words];
  while (left.length && lines.length < most) {
    if (lines.length === most - 1) {
      lines.push(shorten(left.join(' '), space.length, measure, size));
      break;
    }
    // As many whole words as fit; a single word too long is cut.
    let take = 1;
    while (take < left.length && measure(left.slice(0, take + 1).join(' '), size) <= space.length) take++;
    lines.push(shorten(left.slice(0, take).join(' '), space.length, measure, size));
    left = left.slice(take);
  }
  return { lines, size, across };
}
