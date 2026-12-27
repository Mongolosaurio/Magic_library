// Books with a printed cover: paperbacks and dust jackets.
import { mix } from '../../paint/color';
import { emblemArt } from '../emblems';
import {
  Canvas, noise, number, PAGES, roundness, tint, volumeBadge, type SpineDrawing, type SpineLook,
} from './canvas';

/** The least length the title keeps under shapes that take room. */
const LEAST = 16;

/** The picture printed behind the title. Soft colors, so the letters stay readable. */
function print(c: Canvas, look: SpineLook, top: number, bottom: number) {
  const { color, accent, kindPattern } = look;
  const w = c.width;
  const soft = mix(color, accent, 0.45);
  const each = (draw: (x: number, y: number) => string | undefined) => {
    for (let y = top; y <= bottom; y++) {
      for (let x = 1; x < w - 1; x++) {
        const ink = draw(x, y);
        if (ink) c.paint(x, y, tint(ink, roundness(x - 1, w - 2, 0.5)));
      }
    }
  };
  switch (kindPattern) {
    case 'stripes':
      each((x, y) => ((x + y) % 10 < 4 ? soft : undefined));
      break;
    case 'halftone':
      // Dots that grow towards the foot.
      each((x, y) => {
        const row = Math.floor(y / 5);
        const dx = ((x + (row % 2 ? 2 : 0)) % 5) - 2;
        const dy = (y % 5) - 2;
        return dx * dx + dy * dy <= 0.5 + ((y - top) / (bottom - top)) * 4 ? soft : undefined;
      });
      break;
    case 'speedLines': {
      // Lines that race from the edges to a point in the middle.
      const cx = (w - 1) / 2;
      const cy = (top + bottom) / 2;
      each((x, y) => {
        const angle = Math.floor((Math.atan2(y - cy, (x - cx) * 2.5) / Math.PI) * 22);
        const far = Math.abs(x - cx) / cx + Math.abs(y - cy) / (bottom - cy);
        return far > 0.45 + noise(angle, 0, 31) * 0.5 && angle % 2 === 0 ? soft : undefined;
      });
      break;
    }
    case 'twoColor': {
      const middle = (top + bottom) / 2;
      each((x, y) => (y - middle > (w / 2 - x) * 0.6 ? soft : undefined));
      break;
    }
    case 'sunset': {
      // A striped sun going down into a sea of lines.
      const mid = (w - 1) / 2;
      const sea = bottom - Math.round((bottom - top) * 0.2);
      each((x, y) => {
        if (y > sea) return (y - sea) % 3 === 1 && noise(x >> 2, y, 33) < 0.75 ? mix(color, accent, 0.7) : mix(color, '#101838', 0.4);
        const d = Math.hypot(x - mid, y - sea);
        return d < mid - 1 && (y < sea - 7 || (sea - y) % 3 !== 2) ? mix(accent, '#ff8a3a', (y - sea + mid) / mid / 2) : soft;
      });
      break;
    }
    case 'hills':
      // Rolling hills one behind another under a small sun.
      each((x, y) => {
        const from = bottom - top;
        const ridge = (at: number, long: number, salt: number) => bottom - Math.round(from * at + Math.sin(x / long + salt) * 4);
        if (y > ridge(0.12, 5, 1)) return mix(color, '#0c1810', 0.5);
        if (y > ridge(0.24, 7, 4)) return mix(color, accent, 0.2);
        if (y > ridge(0.36, 4, 2)) return soft;
        return Math.hypot(x - w * 0.68, y - top - from * 0.14) < 4 ? accent : undefined;
      });
      break;
    case 'artDeco':
      // Nested arches, one above the other.
      each((x, y) => {
        const dy = 12 - ((y - top) % 12);
        const d = Math.round(Math.hypot((x - (w - 1) / 2) * (22 / w), dy));
        return d === 11 || d === 8 || d === 5 ? soft : undefined;
      });
      break;
    case 'pinstripes':
      each((x) => (x % 4 === 1 ? soft : undefined));
      break;
    case 'flowers':
      for (let y = top + 3, i = 0; y < bottom - 1; y += 7, i++) {
        const x = i % 2 ? w - 6 - (i % 3) : 5 + (i % 3);
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -2], [0, 2], [-2, 0], [2, 0]]) {
          c.paint(x + dx, y + dy, tint(accent, dy < 0 ? 0.2 : -0.1));
        }
        c.paint(x, y, '#fff3b0');
        c.paint(x + (i % 2 ? -3 : 3), y + 2, '#5c9a4f');
        c.paint(x + (i % 2 ? -4 : 4), y + 3, '#5c9a4f');
      }
      break;
    case 'nightSky':
      each((x, y) => {
        const dark = mix(color, '#0b1030', 0.6);
        const n = noise(x, y, 41);
        return n < 0.008 ? '#ffffff' : n < 0.02 ? mix(accent, dark, 0.35) : dark;
      });
      break;
  }
}

/** A crescent moon or a sunburst in the band at the top of a jacket. */
function bandPicture(c: Canvas, look: SpineLook, high: number) {
  const mid = (c.width - 1) / 2;
  for (let y = 1; y <= high; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      if (look.kindPattern === 'nightSky') {
        const r = Math.min(c.width, high) * 0.36;
        const moon = Math.hypot(x - mid, y - high / 2 - 0.5) <= r && Math.hypot(x - mid - r * 0.5, y - high / 2 + r * 0.2) > r * 0.85;
        if (moon) c.paint(x, y, tint(look.color, -0.3));
      } else if (look.kindPattern === 'artDeco') {
        const ray = Math.floor((Math.atan2(high + 1 - y, x - mid) / Math.PI) * 11);
        if (ray % 2 === 0) c.paint(x, y, look.color);
      }
    }
  }
}

/** Cloth of the binding, seen where the jacket does not reach. */
function cloth(c: Canvas, x: number, y: number, color: string) {
  c.paint(x, y, tint(mix(color, '#3a3030', 0.55), roundness(x - 1, c.width - 2) + ((x + y) % 2 ? 0.05 : -0.05)));
}

export function printed(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { color, accent, kindShape: shape } = look;
  const jacket = look.kind === 'jacket';
  // Paper and card are flatter than leather, with a glossy streak.
  for (let y = 1; y < c.height - 1; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      const gloss = x === 3 ? 0.22 : 0;
      c.set(x, y, tint(color, roundness(x - 1, c.width - 2, jacket ? 0.7 : 0.45) + gloss));
    }
  }
  const mid = Math.floor(c.width / 2);
  let top = 1;
  let bottom = c.height - 2;
  let inset = 4;
  if (jacket) {
    // A coloured band at the top with a thin rule, and a publisher strip at the foot.
    const band = Math.round(c.height * 0.22);
    print(c, look, band + 3, c.height - 13);
    c.rect(1, 1, c.width - 2, band, (x) => tint(accent, roundness(x - 1, c.width - 2, 0.7)));
    bandPicture(c, look, band);
    c.rect(1, band + 2, c.width - 2, 1, accent);
    c.rect(1, c.height - 12, c.width - 2, 1, accent);
    c.rect(mid - 3, c.height - 9, 7, 5, tint(accent, 0.1));
    c.rect(mid - 1, c.height - 8, 3, 3, color);
    top = band + 4;
    bottom = c.height - 14;
    if (shape === 'halfJacket') {
      // The jacket covers only the lower part; above it, the cloth of the binding.
      const edge = Math.round(c.height * 0.36);
      for (let y = 1; y < edge; y++) for (let x = 1; x < c.width - 1; x++) cloth(c, x, y, color);
      c.rect(1, edge, c.width - 2, 1, PAGES);
      c.rect(1, edge - 1, c.width - 2, 1, tint(color, -0.65));
      c.rect(mid - 4, Math.round(edge / 2) - 1, 9, 1, accent);
      c.rect(mid - 2, Math.round(edge / 2) + 1, 5, 1, accent);
      top = edge + 2;
    } else if (shape === 'tornEdge') {
      // The paper is torn in peaks, with a white ragged edge.
      for (let x = 1; x < c.width - 1; x++) {
        const tear = 4 + Math.round(Math.abs(Math.sin(x / 3.1)) * 7 + noise(x, 0, 51) * 3);
        for (let y = 1; y < tear; y++) cloth(c, x, y, color);
        c.paint(x, tear, '#f7f0de');
        c.paint(x, tear + 1, '#d9ceb2');
      }
    } else if (shape === 'bellyBand') {
      const high = Math.round(c.height * 0.19);
      const from = bottom - high;
      c.rect(1, from, c.width - 2, high, (x) => tint('#f4ead0', roundness(x - 1, c.width - 2, 0.6)));
      c.rect(1, from, c.width - 2, 1, accent);
      c.rect(1, from + high - 1, c.width - 2, 1, accent);
      for (let y = from + 4; y < from + high - 3; y += 3) {
        for (let x = 5; x < c.width - 5; x++) if (noise(x >> 1, y, 61) < 0.7) c.paint(x, y, '#8a7a62');
      }
      bottom = from - 2;
    }
  } else {
    // A small logo square at the top, on a coloured band, and the number at the foot.
    const foot = 20;
    print(c, look, 15, c.height - 2 - foot);
    c.rect(1, 1, c.width - 2, 14, (x) => tint(accent, roundness(x - 1, c.width - 2, 0.45)));
    c.rect(mid - 3, 4, 7, 7, '#ffffff');
    c.rect(mid - 2, 5, 5, 5, color);
    c.rect(mid - 1, 6, 3, 3, accent);
    top = 17;
    c.rect(1, c.height - 1 - foot, c.width - 2, foot, (x) => tint(accent, roundness(x - 1, c.width - 2, 0.45)));
    if (look.volume) {
      const scale = String(look.volume).length * 8 - 2 <= c.width - 4 ? 2 : 1;
      number(c, look.volume, c.width / 2, c.height - 1 - foot + Math.round((foot - 5 * scale) / 2), '#ffffff', scale);
    }
    bottom = c.height - 3 - foot;
    if (shape === 'softCorners') {
      [5, 3, 2, 1, 1].forEach((n, i) => {
        for (let x = 0; x < n; x++) {
          for (const y of [1 + i, c.height - 2 - i]) {
            c.clear(1 + x, y);
            c.clear(c.width - 2 - x, y);
          }
        }
      });
    } else if (shape === 'creased') {
      // Read many times: white cracks down the spine and worn ends.
      for (const at of [0.22, 0.48, 0.78]) {
        for (let y = 1; y < c.height - 1; y++) {
          const x = Math.round(c.width * at + (noise(0, y >> 3, at * 100) - 0.5) * 2);
          if (noise(x, y >> 2, 71) < 0.75) {
            c.paint(x, y, tint(c.get(x, y) || color, 0.4));
            c.paint(x + 1, y, tint(c.get(x + 1, y) || color, -0.25));
          }
        }
      }
      for (let x = 1; x < c.width - 1; x++) {
        if (noise(x, 3, 71) < 0.5) c.paint(x, 1, '#e8dfca');
        if (noise(x, 4, 71) < 0.5) c.paint(x, c.height - 2, '#e8dfca');
      }
    } else if (shape === 'slipcase') {
      // A cardboard box open in front, a little lower than the book inside.
      const box = mix(color, '#2a2018', 0.5);
      for (let y = 6; y < c.height - 1; y++) {
        for (const [x, light] of [[1, 0.25], [2, 0.05], [3, -0.4], [c.width - 4, 0.2], [c.width - 3, 0], [c.width - 2, -0.3]]) {
          c.set(x, y, tint(box, light));
        }
      }
      for (let y = 1; y < 6; y++) for (const x of [1, 2, c.width - 3, c.width - 2]) c.clear(x, y);
      c.rect(1, c.height - 5, c.width - 2, 4, (x, y) => tint(box, y === c.height - 5 ? 0.25 : roundness(x, c.width, 0.6)));
      inset = 6;
    }
  }
  if (look.emblem) {
    const big = c.width >= 24 && bottom - 20 - top >= LEAST;
    const scale = big ? 2 : bottom - 11 - top >= LEAST ? 1 : 0;
    if (scale) {
      c.sprite(emblemArt[look.emblem], mid - Math.floor((9 * scale) / 2), bottom - 9 * scale, { x: accent }, scale);
      bottom -= 9 * scale + 2;
    }
  }
  if (jacket && look.volume && bottom - 11 - top >= LEAST) bottom -= volumeBadge(c, look.volume, bottom, accent, color);
  c.outline();
  return { grid: c.grid, area: { top: top + 1, bottom: c.height - bottom, left: inset, right: inset } };
}
