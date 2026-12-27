// Grimoires: dark leather with metal edges, a gem and a lock.
import {
  Canvas, corners, extras, headband, leather, METAL_COLORS, noise, OUTLINE, roundness, tint,
  type SpineDrawing, type SpineLook,
} from './canvas';

/** How many rows the shape takes from the top of the book. */
const CREST = { spiked: 8, crowned: 12 } as const;

/** Cuts the top of the book into spikes or a crown of metal. */
function crest(c: Canvas, shape: keyof typeof CREST, metal: string, accent: string) {
  const high = CREST[shape];
  const points = shape === 'crowned' ? 3 : Math.max(4, Math.round(c.width / 8));
  const wide = (c.width - 2) / points;
  for (let x = 1; x < c.width - 1; x++) {
    // 0 in the middle of a point, 1 in the valley between two.
    const away = Math.abs((((x - 0.5) / wide) % 1) - 0.5) * 2;
    const start = shape === 'crowned' ? 1 + Math.round(away * 8) : 1 + Math.round(away * (high - 1));
    for (let y = 1; y <= high; y++) {
      if (y < start) c.clear(x, y);
      else c.set(x, y, tint(metal, roundness(x, c.width) + (y === start ? 0.3 : y === high ? -0.35 : 0)));
    }
  }
  if (shape === 'crowned') {
    for (let i = 0; i < points; i++) {
      const x = Math.round(1 + wide * (i + 0.5) - 0.5);
      c.rect(x, high - 4, 2, 3, accent);
      c.set(x, high - 4, '#ffffff');
    }
  }
}

/** Curved claws that hold the book from both edges. */
function claws(c: Canvas, metal: string, top: number, bottom: number) {
  const long = Math.max(4, Math.round(c.width * 0.2));
  for (const y of [top + 2, top + 8, bottom - 12, bottom - 6]) {
    for (let i = 0; i < long; i++) {
      const drop = Math.round((i / long) ** 2 * 4);
      const thick = i < long / 2 ? 3 : i < long - 1 ? 2 : 1;
      for (let j = 0; j < thick; j++) {
        c.paint(1 + i, y + drop + j, tint(metal, 0.3 - j * 0.28));
        c.paint(c.width - 2 - i, y + drop + j, tint(metal, 0.1 - j * 0.28));
      }
      c.paint(1 + i, y + drop + thick, OUTLINE);
      c.paint(c.width - 2 - i, y + drop + thick, OUTLINE);
    }
  }
}

function thorns(c: Canvas, accent: string, top: number, bottom: number) {
  for (let y = top; y <= bottom; y++) {
    for (const side of [1, -1]) {
      const edge = side === 1 ? 3 : c.width - 4;
      const x = edge + Math.round(Math.sin(y / 5 + (side === 1 ? 0 : 2)));
      c.paint(x, y, tint(accent, -0.2));
      if (y % 6 === (side === 1 ? 0 : 3)) {
        c.paint(x + side, y, accent);
        c.paint(x + side * 2, y - 1, tint(accent, 0.3));
      }
    }
  }
}

/** Stars joined by faint lines, zigzagging down the leather. */
function constellations(c: Canvas, accent: string, top: number, bottom: number) {
  const stars: [number, number][] = [];
  for (let y = top + 3, i = 0; y < bottom - 1; y += 9, i++) {
    stars.push([4 + Math.round(noise(i, 1, 21) * (c.width - 9)), y + Math.round(noise(i, 2, 21) * 3)]);
  }
  stars.forEach(([x, y], i) => {
    const next = stars[i + 1];
    if (!next || i % 4 === 3) return;
    const steps = next[1] - y;
    for (let s = 0; s <= steps; s += 2) {
      c.paint(Math.round(x + ((next[0] - x) * s) / steps), y + s, tint(accent, -0.45));
    }
  });
  for (const [x, y] of stars) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.paint(x + dx, y + dy, accent);
    c.paint(x, y, '#ffffff');
  }
}

/** A row of moons down the leather, from new to full and back. */
function moonPhases(c: Canvas, accent: string, top: number, bottom: number) {
  const mid = Math.floor(c.width / 2);
  const shadows = [0.45, 0.9, 1.5, 0, -1.5, -0.9, -0.45];
  for (let y = top + 3, i = 0; y < bottom - 2; y += 9, i++) {
    const shadow = shadows[i % shadows.length];
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) > 3.3) continue;
        const dark = shadow !== 0 && Math.hypot(dx - shadow * 3, dy) <= 3.3;
        c.paint(mid + dx, y + dy, dark ? tint(accent, -0.65) : tint(accent, dx + dy < -2 ? 0.45 : 0.05));
      }
    }
  }
}

/** An open eye, wider than tall: metal lids, a round iris and a slit pupil. */
function eye(c: Canvas, mid: number, cy: number, half: number, r: number, metal: string, accent: string) {
  const iris = Math.max(2, r - 3);
  for (let x = -half; x <= half; x++) {
    const open = (1 - (x / half) ** 2) * (r - 1);
    for (let y = -r; y <= r; y++) {
      const away = Math.abs(y) - open;
      if (away > 1.2) continue;
      const d = Math.hypot(x, y);
      const color = away > -0.5 ? tint(metal, y < 0 ? 0.25 : -0.3)
        : d > iris + 0.5 ? '#f3ead2'
        : x === 0 && Math.abs(y) < iris ? OUTLINE
        : d > iris - 0.6 ? tint(accent, -0.55) : tint(accent, -0.1);
      c.set(mid + x, cy + y, color);
    }
  }
  c.set(mid + 1, cy - 1, '#ffffff');
}

/** The round ornament near the top: a gem, a ring of runes or an eye. */
function ornament(c: Canvas, look: SpineLook, cy: number, r: number, metal: string) {
  const { accent } = look;
  const mid = Math.floor(c.width / 2);
  if (look.kindPattern === 'eye') return eye(c, mid, cy, Math.min(mid - 3, r * 2), r, metal, accent);
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = x * x + y * y;
      if (d > r * r) continue;
      const rim = d >= (r - 1) * (r - 1);
      let color = rim ? tint(metal, -0.2) : tint(accent, -0.3 + (x + y < -r / 2 ? 0.5 : 0));
      if (look.kindPattern === 'runicCircle' && !rim) color = x === 0 || y === 0 || Math.abs(x) === Math.abs(y) ? tint(accent, 0.3) : tint(look.color, -0.6);
      if (look.kindPattern === 'runicCircle' && rim) color = (x + y * 3) % 2 ? accent : tint(accent, -0.4);
      c.set(mid + x, cy + y, color);
    }
  }
  if (look.kindPattern !== 'runicCircle') c.set(mid - 1, cy - 1, '#ffffff');
}

export function grimoire(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { color, accent } = look;
  const shape = look.kindShape;
  const metal = METAL_COLORS[look.metal ?? 'gold'];
  leather(c, tint(color, -0.12));
  let top = 1;
  if (shape === 'spiked' || shape === 'crowned') {
    crest(c, shape, metal, accent);
    top += CREST[shape];
  }
  headband(c, top, accent, color);
  top += 2;
  let bottom = c.height - 2;
  top += corners(c, metal, top, bottom + 1) + 1;
  bottom -= 6;
  if (look.kindPattern === 'constellations') constellations(c, accent, top, bottom);
  if (look.kindPattern === 'moonPhases') moonPhases(c, accent, top, bottom);
  // A frame of metal down both edges.
  for (let y = top; y <= bottom; y++) {
    c.paint(1, y, tint(metal, 0.25));
    c.paint(c.width - 2, y, tint(metal, -0.35));
  }
  if (look.kindPattern === 'thorns') thorns(c, accent, top, bottom);
  if (shape === 'clawed') claws(c, metal, top, bottom);

  const mid = Math.floor(c.width / 2);
  const r = Math.max(3, Math.min(5, Math.floor((c.width - 8) / 4)));
  // Ring and eye are drawn a little bigger, to be recognised.
  const big = look.kindPattern === 'runicCircle' || look.kindPattern === 'eye' ? 2 : 0;
  ornament(c, look, top + r + big + 1, r + big, metal);
  const lock = bottom - 12;
  c.rect(mid - 4, lock, 9, 11, tint(metal, -0.25));
  c.rect(mid - 3, lock + 1, 7, 9, (x) => tint(metal, roundness(x - mid + 3, 7) + 0.05));
  c.rect(mid, lock + 3, 1, 2, OUTLINE);
  c.rect(mid - 1, lock + 5, 3, 3, OUTLINE);

  top += (r + big) * 2 + 4;
  bottom = extras(c, look, top, bottom - 15, metal);
  c.outline();
  return { grid: c.grid, area: { top: top + 2, bottom: c.height - bottom + 1, left: 4, right: 4 } };
}
