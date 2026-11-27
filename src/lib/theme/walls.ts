// Background walls: 32 x 32 drawings that repeat in every direction. Pixels left
// empty show the background color of the theme.
import { blank, type Grid } from '../paint/art';
import { line, paint, rectangle, type Point } from '../paint/tools';

const SIDE = 32;
/** Keeps a point inside the drawing by wrapping it to the other side. */
const wrap = (points: Point[]): Point[] =>
  points.map(({ x, y }) => ({ x: ((x % SIDE) + SIDE) % SIDE, y: ((y % SIDE) + SIDE) % SIDE }));
const dots = (...pairs: [number, number][]): Point[] => pairs.map(([x, y]) => ({ x, y }));

/** From a text drawing; characters without a color stay empty. */
export function fromText(art: string[], colors: Record<string, string>): Grid {
  const cells = art.flatMap((text) => [...text].map((char) => colors[char] ?? ''));
  return { width: art[0].length, height: art.length, cells };
}

/** Rough rock with cracks, a few coins and glowing embers. */
export function cave(): Grid {
  let grid = blank(SIDE, SIDE);
  const cracks: [number, number, number, number][] = [
    [0, 3, 9, 6], [9, 6, 14, 1], [14, 1, 24, 4], [24, 4, 31, 3], [9, 6, 7, 15], [7, 15, 0, 18],
    [7, 15, 17, 19], [17, 19, 24, 4], [17, 19, 15, 28], [15, 28, 5, 31], [15, 28, 27, 25],
    [27, 25, 31, 18], [31, 18, 17, 19],
  ];
  for (const [x1, y1, x2, y2] of cracks) {
    const crack = line({ x: x1, y: y1 }, { x: x2, y: y2 });
    grid = paint(grid, crack, '#0d0807');
    grid = paint(grid, wrap(crack.map(({ x, y }) => ({ x, y: y + 1 }))), '#2c1d19');
  }
  grid = paint(grid, dots([3, 10], [4, 10], [12, 12], [22, 12], [23, 13], [28, 9], [4, 24], [22, 30], [11, 23]), '#241714');
  grid = paint(grid, dots([21, 22], [22, 22], [21, 23], [11, 9]), '#8a6420');
  grid = paint(grid, dots([21, 21], [12, 9]), '#d9a838');
  return paint(grid, dots([26, 14], [3, 28]), '#b8421c');
}

/** Paper lattice windows between dark posts, with bamboo leaves in ink. */
export function lattice(): Grid {
  let grid = blank(SIDE, SIDE);
  const wood = '#2a1710';
  for (const x of [0, 1]) grid = paint(grid, line({ x, y: 0 }, { x, y: SIDE - 1 }), wood);
  for (const y of [0, 1]) grid = paint(grid, line({ x: 0, y }, { x: SIDE - 1, y }), wood);
  grid = paint(grid, rectangle({ x: 7, y: 7 }, { x: 26, y: 26 }), wood);
  grid = paint(grid, rectangle({ x: 12, y: 12 }, { x: 21, y: 21 }), wood);
  for (const [a, b] of [[2, 7], [26, 31]]) {
    for (const at of [12, 21]) {
      grid = paint(grid, line({ x: a, y: at }, { x: b, y: at }), wood);
      grid = paint(grid, line({ x: at, y: a }, { x: at, y: b }), wood);
    }
  }
  const leaves = [
    ...line({ x: 13, y: 19 }, { x: 17, y: 15 }), ...line({ x: 15, y: 19 }, { x: 19, y: 17 }),
    ...line({ x: 16, y: 16 }, { x: 15, y: 13 }),
  ];
  return paint(grid, leaves, '#454a38');
}

/** Rolling clouds with specks of golden light. */
export function clouds(): Grid {
  let grid = blank(SIDE, SIDE);
  const cloud = (x: number, y: number) => {
    const rows: [number, number, number][] = [[0, 4, 8], [1, 2, 11], [2, 0, 14], [3, 1, 13]];
    for (const [dy, from, to] of rows) {
      const color = dy === 3 ? '#2f5f7e' : dy === 0 ? '#5d90ab' : '#427694';
      grid = paint(grid, wrap(line({ x: x + from, y: y + dy }, { x: x + to, y: y + dy })), color);
    }
  };
  cloud(2, 5);
  cloud(20, 20);
  grid = paint(grid, dots([24, 6], [23, 7], [24, 7], [25, 7], [24, 8], [7, 24]), '#d8bd6a');
  return paint(grid, dots([14, 15], [30, 13], [12, 29]), '#6f9fb4');
}
