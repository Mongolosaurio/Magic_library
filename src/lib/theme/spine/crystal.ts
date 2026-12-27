// Crystal books: cut like a gem, with flat facets and light inside.
import { glowTones, mix } from '../../paint/color';
import { Canvas, corners, extras, METAL_COLORS, noise, OUTLINE, tint, type SpineDrawing, type SpineLook } from './canvas';

const CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Where the crystal starts at each column. */
function cut(look: SpineLook, x: number): number {
  const w = look.width;
  switch (look.kindShape) {
    case 'pointed':
      return 1 + Math.round(Math.abs((x - (w - 1) / 2) / ((w - 3) / 2)) * 13);
    case 'cluster': {
      // Three points side by side, the middle one tallest.
      const points = [[0.2, 6, 0.24], [0.53, 0, 0.27], [0.85, 8, 0.2]];
      return 1 + Math.round(Math.min(14, ...points.map(([at, start, half]) => start + (Math.abs((x - 1) / (w - 3) - at) / half) * 8)));
    }
    case 'framed':
      return 1;
    default:
      return 1 + Math.max(0, 5 - Math.min(x - 1, w - 2 - x));
  }
}

export function crystal(look: SpineLook): SpineDrawing {
  const { color, accent } = look;
  const c = new Canvas(look.width, look.height);
  const { width: w, height: h } = c;
  const glass = glowTones(color);
  const kindPattern = look.kindPattern ?? 'clear';
  const framed = look.kindShape === 'framed';
  const mid = (w - 1) / 2;
  let top = 1;
  // Long flat facets: each one has one light, and they meet in bright edges.
  const edges = [0.2, 0.42, 0.74].map((at) => Math.round(1 + at * (w - 3)));
  const lights = [0.12, 0.36, 0.02, -0.28];
  for (let x = 1; x < w - 1; x++) {
    const start = cut(look, x);
    top = Math.max(top, start);
    const facet = edges.filter((edge) => x >= edge).length;
    for (let y = start; y < h - 1; y++) {
      const crown = y < start + 4;
      let light = crown ? (x < mid ? 0.55 : 0.2) : lights[facet] + (edges.includes(x) ? 0.2 : 0);
      // The foot is cut too: facets change their light below a slanted line.
      if (y > h - 9 + Math.round(Math.abs(x - mid) * 0.3)) light -= 0.24;
      // Slanted reflections across the glass.
      const slant = (x + y * 0.55 + 300) % 46;
      if (slant < 4 || (slant > 7 && slant < 9)) light += 0.16;
      c.set(x, y, tint(glass.body, light));
    }
  }
  let bottom = h - 4;
  const metal = METAL_COLORS[look.metal ?? 'silver'];
  if (framed) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const d = Math.min(x - 1, y - 1, w - 2 - x, h - 2 - y);
        if (d < 3) c.set(x, y, tint(metal, d === 1 ? 0.1 : (d === 0) === (x < w / 2 && y < h - 5) ? 0.4 : -0.35));
      }
    }
    for (const y of [8, h - 9]) for (const x of [2, w - 3]) c.paint(x, y, tint(metal, 0.7));
    top = 4;
    bottom -= 2;
  }
  /** Paints inside the crystal, never over its frame. */
  const inside = (x: number, y: number, tone: string) => {
    if (!framed || (x > 3 && x < w - 4 && y > 3 && y < h - 4)) c.paint(x, y, tone);
  };
  const end = Math.max(9, Math.min(18, Math.round((bottom - top) * 0.17)));

  if (kindPattern === 'innerLight') {
    // Light at the foot that fades upwards through the crystal.
    const shine = glowTones(accent);
    for (let y = top; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const d = Math.hypot((x - mid) / (w * 0.42), (y - (h - end * 0.7)) / (end * 1.5));
        const dots = (x + y) % 2 === 0;
        if (d < 0.22 || (d < 0.42 && dots)) inside(x, y, shine.core);
        else if (d < 0.62) inside(x, y, shine.bright);
        else if (d < 0.8 || (d < 1.15 && dots)) inside(x, y, shine.glow);
      }
    }
    top += 4;
    bottom -= end + 2;
  } else if (kindPattern === 'frozenStars') {
    for (let y = top + 2, i = 0; y < h - 5; y += 6, i++) {
      const x = 5 + Math.round(noise(i, 1, 81) * (w - 11));
      const big = y < top + end || y > bottom - end;
      for (const [dx, dy] of CROSS) {
        if (big) inside(x + dx * 2, y + dy * 2, tint(accent, 0.1));
        inside(x + dx, y + dy, big ? tint(accent, 0.5) : mix(accent, glass.body, 0.3));
      }
      inside(x, y, '#ffffff');
    }
    top += end;
    bottom -= end;
  } else if (kindPattern === 'bubbles') {
    // Air caught in the glass: round bubbles, more and bigger towards the ends.
    for (let y = top + 4, i = 0; y < h - 7; y += 7, i++) {
      const near = y < top + end || y > bottom - end;
      const r = near ? 2 + Math.round(noise(i, 3, 85)) : 1;
      const x = 4 + r + Math.round(noise(i, 1, 85) * Math.max(0, w - 9 - r * 2));
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.3) continue;
          if (d > r - 0.8) inside(x + dx, y + dy, tint(accent, dx + dy < 0 ? 0.5 : -0.1));
        }
      }
      inside(x - (r > 1 ? 1 : 0), y - (r > 1 ? 1 : 0), '#ffffff');
    }
    top += end;
    bottom -= end;
  } else if (kindPattern === 'veins') {
    // Threads of the second color that branch down through the crystal.
    for (const [from, salt] of [[0.22, 82], [0.6, 83], [0.86, 84]]) {
      let x = w * from;
      for (let y = top - 2; y < h - 3; y++) {
        x = Math.max(3, Math.min(w - 4, x + (noise(y >> 2, 1, salt) - 0.5) * 2.2));
        const at = Math.round(x);
        inside(at + 1, y, tint(glass.body, -0.4));
        inside(at, y, tint(accent, noise(y, 2, salt) < 0.2 ? 0.7 : 0.1));
        if (y % 13 === salt % 13) for (let j = 1; j < 5; j++) inside(at + (salt % 2 ? j : -j), y + j, tint(accent, -0.15));
      }
    }
    top += 6;
    bottom -= 6;
  } else {
    // Only the cut of the stone, with two sparkles on its edges.
    for (const [x, y] of [[edges[0], top + 5], [edges[1], h - 12]]) {
      inside(x, y, '#ffffff');
      for (const [dx, dy] of CROSS) {
        inside(x + dx, y + dy, '#ffffff');
        inside(x + dx * 2, y + dy * 2, glass.bright);
      }
    }
    top += 9;
    bottom -= 11;
  }

  if (look.metal && look.fittings !== 'clasp') {
    const taken = corners(c, metal, top, bottom + 1);
    top += taken;
    bottom -= taken;
  }
  bottom = extras(c, look, top, bottom, metal);
  c.outline(mix(OUTLINE, glass.outline, 0.5));
  const inset = framed ? 5 : 4;
  return { grid: c.grid, area: { top: top + 1, bottom: h - bottom + 1, left: inset, right: inset } };
}
