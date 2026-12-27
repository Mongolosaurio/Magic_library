// Stone tablets: a carved slab in the color of the book, with chipped edges.
import { mix } from '../../paint/color';
import { Canvas, corners, extras, METAL_COLORS, noise, tint, type SpineDrawing, type SpineLook } from './canvas';

/** How far the top of the stone is cut away at each column. */
function cut(look: SpineLook, x: number): number {
  const { width: w } = look;
  const t = (x - 1) / (w - 3);
  switch (look.kindShape) {
    case 'arched':
      return Math.round((1 - Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2))) * 9);
    case 'broken':
      return Math.round((1 - t) * 3 + Math.max(0, t - 0.45) * 17 + noise(x >> 1, 1, 71) * 2.5);
    case 'stepped': {
      const side = Math.min(x - 1, w - 2 - x);
      return side < 3 ? 8 : side < 7 ? 4 : 0;
    }
    default:
      return x < 3 || x > w - 4 ? 1 : 0;
  }
}

const GLYPHS = [
  ['xxxxx', 'x...x', 'x.x.x', 'x...x', 'xxxxx'],
  ['..x..', '.x.x.', 'x...x', 'xxxxx', '..x..'],
  ['xxx..', '..x..', 'xxxxx', '..x..', '..xxx'],
  ['x.x.x', 'x.x.x', '.....', 'xxxxx', '..x..'],
  ['.xxx.', 'x...x', 'xxxxx', 'x.x.x', 'x.x.x'],
  ['x...x', '.x.x.', '..x..', 'x.x.x', '.xxx.'],
];

/** The pixels of a crack that wanders across the stone, with a short branch now and then. */
function crack(c: Canvas, x: number, y: number, steps: number, salt: number): [number, number][] {
  const path: [number, number][] = [];
  const side = x < c.width / 2 ? 1 : -1;
  for (let i = 0; i < steps; i++) {
    path.push([x, y]);
    const n = noise(i, salt, 72);
    if (n < 0.6) x += side;
    if (n > 0.35) y++;
    if (n > 0.86) for (let j = 1; j < 4; j++) path.push([x - side * j, y + (j >> 1)]);
  }
  return path;
}

export function tablet(look: SpineLook): SpineDrawing {
  const { color, accent } = look;
  const c = new Canvas(look.width, look.height);
  const { width: w, height: h } = c;
  const stone = mix(color, '#8d8a84', 0.5);
  let top = 1;
  for (let x = 1; x < w - 1; x++) {
    const start = 1 + cut(look, x);
    top = Math.max(top, start);
    for (let y = start; y < h - 1; y++) {
      // Flat stone: light on the top and left edges, shadow on the others.
      const bevel = y - start < 2 ? 0.4 : x < 3 ? 0.28 : x > w - 4 ? -0.38 : y > h - 4 ? -0.4 : 0;
      const spot = noise(x, y, 73);
      const patch = noise(x >> 2, y >> 2, 74);
      c.set(x, y, tint(stone, bevel + (spot < 0.08 ? -0.2 : spot > 0.94 ? 0.18 : 0) + (patch < 0.25 ? -0.08 : patch > 0.8 ? 0.06 : 0)));
    }
  }
  // Chips broken off the long edges.
  for (let y = top + 4; y < h - 6; y++) {
    for (const [x, inner, salt] of [[1, 2, 75], [w - 2, w - 3, 76]]) {
      if (noise(y >> 1, 1, salt) < 0.2) {
        c.clear(x, y);
        c.paint(inner, y, tint(stone, x === 1 ? -0.3 : -0.5));
      }
    }
  }

  let bottom = h - 3;
  const metal = METAL_COLORS[look.metal ?? 'iron'];
  top += 3;
  const end = Math.max(11, Math.min(20, Math.round((bottom - top) * 0.19)));

  const low = crack(c, 2, Math.round(h * 0.76), Math.round(w * 0.9), 3);
  if (look.kindPattern === 'glowingCracks') {
    const path = [
      ...crack(c, 2, Math.round(h * 0.2), Math.round(w * 0.55), 1),
      ...crack(c, w - 3, Math.round(h * 0.5), Math.round(w * 0.5), 2), ...low,
    ];
    // The light of the cracks colors the stone around them.
    for (const [x, y] of path) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.paint(x + dx, y + dy, mix(accent, stone, 0.35));
    for (const [x, y] of path) c.paint(x, y, tint(accent, 0.55));
  } else {
    for (const [x, y] of low) c.paint(x, y + 1, tint(stone, 0.25));
    for (const [x, y] of low) c.paint(x, y, tint(stone, -0.6));
  }

  if (look.kindPattern === 'glyphs') {
    const perRow = Math.max(2, Math.floor((w - 6) / 8));
    const left = Math.floor((w - (perRow * 8 - 3)) / 2);
    const rows = end >= 17 ? 2 : 1;
    [top + 1, bottom - rows * 8 - 1].forEach((y0, strip) => {
      for (let row = 0; row < rows; row++) {
        for (let i = 0; i < perRow; i++) {
          const art = GLYPHS[(i + row * 2 + strip * 3) % GLYPHS.length];
          // Carved: the lower right side of each cut catches the light.
          c.sprite(art, left + i * 8 + 1, y0 + row * 8 + 1, { x: tint(stone, 0.35) });
          c.sprite(art, left + i * 8, y0 + row * 8, { x: mix(tint(stone, -0.6), accent, 0.15) });
        }
      }
    });
    top += rows * 8 + 1;
    bottom -= rows * 8 + 1;
  } else if (look.kindPattern === 'mossy') {
    const moss = mix('#5c8a2e', accent, 0.12);
    for (let x = 1; x < w - 1; x++) {
      const start = 1 + cut(look, x);
      const hang = 4 + Math.round(noise(x >> 1, 2, 77) * 5 + noise(x >> 2, 3, 77) * (end - 9));
      const pile = 3 + Math.round(noise(x >> 1, 4, 77) * 5 + Math.abs(x / w - 0.5) * 8);
      for (let i = 0; i < hang; i++) c.paint(x, start + i, tint(moss, i < 2 ? 0.3 : i === hang - 1 ? -0.5 : (x + i) % 3 === 0 ? -0.25 : noise(x, i, 78) < 0.15 ? 0.35 : 0));
      for (let i = 0; i < pile; i++) c.paint(x, h - 2 - i, tint(moss, i === pile - 1 ? 0.3 : (x + i) % 3 === 0 ? -0.35 : -0.1));
    }
    // Tiny flowers.
    for (let x = 5; x < w - 4; x += 9) {
      c.paint(x, h - 5, tint(accent, 0.3));
      c.paint(x + 1, h - 5, accent);
    }
    top += end - 4;
    bottom -= 9;
  } else if (look.kindPattern === 'spirals') {
    // Old turning marks carved at both ends.
    const r = Math.min(6, Math.floor((w - 8) / 2), Math.floor(end / 2));
    const mid = Math.floor(w / 2);
    for (const [cy, turn] of [[top + r + 1, 1], [bottom - r - 1, -1]]) {
      for (let a = 0; a < Math.PI * 4.5; a += 0.1) {
        const radius = (r * a) / (Math.PI * 4.5);
        const x = Math.round(mid + Math.cos(a) * radius * turn);
        const y = Math.round(cy + Math.sin(a) * radius * turn);
        c.paint(x + 1, y + 1, tint(stone, 0.35));
        c.paint(x, y, mix(tint(stone, -0.6), accent, 0.3));
      }
    }
    top += r * 2 + 3;
    bottom -= r * 2 + 3;
  } else {
    // A carved groove frames the writing.
    for (const y of [top + 2, bottom - 3]) {
      for (let x = 4; x < w - 4; x++) {
        c.paint(x, y, tint(stone, -0.5));
        c.paint(x, y + 1, tint(stone, 0.3));
      }
    }
    top += 5;
    bottom -= 5;
  }
  if (look.metal && look.fittings !== 'clasp') {
    const taken = corners(c, metal, top, bottom + 1);
    top += taken;
    bottom -= taken;
  }
  bottom = extras(c, { ...look, color: stone }, top, bottom, metal);
  c.outline();
  return { grid: c.grid, area: { top: top + 2, bottom: h - bottom + 1, left: 4, right: 4 } };
}
