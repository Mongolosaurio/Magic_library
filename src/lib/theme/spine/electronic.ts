// Electronic books: a device with a dark screen that glows in the second color. The
// shape is the case (a reader, a game cartridge...) and the pattern is what the screen shows.
import { glowTones, mix } from '../../paint/color';
import { Canvas, extras, METAL_COLORS, noise, OUTLINE, roundness, tint, type SpineDrawing, type SpineLook } from './canvas';

type Tones = ReturnType<typeof glowTones> & { dim: string };

/** A part of the screen, both rows included. */
interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Draws the parts of the case that make its shape. Returns the rows they take at each end. */
function casing(c: Canvas, look: SpineLook, body: string, neon: Tones): { head: number; foot: number } {
  const { width: w, height: h } = c;
  const mid = Math.floor(w / 2);
  const dark = tint(body, -0.55);
  const light = tint(body, 0.35);
  const cutCorner = (rows: number[], sides: number[]) => rows.forEach((n, i) => {
    for (let x = 0; x < n; x++) {
      for (const side of sides) c.clear(side < 0 ? 1 + x : w - 2 - x, side === -2 || side === 2 ? h - 2 - i : 1 + i);
    }
  });

  switch (look.kindShape) {
    case 'cartridge': {
      cutCorner([4, 3, 2, 1], [-1, 1]);
      // Grooves to hold it by, and the golden contacts at the foot.
      for (let y = 4; y < 11; y += 2) {
        c.rect(4, y, w - 8, 1, dark);
        c.rect(4, y + 1, w - 8, 1, light);
      }
      for (let x = 3; x < w - 3; x += 3) {
        c.rect(x, h - 8, 2, 7, METAL_COLORS.gold);
        c.rect(x, h - 8, 1, 7, tint(METAL_COLORS.gold, 0.4));
      }
      c.rect(1, h - 10, w - 2, 1, dark);
      return { head: 12, foot: 11 };
    }
    case 'diskette': {
      cutCorner([5, 4, 3, 2, 1], [1]);
      // The metal shutter with its window, and the little hole that locks it.
      const steel = METAL_COLORS.silver;
      const wide = Math.round(w * 0.64);
      c.rect(3, 1, wide, 12, (x, y) => tint(steel, roundness(x - 3, wide) + (y === 12 ? -0.35 : 0)));
      c.rect(3 + Math.round(wide * 0.55), 3, 4, 8, dark);
      c.rect(3, h - 7, 4, 4, OUTLINE);
      c.rect(w - 7, h - 7, 4, 4, dark);
      return { head: 14, foot: 9 };
    }
    case 'server': {
      // Notched like a part of a rack, with screws in the corners, air slots and lights.
      for (const y of [13, Math.round(h / 2), h - 15]) {
        for (let j = 0; j < 3; j++) {
          c.clear(1, y + j);
          c.clear(w - 2, y + j);
        }
      }
      for (const x of [2, w - 4]) {
        for (const y of [2, h - 4]) {
          c.rect(x, y, 2, 2, tint(METAL_COLORS.silver, -0.2));
          c.set(x, y, '#ffffff');
        }
      }
      for (let y = 5; y < 10; y += 2) c.rect(5, y, w - 10, 1, OUTLINE);
      for (let x = 4, i = 0; x < w - 5; x += 4, i++) {
        c.rect(x, h - 8, 2, 2, i % 3 === 2 ? '#ff5a4a' : i % 3 === 1 ? neon.dim : neon.core);
      }
      return { head: 11, foot: 10 };
    }
    default: {
      cutCorner([3, 2, 1], [-1, 1, -2, 2]);
      // A reader: the speaker above, a round button and its light below.
      for (let x = mid - 4; x <= mid + 3; x += 2) c.set(x, 4, OUTLINE);
      c.rect(mid - 2, h - 8, 5, 5, dark);
      c.rect(mid - 1, h - 7, 3, 3, light);
      c.set(mid + 5, h - 6, neon.core);
      return { head: 7, foot: 10 };
    }
  }
}

/** What the screen shows at both ends. */
function show(c: Canvas, look: SpineLook, { left, right, top, bottom }: Area, end: number, neon: Tones, screen: string) {
  const wide = right - left + 1;
  switch (look.kindPattern) {
    case 'dataRain':
      // Columns of falling code, each with a white drop at its head.
      for (let x = left + 1, i = 0; x < right; x += 3, i++) {
        for (const [from, to, salt] of [[top, top + end - 1, 111], [bottom - end + 1, bottom, 112]]) {
          const head = from + 3 + Math.round(noise(i, 1, salt) * (to - from - 3));
          for (let y = from; y <= head; y++) {
            const back = head - y;
            if (back && noise(x, y, salt) < 0.3) continue;
            c.set(x, y, back === 0 ? '#ffffff' : back < 3 ? neon.core : back < 6 ? neon.bright : neon.dim);
            if (noise(y, x, salt) < 0.35) c.set(x + 1, y, neon.dim);
          }
        }
      }
      break;
    case 'equalizer':
      // Bars of sound: they rise from the foot and hang from the head.
      for (let x = left + 1, i = 0; x + 1 < right; x += 3, i++) {
        for (const [from, step, salt] of [[top, 1, 113], [bottom, -1, 114]]) {
          const tall = 3 + Math.round(noise(i, 2, salt) * (end - 4));
          for (let j = 0; j < tall; j += 2) c.rect(x, from + j * step, 2, 1, j >= tall - 2 ? neon.core : j > tall / 2 ? neon.bright : neon.glow);
        }
      }
      break;
    case 'pixelScreen': {
      // A little robot at the head, and hearts of life over a charge bar at the foot.
      const robot = ['...x...', '.xxxxx.', 'x.....x', 'x.o.o.x', 'x.....x', 'x.ooo.x', '.xxxxx.', '..x.x..'];
      const mid = Math.floor(c.width / 2);
      c.sprite(robot, mid - 3, top + 2, { x: neon.bright, o: neon.core });
      const heart = ['.x.x.', 'xxxxx', '.xxx.', '..x..'];
      const hearts = Math.floor((wide - 1) / 6);
      for (let i = 0; i < hearts; i++) c.sprite(heart, mid - hearts * 3 + 1 + i * 6, bottom - 9, { x: '#ff6a8a' });
      c.rect(left + 1, bottom - 4, wide - 2, 3, neon.dim);
      c.rect(left + 1, bottom - 4, Math.round((wide - 2) * 0.7), 3, neon.bright);
      break;
    }
    default: {
      // Circuits: tracks that leave the two ends, turn once and finish in a solder point.
      for (const [from, step] of [[top, 1], [bottom, -1]]) {
        for (let x = left + 1, i = 0; x < right; x += 4, i++) {
          const long = 3 + Math.round(noise(i, step + 2, 115) * (end - 7));
          const lean = i % 2 ? -2 : 2;
          let [px, y] = [x, from];
          for (let j = 0; j < long; j++, y += step) c.set(px, y, neon.glow);
          for (let j = 0; j < 2; j++, y += step) {
            px = Math.max(left + 1, Math.min(right - 1, px + lean / 2));
            c.set(px, y, neon.glow);
          }
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.set(px + dx, y + dy, neon.bright);
          c.set(px, y, mix(screen, '#ffffff', 0.15));
        }
      }
    }
  }
}

export function electronic(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { width: w, height: h } = c;
  const { color, accent } = look;
  const neon = glowTones(accent);
  const body = mix(color, '#5a6070', 0.2);
  const screen = mix(color, '#05070d', 0.82);
  // Smooth plastic with a sharp shine down one side.
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) c.set(x, y, tint(body, roundness(x - 1, w - 2, 0.6) + (x === 2 ? 0.25 : 0)));
  }
  const tones = { ...neon, dim: mix(neon.body, screen, 0.55) };
  const { head, foot } = casing(c, look, body, tones);
  const from = head + 1;
  const to = h - foot - 2;
  c.rect(3, from, w - 6, to - from + 1, screen);
  // The lit rim of the screen.
  for (let x = 3; x < w - 3; x++) {
    c.set(x, from, neon.glow);
    c.set(x, to, neon.body);
  }
  for (let y = from; y <= to; y++) {
    c.set(3, y, neon.glow);
    c.set(w - 4, y, neon.body);
  }
  const end = Math.max(12, Math.min(18, Math.round((to - from) * 0.2)));
  const area = { left: 4, right: w - 5, top: from + 2, bottom: to - 2 };
  show(c, look, area, end, tones, screen);
  const taken = look.kindPattern === 'pixelScreen' ? 11 : end + 1;
  const bottom = extras(c, look, area.top + taken, area.bottom - taken + 1, METAL_COLORS[look.metal ?? 'silver']);
  c.outline();
  return { grid: c.grid, area: { top: area.top + taken, bottom: h - bottom + 1, left: 5, right: 5, dark: true } };
}
