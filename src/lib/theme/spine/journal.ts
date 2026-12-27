// Travel journals: soft used leather, tied shut, with papers sticking out.
import { mix } from '../../paint/color';
import {
  Canvas, corners, extras, leather, METAL_COLORS, noise, OUTLINE, PAGES, roundness, tint,
  type SpineDrawing, type SpineLook,
} from './canvas';

const LEAF = ['...x...', '..xlx..', '.xxlxx.', 'xxllxx.', '.xxlxxx', '..xlx..', '...l...', '...l...'];

/** A cord wound around the book, twisted in two tones. */
function cord(c: Canvas, y: number, color: string, slope: number) {
  for (let x = 1; x < c.width - 1; x++) {
    const at = y + Math.round(slope * (x / c.width - 0.5));
    const twist = (x + at) % 3;
    c.paint(x, at, tint(color, twist === 0 ? -0.4 : 0.3));
    c.paint(x, at + 1, tint(color, twist === 1 ? -0.45 : 0));
    c.paint(x, at + 2, tint(c.get(x, at + 2) || color, -0.4));
  }
}

/** A round or square postmark, with ink missing here and there. */
function stamp(c: Canvas, cx: number, cy: number, r: number, ink: string, square: boolean) {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = square ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y);
      const line = d <= r + 0.3 && d > r - 0.8;
      const middle = square ? Math.abs(x) === Math.abs(y) && d < r - 1.5 : d < r - 1 && (y === 0 || (x === 0 && d < r - 1.5));
      if ((line || middle) && noise(cx + x, cy + y, 91) > 0.1) c.paint(cx + x, cy + y, ink);
    }
  }
}

/** A strap with a buckle, six rows high. */
function strap(c: Canvas, y: number, color: string, metal: string) {
  const mid = Math.floor(c.width / 2);
  for (let j = 0; j < 6; j++) {
    for (let x = 1; x < c.width - 1; x++) c.paint(x, y + j, tint(color, (j === 0 ? 0.3 : j === 5 ? -0.5 : 0) + roundness(x, c.width) * 0.6));
  }
  for (let j = -1; j < 7; j++) {
    for (let x = -4; x <= 4; x++) {
      if (j === -1 || j === 6 || Math.abs(x) === 4) c.set(mid + x, y + j, tint(metal, x === -4 || j === -1 ? 0.35 : -0.25));
    }
  }
  for (let x = 0; x < 4; x++) c.paint(mid + x, y + 2, tint(metal, 0.2));
}

/** A piece of other cloth sewn over a hole. */
function patch(c: Canvas, left: number, top: number, wide: number, high: number, cloth: string) {
  for (let y = 0; y < high; y++) {
    for (let x = 0; x < wide; x++) {
      const rim = x === 0 || y === 0 || x === wide - 1 || y === high - 1;
      const tone = rim ? ((x + y) % 2 ? tint(cloth, -0.55) : tint(PAGES, 0.1)) : tint(cloth, (x % 3 === 0 ? -0.15 : 0) + (y % 3 === 0 ? 0.14 : 0));
      c.paint(left + x, top + y, tone);
    }
  }
}

export function journal(look: SpineLook): SpineDrawing {
  const { color, accent } = look;
  const c = new Canvas(look.width, look.height);
  const { width: w, height: h } = c;
  const shape = look.kindShape;
  const mid = Math.floor(w / 2);
  const hide = mix(color, '#7a5634', 0.25);
  const dark = mix(hide, OUTLINE, 0.45);
  leather(c, hide, 0.75);
  // Loose papers of several heights and tones stick out over a soft, uneven edge.
  const papers = shape === 'stuffed' ? 10 : 5;
  const wide = shape === 'stuffed' ? 5 : 8;
  for (let x = 1; x < w - 1; x++) {
    const start = papers + 1 + Math.round(Math.sin((x / w) * Math.PI * 1.6) * 1.2);
    const sheet = Math.min(Math.floor((x + 1) / wide), Math.floor((w - 4) / wide));
    const tall = 1 + Math.round(noise(sheet, 1, 92) * (papers - 2));
    for (let y = 1; y < start; y++) {
      if (y < tall) c.clear(x, y);
      else if ((x + 1) % wide === 0) c.set(x, y, tint(PAGES, -0.4));
      else c.set(x, y, tint(sheet % 3 === 1 ? mix(PAGES, accent, 0.35) : PAGES, y === tall ? 0.35 : sheet % 2 ? -0.12 : 0));
    }
    c.paint(x, start, tint(hide, 0.35));
  }
  let top = papers + 3;
  let bottom = h - 3;
  // Stains and scratches of the road.
  for (let y = top; y <= bottom; y++) {
    for (let x = 2; x < w - 2; x++) {
      if (noise(x >> 2, y >> 2, 94) < 0.1 && noise(x, y, 95) < 0.7) c.paint(x, y, tint(c.get(x, y), -0.15));
      if ((x * 3 + y * 2) % 61 === 0 && noise(1, y >> 1, 96) < 0.6) c.paint(x, y, tint(c.get(x, y), 0.25));
    }
  }
  // Stitches down the edge that opens.
  for (let y = top + 1; y < bottom; y += 4) {
    c.paint(w - 4, y, tint(accent, -0.1));
    c.paint(w - 4, y + 1, tint(accent, -0.3));
  }

  const metal = METAL_COLORS[look.metal ?? 'gold'];
  if (shape === 'strapped') {
    strap(c, top + 2, dark, metal);
    strap(c, bottom - 8, dark, metal);
    top += 10;
    bottom -= 10;
  } else if (shape === 'patched') {
    const size = Math.round(w * 0.46);
    patch(c, 2, top + 1, size, 9, mix(accent, hide, 0.25));
    patch(c, w - 2 - size, bottom - 10, size, 9, mix(accent, '#3d5a6e', 0.55));
    patch(c, 3, bottom - 8, Math.round(w * 0.3), 7, mix(hide, OUTLINE, 0.35));
    top += 11;
    bottom -= 11;
  } else {
    // The cord goes around twice near the top and twice near the foot, with a bow.
    const rope = mix(accent, '#b08a52', 0.4);
    for (const [y, slope] of [[top + 3, 3], [top + 6, -3], [bottom - 8, -3], [bottom - 5, 3]]) cord(c, y, rope, slope);
    c.rect(mid - 2, bottom - 9, 5, 5, (x, y) => tint(rope, (x + y) % 3 === 0 ? -0.4 : y < bottom - 7 ? 0.35 : 0));
    for (const [side, long] of [[-1, 7], [1, 5]]) {
      for (let i = 0; i < long; i++) c.paint(mid + side * (2 + (i >> 1)), bottom - 4 + i, tint(rope, i % 2 ? 0.2 : -0.2));
    }
    top += 10;
    bottom -= 11;
  }

  const room = Math.max(9, Math.min(16, Math.round((bottom - top) * 0.22)));
  if (look.kindPattern === 'map') {
    // A map pasted on: sea, coast, a route and the cross that marks the place.
    const paper = mix(PAGES, '#c9a86a', 0.3);
    const red = '#b02a1c';
    for (let y = 0; y < room; y++) {
      for (let x = 3; x < w - 3; x++) {
        const coast = Math.round(Math.sin(x / 3) * 1.5 + x / 5) + 1;
        const rim = y === 0 || y === room - 1 || x === 3 || x === w - 4;
        c.paint(x, top + y, rim ? tint(paper, -0.45) : y === coast ? dark : y < coast ? mix(paper, '#5f93a8', 0.5) : tint(paper, x === mid ? -0.18 : 0));
      }
    }
    for (let x = 6; x < w - 9; x += 2) c.paint(x, top + room - 3 - Math.round(Math.sin(x / 4)), red);
    for (const [dx, dy] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) c.paint(w - 7 + dx, top + room - 4 + dy, red);
    top += room + 1;
  } else if (look.kindPattern === 'stamps') {
    const r = Math.min(5, Math.floor((room - 2) / 2));
    stamp(c, mid - Math.round(w * 0.2), top + r + 1, r, tint(accent, 0.25), false);
    stamp(c, mid + Math.round(w * 0.2), top + r + 2, r - 1, mix('#d8503c', accent, 0.2), true);
    stamp(c, mid + Math.round(w * 0.12), bottom - r, r - 1, mix('#58a0c8', accent, 0.2), false);
    top += r * 2 + 3;
    bottom -= r * 2 + 1;
  } else if (look.kindPattern === 'compass') {
    // A compass rose drawn in ink, with the needle pointing north.
    const r = Math.min(7, Math.floor((room - 1) / 2), Math.floor((w - 6) / 2));
    const cy = top + r + 1;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y);
        if (d > r + 0.3) continue;
        const star = Math.min(Math.abs(x), Math.abs(y)) <= (r - Math.max(Math.abs(x), Math.abs(y))) / 3;
        const tone = d > r - 0.8 ? accent : star ? (y < 0 && !x ? '#d8503c' : tint(accent, x * y > 0 ? -0.3 : 0.35)) : mix(PAGES, '#c9a86a', 0.3);
        c.paint(mid + x, cy + y, tone);
      }
    }
    top += r * 2 + 3;
  } else if (look.kindPattern === 'pressedLeaves') {
    const tones = [mix('#7fa03c', accent, 0.25), accent, mix('#c8683a', accent, 0.3)];
    const places = w >= 34 ? [mid - 11, mid - 3, mid + 5] : [mid - 9, mid + 2];
    places.forEach((x, i) => {
      c.sprite(LEAF, x + 1, top + 2 + (i % 2), { x: dark, l: dark });
      c.sprite(LEAF, x, top + 1 + (i % 2), { x: tones[i], l: tint(tones[i], 0.5) });
    });
    top += 12;
  }
  if (look.metal && look.fittings !== 'clasp') {
    const taken = corners(c, metal, top, bottom + 1);
    top += taken;
    bottom -= taken;
  }
  bottom = extras(c, { ...look, color: hide }, top, bottom, metal);
  c.outline();
  return { grid: c.grid, area: { top: top + 1, bottom: h - bottom + 1, left: 4, right: 5 } };
}
