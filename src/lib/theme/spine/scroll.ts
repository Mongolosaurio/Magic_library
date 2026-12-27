// Scrolls of paper and of bamboo.
import { Canvas, noise, roundness, tint, type SpineDrawing, type SpineLook } from './canvas';

const INK = '#2b2420';
const PAPER = '#ecdcae';

// ---------- Bamboo ----------

function bambooBody(c: Canvas, look: SpineLook, cords: number[]) {
  const { color, accent, kindShape: shape, kindPattern: pattern } = look;
  // Slats side by side with nodes, tied with two cords.
  const slat = shape === 'wideSlats' ? 8 : 4;
  const tones = pattern === 'darkBamboo' ? ['#6b4a2b', '#5c3e22', '#50351d', '#634327'] : ['#d9bd75', '#c9aa5e', '#b8984c', '#cbb067'];
  for (let y = 1; y < c.height - 1; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      const n = Math.floor((x - 1) / slat);
      const at = (x - 1) % slat;
      let tone = tint(tones[n % tones.length], roundness(x - 1, c.width - 2, 0.5));
      if (at === slat - 1) tone = tint(tone, -0.35);
      if (at === 0) tone = tint(tone, 0.18);
      const node = (y + n * 5) % 22;
      if (node === 0) tone = tint(tone, -0.3);
      if (node === 1) tone = tint(tone, 0.25);
      c.set(x, y, tone);
    }
  }
  if (pattern === 'leaves') {
    // Sprigs of long leaves on a thin stem, above and below the tag.
    for (const [cx, cy] of [[0.5, 0.29], [0.35, 0.93]]) {
      const x = Math.round(c.width * cx);
      const y = Math.round(c.height * cy);
      for (let i = -7; i < 7; i++) c.paint(x + Math.round(i / 4), y - i, '#3c6b35');
      for (const [dx, dy, side] of [[0, -5, 1], [0, -2, -1], [0, 1, 1], [0, 4, -1]]) {
        for (let i = 1; i < 8; i++) {
          const ly = y + dy - Math.round(i / 3) + 2;
          if (i > 1 && i < 6) c.paint(x + dx + side * i, ly - 1, '#79b565');
          c.paint(x + dx + side * i, ly, '#4f8f45');
          if (i > 1 && i < 7) c.paint(x + dx + side * i, ly + 1, '#2f5a2c');
        }
      }
    }
  } else if (pattern === 'carved') {
    // A column of burnt marks on every slat.
    for (let x = 1; x < c.width - slat; x += slat) {
      for (let y = 4; y < c.height - 5; y += 5) {
        const n = noise(x, y, 81);
        const at = x + Math.floor(slat / 2) - 1;
        if (n < 0.75) c.rect(at, y, 2, 1, INK);
        if (n < 0.5) c.rect(at, y + 2, 1, 1, INK);
        if (n > 0.3) c.rect(at + 1, y + 1, 1, 2, INK);
      }
    }
  }
  for (const y of cords) {
    for (let x = 1; x < c.width - 1; x++) {
      c.paint(x, y, tint(color, 0.2));
      c.paint(x, y + 1, (x + y) % 3 ? color : tint(color, -0.3));
      c.paint(x, y + 2, tint(color, -0.4));
    }
  }
  if (pattern === 'redSeals') {
    // Square stamps of red wax ink, each a little different.
    for (const [at, shift] of [[0.07, -3], [0.24, 2], [0.9, -1]]) {
      const x = Math.round(c.width / 2) - 4 + shift;
      const y = Math.round(c.height * at);
      for (let j = 0; j < 8; j++) {
        for (let i = 0; i < 8; i++) {
          const rim = i === 0 || j === 0 || i === 7 || j === 7;
          const mark = i > 1 && i < 6 && j > 1 && j < 6 && noise(i >> 1, j, y) < 0.55;
          c.paint(x + i, y + j, rim || !mark ? (noise(x + i, y + j, 82) < 0.08 ? '#c9615a' : '#b02a24') : '#f3dcc0');
        }
      }
    }
  }
  if (pattern === 'crossedCords') {
    // A cross at each end, where the tag does not hide it, with a knot in the middle.
    for (const [from, to] of [[1, cords[0]], [cords[0] + 3, cords[0] + 3 + Math.round(c.height * 0.15)], [cords[1] + 3, c.height - 2]]) {
      for (let y = from; y <= to; y++) {
        const along = (y - from) / (to - from);
        for (const at of [1 + along * (c.width - 4), c.width - 3 - along * (c.width - 4)]) {
          const x = Math.round(at);
          c.paint(x, y, tint(color, 0.25));
          c.paint(x + 1, y, color);
          c.paint(x, y + 1, tint(color, -0.45));
        }
      }
      c.rect(Math.floor(c.width / 2) - 2, Math.round((from + to) / 2) - 1, 4, 3, tint(color, 0.1));
    }
  }
  if (shape === 'unrolled') {
    // The last slats hang loose, each lower and shorter than the one before.
    const loose = Math.max(2, Math.floor((c.width * 0.45) / slat));
    for (let i = 0; i < loose; i++) {
      const from = c.width - 1 - (i + 1) * slat;
      for (let y = 1; y < 2 + (loose - i) * 3; y++) for (let x = from; x < from + slat; x++) c.clear(x, y);
    }
    for (let y = cords[0]; y < cords[0] + 9; y++) c.paint(c.width - 3, y, tint(color, y % 2 ? 0.2 : -0.2));
  } else if (shape === 'capped') {
    for (const y0 of [1, c.height - 9]) {
      c.rect(1, y0, c.width - 2, 8, (x, y) => tint(accent, roundness(x - 1, c.width - 2) + (y === y0 || y === y0 + 7 ? -0.35 : y === y0 + 2 ? 0.25 : 0)));
    }
  }
}

// ---------- Paper ----------

/** Ink paintings on the rolled paper, in the open space above and below the tag. */
function painting(c: Canvas, look: SpineLook, top: number, bottom: number) {
  const { kindPattern: pattern, color } = look;
  const w = c.width;
  if (pattern === 'clouds') {
    for (const [cx, at, r] of [[0.3, 0.07, 5], [0.72, 0.17, 5], [0.3, 0.27, 4], [0.65, 0.88, 5], [0.28, 0.97, 4]]) {
      const x0 = w * cx;
      const y0 = top + (bottom - top) * at;
      for (let y = top; y <= bottom; y++) {
        for (let x = 3; x < w - 3; x++) {
          const puff = Math.min(Math.hypot(x - x0, y - y0), Math.hypot(x - x0 - r, y - y0 - 1) + 1.5, Math.hypot(x - x0 + r, y - y0 - 1) + 1.5);
          if (y > y0 + r * 0.6) continue;
          if (puff <= r) c.paint(x, y, puff > r - 1.2 ? tint(color, -0.1) : '#fbf5e0');
        }
      }
    }
  } else if (pattern === 'mountains') {
    for (const [base, high, ink, salt] of [[0.22, 18, '#b5ab94', 1], [0.27, 13, '#857e70', 3], [1, 14, '#857e70', 2], [1, 8, '#4d4842', 5]]) {
      const floor = Math.round(top + (bottom - top) * (base as number));
      for (let x = 3; x < w - 3; x++) {
        const peak = Math.abs(Math.sin(x / (w / 5) + (salt as number))) * (high as number);
        for (let y = Math.round(floor - peak); y <= floor; y++) {
          // Mist: the foot of each mountain fades into the paper.
          if (y > floor - 3 && (x + y) % 2) continue;
          c.paint(x, y, ink as string);
        }
      }
    }
    const sx = Math.round(w * 0.66);
    c.rect(sx - 1, top + 2, 4, 4, '#c8452f');
  } else if (pattern === 'waves') {
    for (let y = top; y <= bottom; y++) {
      for (let x = 3; x < w - 3; x++) {
        const row = Math.floor((y - top) / 5);
        const dx = ((x + (row % 2) * 5) % 10) - 5;
        const d = Math.round(Math.hypot(dx, 5 - ((y - top) % 5)));
        if (d === 5) c.paint(x, y, tint(color, -0.1));
        else if (d === 3) c.paint(x, y, tint(color, 0.35));
      }
    }
  } else if (pattern === 'blossoms') {
    // A branch of plum in flower, at the head and at the foot.
    for (const [at, side] of [[0.04, 1], [0.93, -1]]) {
      const y0 = Math.round(top + (bottom - top) * at) + 4;
      for (let i = 0; i < w - 8; i++) {
        const x = side > 0 ? 3 + i : w - 4 - i;
        const y = y0 + Math.round(i / 3 + Math.sin(i / 2.5));
        c.paint(x, y, '#5a3a24');
        c.paint(x, y + 1, '#7a5636');
        if (i % 6 === 2) {
          const fy = y + (i % 12 === 2 ? -3 : 4);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.paint(x + dx, fy + dy, dy > 0 ? '#c9486a' : '#e8708c');
          c.paint(x, fy, '#fff0b0');
        }
      }
    }
  } else if (pattern === 'calligraphy') {
    // Columns of brush marks: abstract, they are not real characters.
    for (let x = 5; x < w - 6; x += 6) {
      for (let y = top + 2; y < bottom - 4; y += 7) {
        const n = noise(x, y, 91);
        c.rect(x, y + 1, 4, 1, INK);
        if (n < 0.7) c.rect(x + 1, y, 1, 5, INK);
        if (n > 0.3) c.rect(x + 2, y + 3, 2, 1, INK);
        if (n > 0.55) c.rect(x + 3, y + 2, 1, 3, INK);
        if (n < 0.35) c.rect(x, y + 4, 4, 1, INK);
      }
    }
  }
}

function paperBody(c: Canvas, look: SpineLook, roller: number, tie: number) {
  const { color, accent, kindShape: shape } = look;
  // Rolled paper between two wooden rollers with knobs.
  for (let y = roller; y <= c.height - roller - 1; y++) {
    for (let x = 3; x < c.width - 3; x++) {
      c.set(x, y, tint(PAPER, roundness(x - 3, c.width - 6, 0.9) + (noise(x, y, 2) < 0.05 ? -0.06 : 0)));
    }
  }
  painting(c, look, roller + 1, c.height - roller - 2);
  if (shape === 'tapered') {
    // Rolled tighter at the ends than in the middle.
    for (let y = roller; y <= c.height - roller - 1; y++) {
      const end = Math.min(y - roller, c.height - roller - 1 - y);
      const cut = end < 4 ? 3 : end < 9 ? 2 : end < 15 ? 1 : 0;
      for (let i = 0; i < cut; i++) {
        c.clear(3 + i, y);
        c.clear(c.width - 4 - i, y);
      }
    }
  }
  const narrow = shape === 'tapered' ? 3 : 0;
  for (const y0 of [1, c.height - roller - 1]) {
    for (let y = y0; y < y0 + roller; y++) {
      for (let x = 1 + narrow; x < c.width - 1 - narrow; x++) {
        const knob = x < 4 + narrow || x > c.width - 5 - narrow;
        const base = knob ? accent : '#8a5a2e';
        c.set(x, y, tint(base, (y - y0) / roller < 0.4 ? 0.2 : -0.25));
      }
    }
  }
  if (shape === 'knobbed') {
    // Round turned ends, much wider than the wood between them.
    const wide = Math.max(6, Math.round(c.width * 0.26));
    for (const y0 of [1, c.height - roller - 1]) {
      for (let y = y0; y < y0 + roller; y++) {
        const at = (y - y0 + 0.5) / roller;
        const bulge = Math.round(Math.sin(at * Math.PI) * 2);
        for (let x = 0; x < wide; x++) {
          const inside = x >= 2 - bulge;
          for (const px of [1 + x, c.width - 2 - x]) {
            if (!inside) c.clear(px, y);
            else c.set(px, y, tint(accent, (x === wide - 1 ? -0.4 : 0) + (at < 0.35 ? 0.3 : at > 0.75 ? -0.3 : 0)));
          }
        }
        for (let x = 1 + wide; x < c.width - 1 - wide; x++) if (y === y0 || y === y0 + roller - 1) c.clear(x, y);
      }
    }
  }
  // A ribbon tied round the paper.
  for (let x = 3; x < c.width - 3; x++) {
    c.paint(x, tie, tint(color, 0.2));
    c.paint(x, tie + 1, color);
    c.paint(x, tie + 2, tint(color, -0.35));
  }
  if (shape === 'sealed') {
    // A round drop of wax over the ribbon, with its stamp.
    const r = 5;
    const mid = Math.floor(c.width / 2);
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y) + noise(x, y, 101) * 0.8;
        if (d <= r + 0.3) c.paint(mid + x, tie + 4 + y, tint('#b3202c', d > r - 1 ? -0.4 : x + y < -3 ? 0.35 : Math.abs(x) + Math.abs(y) === 2 ? -0.35 : 0));
      }
    }
  }
}

/** Patterns that need open paper: the tag leaves them some room above. */
const PICTURES = ['clouds', 'mountains', 'waves', 'calligraphy', 'leaves', 'carved', 'crossedCords', 'blossoms', 'redSeals'];

export function scroll(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { accent } = look;
  const bamboo = look.kind === 'bamboo';
  const roller = 6;
  const cords = [Math.round(c.height * 0.16), Math.round(c.height * 0.84)];
  const tie = Math.round(c.height * 0.78);
  if (bamboo) bambooBody(c, look, cords);
  else paperBody(c, look, roller, tie);

  // A paper tag for the title, hanging in the middle.
  let tagTop = bamboo ? cords[0] + 5 : roller + 5;
  if (look.kindPattern && PICTURES.includes(look.kindPattern)) tagTop += Math.round(c.height * (bamboo ? 0.16 : 0.17));
  const tagBottom = bamboo ? cords[1] - 3 : tie - 3;
  const left = Math.max(2, Math.floor(c.width * 0.18));
  for (let y = tagTop; y <= tagBottom; y++) {
    for (let x = left; x < c.width - left; x++) {
      const edge = y === tagTop || y === tagBottom || x === left || x === c.width - left - 1;
      c.set(x, y, edge ? accent : tint('#f7ecd0', x === left + 1 ? 0.3 : 0));
    }
  }
  // Its shadow on the paper below.
  for (let x = left + 1; x < c.width - left; x++) c.paint(x, tagBottom + 1, tint(c.get(x, tagBottom + 1), -0.35));
  c.outline();
  return {
    grid: c.grid,
    area: { top: tagTop + 2, bottom: c.height - tagBottom + 1, left: left + 2, right: left + 2, light: true },
  };
}
