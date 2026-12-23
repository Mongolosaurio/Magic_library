// The arcane circle: a ring of symbols turns behind the head of the book, and another one
// lies on the shelf around its foot, passing in front of it.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';

/**
 * How many pictures one turn takes. In one turn the ring moves on by one symbol: with this
 * many, never by more than a pixel from one picture to the next.
 */
const CIRCLE_FRAMES = 36;
const SYMBOLS = 8;

/** Small symbols between the two lines of the ring. All alike, so that the turn has no jump. */
const SYMBOL = ['.x.', 'x.x', '.x.'];

export function circleFrames(w: number, h: number, side: number, rise: number, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const W = w + side * 2;
  const H = h + rise;
  const mid = (w - 1) / 2;
  const r = w / 2 + side - 1;
  const back: Grid[] = [];
  const front: Grid[] = [];
  for (let f = 0; f < CIRCLE_FRAMES; f++) {
    const turn = f / CIRCLE_FRAMES;
    const behind = blank(W, H);
    const over = blank(W, H);
    const set = (grid: Grid, x: number, y: number, tone: string) => {
      const [px, py] = [Math.round(x + side), Math.round(y) + rise];
      if (px >= 0 && py >= 0 && px < W && py < H) grid.cells[py * W + px] = tone;
    };
    /** Goes around a ring; `put` draws each point. */
    const ring = (radius: number, put: (cos: number, sin: number) => void) => {
      const points = Math.ceil(radius * 8);
      for (let i = 0; i < points; i++) {
        const a = (i / points) * Math.PI * 2;
        put(Math.cos(a) * radius, Math.sin(a) * radius);
      }
    };
    // Behind the head: two lines, a star of eight points and the symbols between.
    const cy = r - rise + 1;
    ring(r + 1, (x, y) => (Math.round(x) + Math.round(y)) % 2 && set(behind, mid + x, cy + y, tones.edge));
    ring(r - 6, (x, y) => set(behind, mid + x, cy + y, tones.body));
    ring(r - 7, (x, y) => set(behind, mid + x, cy + y, tones.edge));
    ring(r, (x, y) => set(behind, mid + x, cy + y, y < 0 ? tones.bright : tones.glow));
    for (let i = 0; i < SYMBOLS; i++) {
      const a = ((i + turn) / SYMBOLS) * Math.PI * 2;
      const [x, y] = [mid + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)];
      // They light up as they pass over the top.
      const lit = Math.sin(a) < -0.6;
      SYMBOL.forEach((line, j) => [...line].forEach((char, k) => {
        if (char === 'x') set(behind, Math.round(x) + k - 1, Math.round(y) + j - 1, lit ? '#ffffff' : tones.bright);
        else if (lit) set(behind, Math.round(x) + k - 1, Math.round(y) + j - 1, tones.glow);
      }));
      // A short ray between each two symbols, outside the ring.
      const b = a + Math.PI / SYMBOLS;
      for (let d = r - 5; d < r; d++) set(behind, mid + Math.cos(b) * d, cy + Math.sin(b) * d, tones.glow);
    }
    // On the shelf: the same circle seen from the front, so its near half covers the foot.
    const flat = 0.26;
    const low = h - 2 - r * flat;
    const lay = (x: number, y: number, tone: string) => set(y > 0 ? over : behind, mid + x, low + y * flat, tone);
    ring(r - 5, (x, y) => lay(x, y, y > 0 ? tones.body : tones.edge));
    ring(r, (x, y) => {
      lay(x, y, y > 0 ? tones.bright : tones.body);
      if (y > 0) set(over, mid + x, low + y * flat + 1, tones.edge);
    });
    for (let i = 0; i < SYMBOLS; i++) {
      const a = ((i - turn) / SYMBOLS) * Math.PI * 2;
      const [x, y] = [Math.cos(a) * (r - 2.5), Math.sin(a) * (r - 2.5)];
      for (const dx of [-1, 0, 1]) lay(x + dx, y, dx ? tones.bright : '#ffffff');
    }
    // Motes of light rise from the circle up both sides.
    for (let i = 0; i < 8; i++) {
      const life = (turn + i / 8) % 1;
      const x = i % 2 ? -3 - (i % 3) * 2 : w + 2 + (i % 3) * 2;
      set(behind, x, low - 4 - life * h * 0.42, life < 0.35 ? tones.core : life < 0.7 ? tones.bright : tones.body);
    }
    back.push(behind);
    front.push(over);
  }
  return { back, front };
}
