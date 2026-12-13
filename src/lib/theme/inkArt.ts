// The ink effect: small Chinese characters written one by one over the whole book, in
// columns from right to left as in old books, and signed with a red seal.
import { blank, type Grid } from '../paint/art';
import { mix } from '../paint/color';
import { noise } from './spine/canvas';
import { readableOn } from './spines';

/** How many pictures the writing takes. One more, the first, shows it finished. */
export const INK_STEPS = 20;

/** Real characters about books and what they hold. Those with many strokes are a little taller. */
const CHARACTERS = [
  // 書 book
  ['.....x.....', '.xxxxxxxxx.', '.....x...x.', 'xxxxxxxxxxx', '.....x...x.', '.xxxxxxxxx.', '.....x.....', 'xxxxxxxxxxx', '..xxxxxxx..', '..x.....x..', '..xxxxxxx..', '..x.....x..', '..xxxxxxx..'],
  // 心 heart
  ['.....x.....', '......x....', '...x...x...', '...x.....x.', '.x.x......x', '.x.x......x', 'x..x.......', 'x..x.....x.', '...x.....x.', '....xxxxxx.'],
  // 文 writing
  ['.....x.....', '......x....', 'xxxxxxxxxxx', '..x.....x..', '..x.....x..', '...x...x...', '....x.x....', '.....x.....', '....x.x....', '..xx...xx..', 'xx.......xx'],
  // 月 moon
  ['..xxxxxxx..', '..x.....x..', '..x.....x..', '..xxxxxxx..', '..x.....x..', '..x.....x..', '..xxxxxxx..', '..x.....x..', '.x......x..', '.x......x..', 'x.....xxx..'],
  // 夢 dream
  ['..x.....x..', 'xxxxxxxxxxx', '..x.....x..', '.xxxxxxxxx.', '.x..x.x..x.', '.xxxxxxxxx.', 'xxxxxxxxxxx', 'x...x.....x', '...xxxxxx..', '..x.....x..', '.x.xx..x...', '.....xx....', '..xxx......'],
  // 山 mountain
  ['.....x.....', '.....x.....', '.....x.....', 'x....x....x', 'x....x....x', 'x....x....x', 'x....x....x', 'x....x....x', 'x....x....x', 'xxxxxxxxxxx', '..........x'],
  // 言 words
  ['....x......', '.....x.....', 'xxxxxxxxxxx', '...........', '..xxxxxxx..', '...........', '..xxxxxxx..', '...........', '..xxxxxxx..', '..x.....x..', '..xxxxxxx..'],
  // 天 sky
  ['.xxxxxxxxx.', '.....x.....', '.....x.....', '.....x.....', 'xxxxxxxxxxx', '.....x.....', '....x.x....', '....x.x....', '...x...x...', '.xx.....xx.', 'x.........x'],
  // 本 origin, and also book
  ['.....x.....', '.....x.....', 'xxxxxxxxxxx', '....xxx....', '...x.x.x...', '..x..x..x..', '.x...x...x.', 'x..xxxxx..x', '.....x.....', '.....x.....', '.....x.....'],
  // 古 old
  ['.....x.....', '.....x.....', 'xxxxxxxxxxx', '.....x.....', '.....x.....', '..xxxxxxx..', '..x.....x..', '..x.....x..', '..x.....x..', '..xxxxxxx..', '..x.....x..'],
  // 光 light
  ['.....x.....', '.x...x...x.', '..x..x..x..', '...x.x.x...', 'xxxxxxxxxxx', '...x..x....', '...x..x....', '...x..x....', '..x...x...x', '.x....x...x', 'x......xxxx'],
];
const WIDE = 11;
/** Empty pixels between columns and between characters. */
const SPACE = 2;

/**
 * The red seal (印章) that signs the writing: a little square stamp with a pattern cut
 * into it. Always red, whatever the color of the ink. Its pattern means nothing.
 */
const SEAL = ['RRRRRRR', 'RwwwwwR', 'RRRRRwR', 'RwwwRwR', 'RwRRRwR', 'RwwwwwR', 'RRRRRRR'];
const SEAL_COLORS: Record<string, string> = { R: '#b3261e', w: '#f1dcc0' };

/** Every pixel of the writing, as places on the spine, in the order they are written. */
function writing(w: number, h: number): number[] {
  const pixels: number[] = [];
  const columns = Math.floor((w + SPACE) / (WIDE + SPACE));
  const margin = Math.floor((w - columns * (WIDE + SPACE) + SPACE) / 2);
  let next = 0;
  for (let column = columns - 1; column >= 0; column--) {
    // Written by hand: no two columns start at the same height, and none is quite straight.
    let y = 3 + Math.floor(noise(column, 1, 17) * 8);
    // The last column ends early, to leave room for the seal.
    const end = column === 0 ? h - SEAL.length - 5 : h - 3;
    for (;;) {
      const art = CHARACTERS[next % CHARACTERS.length];
      if (y + art.length > end) break;
      const bend = margin > 1 ? Math.round(noise(column, y, 18) * 2 - 1) : 0;
      const x = margin + column * (WIDE + SPACE) + bend;
      art.forEach((line, j) => [...line].forEach((char, i) => {
        if (char === 'x') pixels.push((y + j) * w + x + i);
      }));
      y += art.length + SPACE;
      next++;
    }
  }
  return pixels;
}

/** A pale edge under dark strokes, on one side only, so they are seen on a dark book. */
function paleEdge(cells: string[], w: number, color: string): void {
  const pale = mix(color, '#cfc4ae', 0.7);
  const inked = cells.map(Boolean);
  inked.forEach((ink, i) => {
    if (!ink && i % w > 0 && inked[i - w - 1]) cells[i] = pale;
  });
}

/**
 * The writing, all of it on the spine: first the finished writing, then `INK_STEPS`
 * pictures of the brush at work, the last one adding the seal. The screen puts it between
 * the cover and the title (see BookEffect.svelte).
 */
export function inkWriting(w: number, h: number, side: number, rise: number, color: string): Grid[] {
  const pixels = writing(w, h);
  const soft = mix(color, '#8a8478', 0.3);
  const dark = readableOn(color) === '#ffffff';
  const frames: Grid[] = [];
  for (let step = 1; step <= INK_STEPS; step++) {
    const cells: string[] = Array(w * h).fill('');
    const until = Math.round(Math.min(1, step / (INK_STEPS - 1)) * pixels.length);
    // Here and there the brush is a little dry.
    for (const i of pixels.slice(0, until)) cells[i] = noise(i % w, Math.floor(i / w), 7) < 0.12 ? soft : color;
    if (dark) paleEdge(cells, w, color);
    if (step === INK_STEPS) {
      SEAL.forEach((line, y) => [...line].forEach((char, x) => (cells[(h - SEAL.length - 3 + y) * w + 3 + x] = SEAL_COLORS[char])));
    }
    const frame = blank(w + side * 2, h + rise);
    cells.forEach((cell, i) => (frame.cells[(Math.floor(i / w) + rise) * frame.width + (i % w) + side] = cell));
    frames.push(frame);
  }
  // The finished writing comes first: it is what shows when nothing moves.
  return [frames.at(-1)!, ...frames];
}
