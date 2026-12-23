// The gold of a dragon: heaps of coins, painted one by one, with treasures among them.
import { pixelNumber } from '../../paint/canvas';
import { noise } from '../room/projection';
import { clamp, put, soft, type Sheet } from './tools';

const GOLD = ['#3a1c06', '#6b3c0c', '#a06616', '#d29426', '#f4c044', '#ffe58a', '#fffbd6'].map(pixelNumber);

/** Each letter is a color: gold from dark (1) to light (5), and gems. */
const TREASURES = [
  // A goblet.
  ['.45555443.', '1433r33321', '.13333321.', '..133321..', '...1321...', '....32....', '....42....', '...1432...', '..143332..'],
  // A crown.
  ['4....5....4', '43..454..42', '453.4r4.342', '45434443342', '43333333332', '4b33r33b332', '12222222221'],
  // Gems: a ruby, an emerald and a sapphire.
  ['..wrr..', '.wrrrR.', 'wrrrrRR', '.rrrRR.', '..rRR..', '...R...'],
  ['.wggg.', 'wggggG', 'wggggG', 'gggGGG', '.gGGG.'],
  ['..wbb..', '.wbbbB.', 'wbbbbBB', '.bbbBB.', '..bBB..', '...B...'],
  // A chest.
  ['..4444444444..', '.4kkkkkkkkkk3.', '4kKkkkKkkkKkk3', '4kKkkkKkkkKkk3', '44444455444443', '1kkkkk54kkkkk1', '4kKkkk43kkKkk3', '4kKkkkKkkkKkk3', '43333333333332'],
  // A pot.
  ['..4554..', '...32...', '..4332..', '.453332.', '45333321', '4r3b3r21', '13333321', '.133321.', '..2222..'],
];
const DYES: Record<string, number> = {
  1: GOLD[1], 2: GOLD[2], 3: GOLD[3], 4: GOLD[4], 5: GOLD[5],
  ...Object.fromEntries(Object.entries({
    r: '#e0304a', R: '#8a1430', g: '#3cc878', G: '#14704a', b: '#4a8cf0', B: '#20409a', w: '#ffffff', k: '#5a2c18', K: '#3a1a10',
  }).map(([key, color]) => [key, pixelNumber(color)])),
};

/** Fills everything under `top` with treasure. `rich`: treasures for every 100 x 100 pixels. */
export function paintGold(sheet: Sheet, top: (x: number) => number, rich: number, seed: number) {
  const { width, height } = sheet;
  let highest = height;
  for (let x = 0; x < width; x++) {
    const from = Math.round(top(x));
    highest = Math.min(highest, from);
    for (let y = Math.max(0, from); y < height; y++) put(sheet, x, y, GOLD[1]);
  }
  // From the back to the front, so that each coin rests on the ones behind.
  for (let row = Math.floor(highest / 2); row * 2 < height + 4; row++) {
    for (let i = 0; i * 4 < width + 4; i++) {
      const lucky = noise(i + seed * 97, row);
      const [x, y] = [i * 4 + Math.floor(lucky * 4) - 2, row * 2 + Math.floor(noise(row, i + seed) * 2)];
      const under = y - top(clamp(x, 0, width - 1));
      if (under < 0) continue;
      // The slopes that look up shine; hollows and depths are darker.
      const slope = top(clamp(x + 6, 0, width - 1)) - top(clamp(x - 6, 0, width - 1));
      const light = 3.5 + slope * 0.07 - Math.min(1.3, under / 55) + (soft(x + 300, y * 2 + 300, 17) - 0.5) * 2.4 + (lucky - 0.5) * 1.3 + (under < 4 ? 0.8 : 0);
      const tone = clamp(Math.floor(light), 1, 5);
      for (let a = 1; a < 4; a++) {
        put(sheet, x + a, y, GOLD[tone + 1]);
        put(sheet, x + a, y + 2, GOLD[Math.max(0, tone - 2)]);
      }
      for (let a = 0; a < 5; a++) put(sheet, x + a, y + 1, GOLD[a === 0 ? tone + 1 : a === 4 ? tone - 1 : tone]);
      // Some coins stand on their edge.
      if (lucky > 0.965) for (let b = -2; b < 3; b++) for (let a = 0; a < 3; a++) put(sheet, x + a, y + b, GOLD[a === 0 ? 6 : a === 1 ? 4 : 2]);
    }
  }
  const count = (width * (height - highest) * rich) / 10_000;
  for (let i = 0; i < count; i++) {
    const art = TREASURES[Math.floor(noise(i, seed + 5) * TREASURES.length)];
    const x = Math.floor(noise(i, seed + 6) * (width - art[0].length));
    const start = top(x + art[0].length / 2);
    const y = Math.round(start - art.length * 0.55 + noise(i, seed + 7) ** 1.5 * (height - start));
    art.forEach((line, dy) => [...line].forEach((letter, dx) => put(sheet, x + dx, y + dy, DYES[letter] ?? 0)));
    // Coins cover its foot.
    for (let a = -1; a < art[0].length; a += 3) {
      const at = y + art.length - 1 + Math.floor(noise(i, a) * 2);
      for (let b = 0; b < 4; b++) {
        put(sheet, x + a + b, at, GOLD[5]);
        put(sheet, x + a + b, at + 1, GOLD[3]);
      }
    }
  }
}
