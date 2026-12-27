// Decorations of bound books. Each pattern has its own layout, so that books with
// different patterns are told apart from far away: some fill both ends, some the foot,
// some the whole spine with a panel for the title.
import type { SpinePattern } from '../../data/types';
import { mix } from '../../paint/color';
import { Canvas, METAL_COLORS, noise, OUTLINE, roundness, tint, type SpineLook } from './canvas';

/** The room a pattern takes at each end, and whether the title gets a panel. */
interface Reserved {
  top: number;
  bottom: number;
  panel: boolean;
}

/** What a pattern is drawn with: the part of the spine it may use, both rows included. */
interface Space {
  c: Canvas;
  look: SpineLook;
  top: number;
  bottom: number;
  /** A good height for a decoration at one end: less on short books. */
  end: number;
}

// ---------- Parts ----------

/** A raised ridge: a light top, the ridge, a dark shadow under it. */
export function ridge(c: Canvas, y: number, color: string) {
  for (let x = 1; x < c.width - 1; x++) {
    const round = roundness(x - 1, c.width - 2);
    c.paint(x, y, tint(color, 0.3 + round));
    c.paint(x, y + 1, tint(color, 0.05 + round));
    c.paint(x, y + 2, tint(color, -0.55));
  }
}

/** A line across the spine that follows its roundness. */
function across(c: Canvas, y: number, color: string, inset = 1) {
  for (let x = inset; x < c.width - inset; x++) c.paint(x, y, tint(color, roundness(x - 1, c.width - 2) * 0.8));
}

function giltLines(c: Canvas, y: number, accent: string, down: boolean) {
  for (let x = 2; x < c.width - 2; x++) {
    const round = roundness(x - 2, c.width - 4) * 0.8;
    c.paint(x, y, tint(accent, round));
    c.paint(x, y + 1, tint(accent, round - 0.2));
    c.paint(x, down ? y + 3 : y - 2, tint(accent, round - 0.1));
  }
}

/** A darker sunken panel with a thin gilded frame, for the title. `bare` is the material seen in it. */
export function panel(c: Canvas, top: number, bottom: number, color: string, accent: string, bare?: Canvas) {
  for (let y = top; y <= bottom; y++) {
    for (let x = 3; x < c.width - 3; x++) {
      const frame = y === top || y === bottom || x === 3 || x === c.width - 4;
      const inside = bare ? tint(bare.get(x, y), -0.22) : tint(color, -0.18 + roundness(x - 1, c.width - 2) * 0.6);
      c.paint(x, y, frame ? accent : inside);
    }
  }
}

// ---------- Patterns ----------

function plain({ c, look, top, bottom }: Space): Reserved {
  giltLines(c, top + 2, look.accent, true);
  giltLines(c, bottom - 3, look.accent, false);
  return { top: 8, bottom: 8, panel: true };
}

/** Thick cords under the leather with gilt edges, two at each end. */
function bands({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const cord = (y: number) => {
    across(c, y, accent);
    [0.42, 0.22, 0.02, -0.2].forEach((light, i) => across(c, y + 1 + i, tint(color, light)));
    across(c, y + 5, accent);
    across(c, y + 6, tint(color, -0.6));
  };
  for (const y of [top + 1, top + end - 7, bottom - end + 1, bottom - 7]) cord(y);
  return { top: end + 1, bottom: end + 1, panel: false };
}

const RUNES = [
  ['x...x', 'xx..x', 'x.x.x', 'x..xx', 'x...x', 'x...x', 'x...x'],
  ['..x..', '.xxx.', 'x.x.x', '..x..', '..x..', '..x..', '..x..'],
  ['xxx..', 'x..x.', 'x..x.', 'xxx..', 'x.x..', 'x..x.', 'x...x'],
  ['x...x', '.x.x.', '..x..', '.x.x.', 'x...x', '.x.x.', '..x..'],
  ['..x..', '.x.x.', 'x...x', '.x.x.', '..x..', '.x.x.', 'x...x'],
  ['x.x.x', 'x.x.x', '.xxx.', '..x..', '..x..', '..x..', '..x..'],
];

/** Dark strips with glowing runes carved in them. */
function runes({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const perRow = Math.max(2, Math.floor((c.width - 4) / 8));
  const rows = end >= 20 ? 2 : 1;
  const high = rows * 9 + 2;
  const left = Math.floor((c.width - (perRow * 8 - 3)) / 2);
  [top + 1, bottom - high - 1].forEach((y0, strip) => {
    for (let y = y0; y <= y0 + high; y++) across(c, y, y === y0 || y === y0 + high ? accent : tint(mix(color, '#0c0a18', 0.72), 0.04));
    for (let row = 0; row < rows; row++) {
      for (let i = 0; i < perRow; i++) {
        const art = RUNES[(i + row * 2 + strip * 3) % RUNES.length];
        const [x, y] = [left + i * 8, y0 + 2 + row * 9];
        // A dim light on the stone around each letter.
        art.forEach((line, j) => [...line].forEach((char, k) => {
          if (char === 'x') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) c.paint(x + k + dx, y + j + dy, mix(accent, color, 0.68));
        }));
        c.sprite(art, x, y, { x: tint(accent, 0.25) });
      }
    }
  });
  return { top: high + 3, bottom: high + 3, panel: false };
}

/** One big cut stone at each end, in a metal setting with beads at its sides. */
function gems({ c, look, top, bottom, end }: Space): Reserved {
  const metal = METAL_COLORS[look.metal ?? 'gold'];
  const r = Math.min(Math.floor((end - 3) / 2), Math.floor((c.width - 6) / 2), 9);
  const mid = Math.floor(c.width / 2);
  for (const cy of [top + r + 1, bottom - r - 1]) {
    for (let x = 2; x < c.width - 2; x++) {
      c.paint(x, cy, tint(metal, x % 3 === 0 ? 0.45 : x % 3 === 1 ? 0 : -0.45));
      c.paint(x, cy + 1, tint(look.color, -0.45));
    }
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const [ax, ay] = [Math.abs(x), Math.abs(y)];
        // Eight sides: a square with its corners cut.
        const d = Math.max(ax, ay, (ax + ay) * 0.72);
        if (d > r) continue;
        let color: string;
        if (d > r - 1) color = OUTLINE;
        else if (d > r - 2.2) color = tint(metal, x + y < 0 ? 0.4 : -0.25);
        else if (d > r * 0.42) {
          // Facets around the flat top, each with its own light.
          const side = Math.round((Math.atan2(y, x) / Math.PI) * 4);
          color = tint(look.accent, ({ '-4': 0.2, '-3': 0.55, '-2': 0.35, '-1': 0, 0: -0.25, 1: -0.5, 2: -0.4, 3: -0.1, 4: 0.2 } as Record<string, number>)[side]);
        } else color = tint(look.accent, x + y < 0 ? 0.3 : 0.05);
        c.paint(mid + x, cy + y, color);
      }
    }
    c.paint(mid - 2, cy - 2, '#ffffff');
    c.paint(mid - 1, cy - 2, '#ffffff');
    c.paint(mid - 2, cy - 1, '#ffffff');
  }
  return { top: r * 2 + 4, bottom: r * 2 + 4, panel: false };
}

/** The whole spine is a night sky, with a moon and stars of three sizes. */
function stars({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const night = mix(color, '#080a20', 0.74);
  const dusk = mix(color, '#0b0c26', 0.35);
  for (let y = top; y <= bottom; y++) {
    const low = (y - top) / (bottom - top);
    for (let x = 1; x < c.width - 1; x++) {
      // Two tones of sky joined by a checkered row or two.
      const at = low + ((x + y) % 2 ? 0.02 : -0.02);
      const sky = at > 0.8 ? dusk : at > 0.62 ? mix(night, dusk, 0.5) : night;
      // Wood and dragon hide still show a little under the sky.
      const under = look.binding && look.binding !== 'leather' ? mix(sky, c.get(x, y) || sky, 0.22) : sky;
      c.paint(x, y, tint(under, roundness(x - 1, c.width - 2) * 0.55));
    }
  }
  for (let y = top + 1; y < bottom; y += 5) {
    for (let x = 2; x < c.width - 2; x += 5) {
      const n = noise(x, y, 7);
      const px = x + Math.floor(noise(x, y, 8) * 4);
      const py = y + Math.floor(noise(x, y, 9) * 4);
      const ends = py < top + end || py > bottom - end;
      if (n < 0.14 && ends) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          c.paint(px + dx, py + dy, accent);
          c.paint(px + dx * 2, py + dy * 2, mix(accent, night, 0.5));
        }
        c.paint(px, py, '#ffffff');
      } else if (n < 0.45) c.paint(px, py, n < 0.28 ? '#ffffff' : tint(accent, 0.1));
      else if (n < 0.75) c.paint(px, py, mix(accent, night, 0.55));
    }
  }
  const r = Math.min(7, Math.floor((end - 3) / 2));
  const mid = Math.floor(c.width / 2);
  const cy = top + r + 2;
  for (let y = -r - 1; y <= r + 1; y++) {
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 1.2) continue;
      const moon = d <= r && Math.hypot(x - r * 0.5, y + r * 0.2) > r * 0.8;
      c.paint(mid + x, cy + y, moon ? tint(accent, x < -r * 0.45 ? 0.45 : 0.1) : night);
    }
  }
  return { top: r * 2 + 4, bottom: 5, panel: false };
}

/** Big round fish scales with a bright rim, hanging from the top and rising from the foot. */
function scales({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const size = 10;
  const step = 6;
  const rows = Math.max(2, Math.round((end - 2) / step));
  for (const up of [false, true]) {
    // Painted from the inside out, so that each row covers the next one's root.
    for (let row = rows - 1; row >= 0; row--) {
      for (let i = -1; i <= c.width / size + 1; i++) {
        const cx = i * size + (row % 2 ? size / 2 : 0) + Math.floor((c.width % size) / 2);
        for (let y = 0; y < 9; y++) {
          for (let x = -5; x <= 4; x++) {
            const d = Math.hypot(x + 0.5, Math.max(0, y - 3));
            const px = cx + x;
            const py = up ? bottom - row * step - y : top + row * step + y;
            if (d > 5.2 || px < 1 || px > c.width - 2) continue;
            // From the rim in: a dark line, a bright edge, and a body darker at its root.
            const tone = d > 4.4 ? mix(color, OUTLINE, 0.65)
              : d > 3.2 && y > 2 ? tint(accent, x < 0 ? 0.2 : -0.05)
              : tint(mix(color, accent, 0.22), y < 2 ? -0.4 : y < 4 ? -0.15 : 0.1);
            c.paint(px, py, tint(tone, roundness(px - 1, c.width - 2) * 0.6));
          }
        }
      }
    }
  }
  const room = rows * step + 5;
  return { top: room, bottom: room, panel: false };
}

const FLOWER = ['.pp.pp.', 'pplplpp', '.lpypl.', 'ppyyypp', '.lpypl.', 'pplplpp', '.pp.pp.'];

/** Green stems up both edges with leaves, joined by flowers at both ends. */
function vines({ c, look, top, bottom, end }: Space): Reserved {
  const { accent } = look;
  const green = mix('#3f8a3a', accent, 0.12);
  const leaf = (x: number, y: number, side: number) => {
    const shape = [[0, 0], [1, 0], [2, 0], [3, 0], [0, -1], [1, -1], [2, -1], [3, -1], [4, -1], [1, -2], [2, -2], [3, -2], [4, -2], [3, -3], [4, -3]];
    for (const [dx, dy] of shape) c.paint(x + dx * side, y + dy, tint(green, dy === 0 ? -0.35 : dy === -1 ? 0.12 : 0.4));
  };
  for (const side of [1, -1]) {
    for (let y = top; y <= bottom; y++) {
      const x = (side === 1 ? 3 : c.width - 4) + Math.round(Math.sin(y / 5 + (side === 1 ? 0 : 1.6)) * 1.3);
      c.paint(x, y, tint(green, 0.1));
      c.paint(x + 1, y, tint(green, -0.45));
      // In the middle the leaves are kept short, for the title.
      const ends = y < top + end || y > bottom - end;
      if ((y + (side === 1 ? 0 : 4)) % 8 === 0) ends ? leaf(x + side, y, side) : c.paint(x - side, y, tint(green, 0.4));
    }
  }
  const petals = { p: accent, l: tint(accent, -0.35), y: tint(accent, 0.65) };
  const mid = Math.floor(c.width / 2);
  const wide = c.width >= 34;
  for (const [y, flip] of [[top + 2, 1], [bottom - 8, -1]] as const) {
    for (let x = 4; x < c.width - 4; x++) c.paint(x, y + 3 + Math.round(Math.sin(x / 3) * 1.4) + flip, tint(green, x % 5 ? -0.1 : 0.35));
    c.sprite(FLOWER, mid - 3, y, petals);
    if (wide) for (const x of [mid - 12, mid + 6]) c.sprite(FLOWER, x, y + flip * 4, petals);
  }
  const room = wide ? 15 : 12;
  return { top: room, bottom: room, panel: false };
}

/** Heavy links crossing at both ends, shut by a padlock at the foot. */
function chains({ c, look, top, bottom, end }: Space): Reserved {
  const metal = METAL_COLORS[look.metal ?? 'iron'];
  const bright = tint(metal, look.metal ? 0 : 0.35);
  const chain = (from: number, to: number) => {
    const long = Math.hypot(c.width - 2, to - from);
    const links = Math.max(3, Math.round(long / 6));
    for (let i = 0; i <= links; i++) {
      const cx = Math.round(1 + ((c.width - 3) * i) / links);
      const cy = Math.round(from + ((to - from) * i) / links);
      // Links seen from the front, joined by others seen from the side.
      for (let y = -2; y <= 3; y++) {
        for (let x = -3; x <= 3; x++) {
          const d = Math.max(Math.abs(x), Math.abs(y) + 1, (Math.abs(x) + Math.abs(y)) * 0.8);
          if (y === 3 ? Math.abs(x) < 3 : d > 2.2 && d <= 3.3) c.paint(cx + x, cy + y, y === 3 ? OUTLINE : tint(bright, x + y < 0 ? 0.4 : -0.3));
        }
      }
      if (i < links) {
        const nx = 1 + ((c.width - 3) * (i + 0.5)) / links;
        const ny = from + ((to - from) * (i + 0.5)) / links;
        c.rect(Math.round(nx) - 1, Math.round(ny), 3, 2, (x, y) => (c.get(x, y) ? tint(bright, y > ny + 0.5 ? -0.45 : 0.15) : ''));
      }
    }
  };
  const high = end - 2;
  for (const [a, b] of [[top + 2, top + high - 2], [bottom - high + 2, bottom - 3]]) {
    chain(a, b);
    chain(b, a);
  }
  // The padlock hangs where the lower chains cross.
  const mid = Math.floor(c.width / 2);
  const lock = bottom - Math.floor(high / 2) - 3;
  const gold = look.metal === 'gold' ? METAL_COLORS.silver : METAL_COLORS.gold;
  c.rect(mid - 5, lock - 1, 11, 9, OUTLINE);
  c.rect(mid - 4, lock, 9, 7, (x, y) => tint(gold, y === lock ? 0.45 : roundness(x - mid + 4, 9) * 1.2));
  c.rect(mid - 3, lock - 4, 7, 3, OUTLINE);
  c.rect(mid - 2, lock - 3, 5, 2, tint(bright, 0.3));
  c.rect(mid - 1, lock - 2, 3, 1, OUTLINE);
  c.rect(mid, lock + 2, 1, 3, OUTLINE);
  return { top: high + 3, bottom: high + 3, panel: false };
}

/** A chessboard over the whole spine. */
function checkers({ c, look, top, bottom }: Space): Reserved {
  const { color, accent } = look;
  const square = Math.max(5, Math.round((c.width - 2) / 6));
  for (let y = top; y <= bottom; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      const [col, row] = [Math.floor((x - 1) / square), Math.floor((y - top) / square)];
      const light = roundness(x - 1, c.width - 2) * 0.8;
      c.paint(x, y, tint((col + row) % 2 ? mix(color, OUTLINE, 0.35) : accent, light));
    }
  }
  return { top: square * 2, bottom: square * 2, panel: true };
}

/** Gilt lines crossing in diamonds, with a stud where they meet. */
function lattice({ c, look, top, bottom }: Space): Reserved {
  const { color, accent } = look;
  const size = 10;
  const mid = Math.floor(c.width / 2);
  for (let y = top; y <= bottom; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      const a = (((x - mid + y - top) % size) + size) % size;
      const b = (((x - mid - y + top) % size) + size) % size;
      const light = roundness(x - 1, c.width - 2) * 0.8;
      if (a === 0 || b === 0) c.paint(x, y, tint(accent, light - 0.12));
      else if (a === 1 || b === size - 1) c.paint(x, y, tint(color, light - 0.45));
      // Each diamond is padded: light in its upper half.
      else c.paint(x, y, tint(color, light + (a < size / 2 && b > size / 2 ? 0.14 : -0.1)));
    }
  }
  for (let y = top; y <= bottom; y += size / 2) {
    for (let x = mid - size * 3 + (((y - top) / 5) % 2 ? 5 : 0); x < c.width; x += size) {
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) c.paint(x + dx, y + dy, tint(accent, dx + dy < 0 || (!dx && !dy) ? 0.5 : -0.2));
    }
  }
  return { top: 13, bottom: 13, panel: true };
}

/** Rolling waves with foam that fill the foot, and a few drops above. */
function waves({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const high = Math.round(end * 1.35);
  const layers = [0.25, 0.5, 0.78];
  layers.forEach((part, i) => {
    const long = [15, 19, 23][i];
    for (let x = 1; x < c.width - 1; x++) {
      const at = (((x + i * 8) % long) + long) % long / long;
      // Each wave climbs slowly and falls at once, like a crest about to break.
      const crest = Math.round((at < 0.75 ? (at / 0.75) ** 2 : 1 - (at - 0.75) * 4) * 5);
      const start = bottom - Math.round(high * (1 - part)) - crest + 3;
      for (let y = start; y <= bottom; y++) {
        const depth = y - start;
        const tone = depth < 2 ? tint(accent, 0.55) : mix(accent, color, [0.62, 0.35, 0.08][i]);
        const streak = depth > 4 && (y + i) % 5 === 0 && noise(x >> 2, y, 41 + i) < 0.5;
        c.paint(x, y, tint(tone, roundness(x - 1, c.width - 2) * 0.7 + (streak ? 0.2 : depth === 2 ? -0.35 : 0)));
      }
    }
  });
  for (let x = 4; x < c.width - 3; x += 7) {
    const y = bottom - high - 5 + Math.floor(noise(x, 3, 44) * 4);
    c.paint(x, y, tint(accent, 0.4));
    c.paint(x, y + 1, accent);
  }
  across(c, top + 2, accent, 2);
  across(c, top + 4, tint(accent, -0.25), 2);
  return { top: 7, bottom: high + 6, panel: false };
}

/** Long feathers hanging from the head of the book, like a folded wing. */
function feathers({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const wide = 9;
  const step = Math.max(6, Math.floor((end * 1.5 - 8) / 3));
  for (let row = 3; row >= 0; row--) {
    const long = row === 3 ? step + 7 : step + 5;
    const tone = [accent, mix(accent, color, 0.3), mix(accent, color, 0.55), tint(accent, 0.1)][row];
    for (let i = -1; i <= c.width / wide + 1; i++) {
      const cx = i * wide + (row % 2 ? 4 : 0) + Math.floor((c.width % wide) / 2);
      const y0 = top + (row - 1) * step;
      for (let y = 0; y < long; y++) {
        // Straight sides that close into a point.
        const left = long - 1 - y;
        const half = Math.min(4, Math.floor(left * 0.8));
        for (let x = -half; x <= half; x++) {
          const px = cx + x;
          if (px < 1 || px > c.width - 2 || y0 + y < top) continue;
          const rim = Math.abs(x) === half && (half < 4 || x === 4);
          // The shaft, and barbs going down to both sides of it.
          const light = x === 0 ? 0.5 : (y - Math.abs(x) + 30) % 3 === 0 ? -0.22 : x < 0 ? 0.12 : -0.05;
          c.paint(px, y0 + y, rim ? tint(mix(color, OUTLINE, 0.55), -0.1) : tint(tone, light + roundness(px - 1, c.width - 2) * 0.6));
        }
      }
    }
  }
  across(c, bottom - 2, accent, 2);
  return { top: step * 3 + 7, bottom: 6, panel: false };
}

/** The moon waxing at the head and waning at the foot. */
function moons({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const mid = Math.floor(c.width / 2);
  const r = Math.min(4, Math.floor((c.width - 6) / 4));
  const rows = end >= 18 ? 2 : 1;
  const step = r * 2 + 3;
  const moon = (cx: number, cy: number, shadow: number) => {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y);
        if (d > r + 0.3) continue;
        // The shadow is a second circle that slides over the moon.
        const dark = Math.hypot(x - shadow * r, y) <= r + 0.3 && shadow !== 0;
        c.paint(cx + x, cy + y, dark ? tint(color, -0.5) : tint(accent, x + y < -2 ? 0.45 : d > r - 1 ? -0.2 : 0.1));
      }
    }
  };
  for (const [y0, down] of [[top + r + 2, 1], [bottom - r - 2, -1]]) {
    for (let row = 0; row < rows; row++) {
      const y = y0 + row * step * down;
      moon(mid, y, row ? 0 : down * 0.55);
      if (c.width >= 30 && !row) {
        for (const side of [-1, 1]) moon(mid + side * step, y + 3 * down, -side * 1.2);
      }
    }
  }
  const room = rows * step + 4;
  return { top: room, bottom: room, panel: false };
}

/** Rays of a rising sun at the foot and of a setting one at the head. */
function sunburst({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const mid = (c.width - 1) / 2;
  const high = end + 2;
  for (const [from, down] of [[top, 1], [bottom, -1]]) {
    for (let j = 0; j < high; j++) {
      for (let x = 1; x < c.width - 1; x++) {
        const d = Math.hypot(x - mid, j);
        const ray = Math.floor((Math.atan2(j, x - mid) / Math.PI) * 11 + 0.5) % 2 === 0;
        const light = roundness(x - 1, c.width - 2) * 0.7;
        // A half sun with a dark ring, and rays that reach the end of the space.
        const tone = d <= 5 ? tint(accent, d < 3 ? 0.5 : 0.2) : d <= 7 ? tint(color, -0.45) : ray && d < high - 1 ? accent : undefined;
        if (tone) c.paint(x, from + j * down, tint(tone, light));
      }
    }
    across(c, from + high * down, accent, 2);
  }
  return { top: high + 2, bottom: high + 2, panel: false };
}

/** The tree of life: its round crown at the head and its roots at the foot. */
function tree({ c, look, top, bottom, end }: Space): Reserved {
  const { color, accent } = look;
  const mid = (c.width - 1) / 2;
  const wood = mix(accent, '#7a5230', 0.55);
  const wide = c.width / 2 - 2;
  const high = end - 4;
  const cy = top + high / 2 + 1;
  // A crown of small leaves in clumps, with a ragged rim.
  for (let y = top; y <= top + high + 2; y++) {
    for (let x = 2; x < c.width - 2; x++) {
      const d = Math.hypot((x - mid) / wide, (y - cy) / (high / 2 + 1));
      if (d + noise(x >> 1, y >> 1, 45) * 0.35 > 1.12) continue;
      const clump = (x + (y >> 2) * 2) % 4 + (y % 4) * 4;
      const light = clump === 1 || clump === 4 ? 0.4 : clump === 11 || clump === 14 ? -0.55 : x < mid && y < cy ? 0.05 : -0.2;
      c.paint(x, y, tint(accent, light));
    }
  }
  const root = bottom - end + 3;
  const left = Math.floor(mid);
  // The trunk goes into the panel of the title, and branches climb into the crown.
  for (const [from, to] of [[top + high - 3, top + end], [root, bottom - 6]]) {
    for (let y = from; y <= to; y++) for (const x of [left, left + 1]) c.paint(x, y, tint(wood, x === left ? 0.15 : -0.3));
  }
  for (let i = 0; i < high / 2; i++) {
    for (const x of [left - i, left + 1 + i]) c.paint(x, top + high - 2 - Math.round(i * 0.8), tint(wood, -0.15));
  }
  for (const side of [-1, 1]) {
    const from = side < 0 ? left : left + 1;
    for (const [slope, long] of [[0.3, 1], [0.85, 0.7]]) {
      for (let i = 0; i < (wide - 1) * long; i++) {
        const y = bottom - 7 + Math.round(i * slope + Math.sin(i / 2) * 0.8);
        c.paint(from + side * i, Math.min(bottom - 1, y), wood);
      }
    }
  }
  for (let x = 3; x < c.width - 3; x += 3) c.paint(x, bottom, tint(color, -0.4));
  return { top: end, bottom: end, panel: true };
}

/** Fine gold wire: two curls facing each other at each end, and a thin border. */
function filigree({ c, look, top, bottom, end }: Space): Reserved {
  const { accent } = look;
  const mid = (c.width - 1) / 2;
  const r = Math.max(4, Math.min(Math.floor((c.width - 6) / 4), Math.floor((end - 2) / 2)));
  const put = (x: number, y: number, down: number, from: number, light: number) => {
    for (const side of [-1, 1]) c.paint(Math.round(mid + side * x), from + Math.round(y) * down, tint(accent, light + (side < 0 ? 0.2 : -0.1)));
  };
  for (const [from, down] of [[top + 1, 1], [bottom - 1, -1]]) {
    // A spiral that winds inwards.
    for (let a = 0; a < Math.PI * 3.4; a += 0.12) {
      const radius = r * (1 - a / (Math.PI * 4.4));
      put(r + 0.5 + Math.cos(a) * radius, r - Math.sin(a) * radius, down, from, 0.1);
    }
    // A drop between the curls, and dots below them.
    for (const [x, y] of [[0.5, r * 2 - 1], [0.5, r * 2], [1.5, r * 2], [0.5, r * 2 + 1]]) put(x, y, down, from, 0.45);
    for (let x = 3.5; x < mid - 1; x += 3) put(x, r * 2 + 2, down, from, -0.1);
  }
  for (let y = top + r * 2 + 4; y < bottom - r * 2 - 3; y++) {
    if (y % 2) for (const x of [2, c.width - 3]) c.paint(x, y, tint(accent, -0.15));
  }
  const room = r * 2 + 5;
  return { top: room, bottom: room, panel: false };
}

const PATTERNS: Record<SpinePattern, (space: Space) => Reserved> = {
  plain, bands, runes, gems, stars, scales, vines, chains, checkers, lattice, waves, feathers,
  moons, sunburst, tree, filigree,
};

/** Draws the pattern of a bound book between two rows. Returns the room it takes at each end. */
export function pattern(c: Canvas, look: SpineLook, top: number, bottom: number): Reserved {
  const end = Math.max(13, Math.min(24, Math.round((bottom - top) * 0.2)));
  return PATTERNS[look.pattern]({ c, look, top, bottom, end });
}
