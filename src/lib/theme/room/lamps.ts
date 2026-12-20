// Lamps hanging beside the bookcase, chain included.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import { gem, leaf, star } from './ornaments';

const WIDTH = 54;
/** The middle of a lamp. */
const MIDDLE = 27;

/** Big links from the top of the drawing down to row `to`, then a ring. */
function chain(grid: Grid, to: number, color: string, ring = true): void {
  const metal = tones(color);
  for (let y = 0; y <= to; y += 7) {
    rect(grid, MIDDLE - 3, y, 6, 6, metal.base);
    rect(grid, MIDDLE - 1, y + 2, 2, 2, '');
    dot(grid, MIDDLE - 3, y, metal.shine);
    rect(grid, MIDDLE - 3, y + 1, 1, 4, metal.light);
    rect(grid, MIDDLE - 2, y + 5, 5, 1, metal.dark);
    rect(grid, MIDDLE - 1, y + 6, 2, 1, metal.dark);
  }
  if (ring) {
    ellipse(grid, MIDDLE, to + 4, 4.5, 4, metal.base);
    ellipse(grid, MIDDLE, to + 4, 2, 1.7, '');
    dot(grid, MIDDLE - 3, to + 2, metal.shine);
  }
}

/** A brass lantern with three panes of warm glass, a candle burning inside. */
export function brassLantern(color: string): Grid {
  const grid = blank(WIDTH, 90);
  const brass = tones(color);
  chain(grid, 14, '#8a7a5a');

  // Roof, with a knob on top and little curls at the eaves.
  rect(grid, 23, 21, 8, 3, brass.light);
  rect(grid, 23, 21, 2, 3, brass.shine);
  polygon(grid, [[9, 37], [20, 24], [34, 24], [45, 37]], brass.base);
  polygon(grid, [[9, 37], [20, 24], [25, 24], [18, 37]], brass.light);
  polygon(grid, [[45, 37], [34, 24], [31, 24], [37, 37]], brass.dark);
  stroke(grid, [20, 25], [12, 35], brass.shine);
  for (const x of [24, 30]) stroke(grid, [x, 26], [x - 1, 35], brass.dark);
  rect(grid, 6, 36, 42, 4, brass.base);
  rect(grid, 6, 36, 42, 1, brass.shine);
  rect(grid, 6, 39, 42, 1, brass.dark);
  for (const x of [4, 48]) {
    ellipse(grid, x + 1, 38, 2.5, 2.5, brass.base);
    dot(grid, x + 1, 38, brass.dark);
  }

  // Glass: warm light, brightest round the flame in the middle.
  rect(grid, 11, 40, 32, 31, '#e8932a');
  ellipse(grid, 27, 58, 14, 13, '#ffb43c');
  ellipse(grid, 27, 59, 9, 9, '#ffd666');
  ellipse(grid, 27, 59, 4.5, 6, '#fff4c2');
  // The candle inside.
  rect(grid, 24, 62, 6, 9, '#f2e6c4');
  rect(grid, 24, 62, 2, 9, '#fffaf0');
  rect(grid, 28, 62, 2, 9, '#c9b48a');
  rect(grid, 27, 60, 1, 2, '#3a2a22');
  polygon(grid, [[27, 50], [29.5, 56], [27.5, 60], [25, 56]], '#ffffff');
  // The frame: three panes, a bar across, and glints on the glass.
  for (const x of [11, 40]) {
    rect(grid, x, 40, 3, 31, brass.dark);
    rect(grid, x, 40, 1, 31, brass.light);
  }
  for (const x of [19, 34]) {
    rect(grid, x, 40, 2, 31, brass.dark);
    rect(grid, x, 40, 1, 31, brass.base);
  }
  rect(grid, 11, 47, 32, 2, brass.dark);
  rect(grid, 11, 47, 32, 1, brass.base);
  for (const x of [15, 37]) {
    rect(grid, x, 50, 1, 4, '#fffbe6');
    dot(grid, x + 1, 50, '#fffbe6');
  }

  // Base, a cone underneath and a drop at its tip.
  rect(grid, 6, 71, 42, 4, brass.base);
  rect(grid, 6, 71, 42, 1, brass.shine);
  rect(grid, 6, 74, 42, 1, brass.dark);
  polygon(grid, [[12, 75], [42, 75], [34, 83], [20, 83]], brass.dark);
  polygon(grid, [[12, 75], [24, 75], [24, 83], [20, 83]], brass.base);
  rect(grid, 18, 76, 5, 1, brass.light);
  ellipse(grid, MIDDLE, 86.5, 3.5, 3.5, brass.base);
  dot(grid, MIDDLE - 2, 85, brass.shine);
  outline(grid, '#1a0e04');
  return grid;
}

/** A wooden lantern under a roof overgrown with leaves, lit green. */
export function leafLantern(color: string): Grid {
  const grid = blank(WIDTH, 90);
  const wood = tones(color);
  const green = tones('#6f9e3c');
  const moss = tones('#4f7a30');
  chain(grid, 7, '#7a7452');

  // Roof of planks, lit from the left, with moss along the eaves.
  polygon(grid, [[4, 36], [MIDDLE, 16], [50, 36]], wood.base);
  polygon(grid, [[4, 36], [MIDDLE, 16], [MIDDLE, 22], [13, 36]], wood.light);
  polygon(grid, [[50, 36], [MIDDLE, 16], [MIDDLE, 20], [43, 36]], wood.dark);
  for (const x of [15, 23, 31, 39]) stroke(grid, [MIDDLE, 18], [x, 35], wood.deep);
  stroke(grid, [26, 17], [8, 34], wood.shine);
  rect(grid, 5, 35, 44, 4, wood.dark);
  rect(grid, 5, 35, 44, 1, wood.shine);
  rect(grid, 5, 36, 44, 1, wood.base);
  for (const [x, w] of [[7, 5], [18, 8], [33, 6], [43, 4]]) {
    rect(grid, x, 35, w, 2, moss.base);
    rect(grid, x, 35, w - 2, 1, green.light);
    rect(grid, x + 1, 37, 2, 1, moss.dark);
  }

  // Glass with fireflies gathered in the middle.
  rect(grid, 13, 39, 28, 31, '#4f8f34');
  ellipse(grid, MIDDLE, 55, 13, 14, '#7cbc44');
  ellipse(grid, MIDDLE, 55, 9, 10, '#a8e05a');
  ellipse(grid, MIDDLE, 56, 5, 6, '#d8ff94');
  // Crossed twigs over it.
  for (const [from, to] of [[14, 39], [39, 14]]) {
    stroke(grid, [from, 39], [to, 69], wood.dark);
    stroke(grid, [from + 1, 39], [to + 1, 69], wood.base);
  }
  ellipse(grid, MIDDLE, 54, 3.5, 3.5, '#f0ffcc');
  for (const [x, y] of [[19, 47], [34, 50], [21, 62], [33, 63], [27, 45]]) {
    rect(grid, x, y, 2, 2, '#f0ffcc');
  }
  for (const x of [11, 39]) {
    rect(grid, x, 39, 4, 31, wood.base);
    rect(grid, x, 39, 1, 31, wood.light);
    rect(grid, x + 3, 39, 1, 31, wood.dark);
    dot(grid, x + 1, 51, wood.deep);
    rect(grid, x + 1, 52, 2, 1, wood.deep);
  }

  // Base.
  rect(grid, 7, 69, 40, 5, wood.base);
  rect(grid, 7, 69, 40, 1, wood.shine);
  rect(grid, 7, 73, 40, 1, wood.dark);
  for (const [x, w] of [[11, 9], [28, 12]]) rect(grid, x, 71, w, 1, wood.dark);
  rect(grid, 12, 74, 30, 3, wood.dark);
  // Creepers hanging underneath.
  for (const [x, end] of [[14, 86], [27, 83], [40, 88]]) {
    stroke(grid, [x, 77], [x, end - 1], moss.dark);
    leaf(grid, x - 3, 80, -1, green, 1.3);
    leaf(grid, x + 3, end - 3, 1, green, 1.3);
  }
  for (const [x, y, way] of [[17, 25, -1], [34, 21, 1], [9, 33, -1], [45, 32, 1], [22, 31, -1], [39, 27, 1], [28, 25, 1]] as const) {
    leaf(grid, x, y, way, green, 1.4);
  }
  for (const [x, y] of [[13, 29], [41, 32], [31, 31]]) rect(grid, x, y, 2, 2, '#f0d878');
  outline(grid, '#0f160a');
  return grid;
}

/** A silver lantern shaped as a star with eight points. */
export function starLantern(color: string): Grid {
  const grid = blank(WIDTH, 89);
  const silver = tones(color);
  const cy = 47;
  chain(grid, 14, color);
  const points = (long: number, short: number): Corner[] =>
    Array.from({ length: 16 }, (_, i) => {
      const angle = (i * Math.PI) / 8 - Math.PI / 2;
      const reach = i % 2 ? short : i % 4 ? long * 0.74 : long;
      return [MIDDLE + Math.cos(angle) * reach, cy + Math.sin(angle) * reach];
    });
  // A silver frame, then panes of blue glass, each split into a lit and a shaded half.
  polygon(grid, points(26, 13), silver.base);
  const [outer, glass] = [points(26, 13), points(22, 10.5)];
  for (let i = 0; i < 16; i++) {
    const next = (i + 1) % 16;
    polygon(grid, [[MIDDLE, cy], outer[i], outer[next]], i % 2 ? silver.light : silver.dark);
  }
  for (let i = 0; i < 16; i++) {
    const next = (i + 1) % 16;
    polygon(grid, [[MIDDLE, cy], glass[i], glass[next]], i % 2 ? '#86b2f4' : '#5a86d8');
  }
  ellipse(grid, MIDDLE, cy, 11, 11, '#9cc4ff');
  ellipse(grid, MIDDLE, cy, 8, 8, '#c8e0ff');
  ellipse(grid, MIDDLE, cy, 5, 5, '#f4faff');
  // Ribs to the long points, and the star that burns in the middle.
  for (const [x, y] of [[27, 23], [27, 71], [3, 47], [51, 47]] as Corner[]) {
    stroke(grid, [MIDDLE, cy], [x, y], silver.shine);
  }
  star(grid, MIDDLE, cy, 8, tones('#dfeaff'));
  ellipse(grid, MIDDLE + 0.5, cy + 0.5, 2.5, 2.5, '#ffffff');
  // Beads on the points.
  for (const [x, y] of [[27, 22], [2.5, 47], [51.5, 47], [27, 72], [13, 33], [41, 33], [13, 61], [41, 61]]) {
    ellipse(grid, x, y, 2, 2, silver.light);
    dot(grid, Math.floor(x) - 1, y - 1, '#ffffff');
  }
  // A little star dangling below.
  for (let y = 74; y < 79; y += 2) dot(grid, MIDDLE, y, silver.light);
  star(grid, MIDDLE, 82, 5, tones('#f0d878'));
  outline(grid, '#050813');
  return grid;
}

/** An iron bowl of fire hung from three chains. */
export function brazier(color: string): Grid {
  const grid = blank(WIDTH, 82);
  const iron = tones(color);
  chain(grid, 7, color);
  // Flames, from the outside in: tongues of different heights.
  polygon(grid, [[8, 57], [7, 46], [12, 35], [15, 43], [19, 32], [24, 19], [28, 30], [31, 38], [37, 27], [41, 38], [44, 33], [47, 47], [45, 57]], '#c9321a');
  polygon(grid, [[12, 57], [12, 48], [17, 41], [20, 46], [25, 28], [30, 39], [33, 45], [38, 36], [42, 47], [41, 57]], '#ff7a1e');
  polygon(grid, [[18, 57], [18, 51], [22, 47], [25, 37], [29, 46], [31, 51], [35, 45], [37, 52], [36, 57]], '#ffc83c');
  polygon(grid, [[22, 57], [24, 50], [26, 45], [29, 52], [32, 57]], '#fff3b0');
  for (const [x, y, hot] of [[16, 27, 1], [39, 20, 0], [33, 25, 1], [13, 20, 0], [44, 27, 1]]) {
    rect(grid, x, y, hot ? 2 : 1, hot ? 2 : 1, hot ? '#ffb040' : '#ff7a1e');
  }
  // The chains to the rim, link by link.
  for (const x of [5, 48]) {
    const start = MIDDLE + (x < MIDDLE ? -2 : 1);
    for (let step = 0; step <= 10; step++) {
      const at = [Math.round(start + ((x - start) * step) / 10), Math.round(16 + (38 * step) / 10)];
      rect(grid, at[0] - 1, at[1] - 1, 3, 3, iron.dark);
      rect(grid, at[0] - 1, at[1] - 1, 2, 2, step % 2 ? iron.light : iron.base);
      if (step % 2) dot(grid, at[0] - 1, at[1] - 1, iron.shine);
    }
  }
  // The bowl, with ribs, lit from the left and warmed by the fire.
  polygon(grid, [[3, 57], [51, 57], [47, 67], [40, 74], [14, 74], [7, 67]], iron.base);
  polygon(grid, [[3, 57], [17, 57], [20, 74], [14, 74], [7, 67]], iron.light);
  polygon(grid, [[51, 57], [40, 57], [35, 74], [40, 74], [47, 67]], iron.dark);
  for (const [top, bottom] of [[16, 20], [38, 34]]) stroke(grid, [top, 59], [bottom, 73], iron.deep);
  rect(grid, 2, 53, 50, 5, iron.light);
  rect(grid, 2, 53, 50, 1, '#ffb868');
  rect(grid, 2, 54, 50, 1, iron.shine);
  rect(grid, 2, 57, 50, 1, iron.dark);
  for (let x = 6; x < 50; x += 6) {
    rect(grid, x, 55, 2, 2, iron.deep);
    dot(grid, x, 55, iron.shine);
  }
  gem(grid, MIDDLE - 1, 65, tones('#e0402a'), 1.6);
  rect(grid, 20, 73, 14, 3, iron.dark);
  rect(grid, 20, 73, 14, 1, iron.light);
  polygon(grid, [[22, 76], [32, 76], [27, 82]], iron.base);
  outline(grid, '#0c0605');
  return grid;
}

/** A round lantern of red paper with a golden tassel. */
export function paperLantern(color: string): Grid {
  const grid = blank(WIDTH, 90);
  const paper = tones(color);
  const gold = tones('#e8b44a');
  const cy = 43;
  chain(grid, 7, '#8a6a3a');
  ellipse(grid, MIDDLE, cy, 25, 21, paper.dark);
  ellipse(grid, MIDDLE - 1, cy - 0.5, 23.5, 20, paper.base);
  ellipse(grid, MIDDLE - 2, cy - 1, 17, 15, paper.light);
  ellipse(grid, MIDDLE - 2, cy, 11, 11, '#f08a3c');
  // Ribs follow the round of the paper, each with light beside it.
  for (const reach of [8, 16, 22]) {
    for (let y = 24; y <= 62; y++) {
      const bend = Math.round(reach * Math.sqrt(Math.max(0, 1 - ((y + 0.5 - cy) / 21) ** 2)));
      dot(grid, MIDDLE - bend, y, paper.dark);
      dot(grid, MIDDLE - bend + 1, y, paper.shine);
      dot(grid, MIDDLE + bend - 1, y, paper.dark);
    }
  }
  for (const [x, y] of [[12, 32], [11, 34], [14, 30]]) rect(grid, x, y, 3, 2, paper.shine);
  // A golden coin with a square hole.
  ellipse(grid, MIDDLE, cy, 9.5, 9.5, gold.dark);
  ellipse(grid, MIDDLE - 0.5, cy - 0.5, 8.5, 8.5, gold.base);
  ellipse(grid, MIDDLE, cy, 6.5, 6.5, paper.dark);
  rect(grid, 24, 40, 6, 6, gold.light);
  rect(grid, 24, 40, 6, 1, gold.shine);
  rect(grid, 25, 41, 4, 4, paper.deep);
  for (const [x, y] of [[26, 35], [26, 49], [19, 42], [33, 42]]) rect(grid, x, y, 2, 2, gold.shine);
  rect(grid, 26, 15, 2, 3, '#8a6a3a');
  // Wooden caps with golden bands.
  for (const y of [18, 61]) {
    rect(grid, 15, y, 24, 7, '#5a2c1c');
    rect(grid, 15, y, 24, 1, '#8a4a30');
    rect(grid, 15, y + 2, 24, 2, gold.base);
    rect(grid, 15, y + 2, 24, 1, gold.shine);
    rect(grid, 15, y + 5, 24, 1, gold.dark);
  }
  // The tassel: a bead, a knot and threads.
  rect(grid, 26, 68, 2, 3, gold.dark);
  ellipse(grid, MIDDLE, 73, 4, 3, gold.base);
  dot(grid, 25, 71, gold.shine);
  rect(grid, 21, 76, 12, 2, gold.light);
  rect(grid, 21, 77, 12, 1, gold.dark);
  for (let x = 21; x < 33; x++) {
    rect(grid, x, 78, 1, 8 + ((x * 5) % 4), [paper.light, paper.base, gold.base][x % 3]);
  }
  outline(grid, '#2a0a06');
  return grid;
}

/** A floating crystal inside a golden ring. */
export function floatingCrystal(color: string): Grid {
  const grid = blank(WIDTH, 90);
  const ice = tones(color);
  const gold = tones('#e0b84f');
  chain(grid, 7, '#e0b84f', false);
  /** The back or the front half of the ring. */
  const ring = (front: boolean) => {
    for (let y = 40; y < 61; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const out = ((x + 0.5 - MIDDLE) / 26) ** 2 + ((y + 0.5 - 50) / 9) ** 2;
        const inside = ((x + 0.5 - MIDDLE) / 22.5) ** 2 + ((y + 0.5 - 50) / 5.8) ** 2;
        if (out > 1 || inside <= 1 || y >= 50 !== front) continue;
        // A bright edge where the light falls on the front.
        dot(grid, x, y, !front ? gold.dark : inside < 1.25 ? gold.shine : out > 0.88 ? gold.base : gold.light);
      }
    }
  };
  // Holder: a small crown.
  polygon(grid, [[16, 26], [18, 15], [23, 22], [27, 13], [31, 22], [36, 15], [38, 26]], gold.base);
  polygon(grid, [[16, 26], [18, 15], [23, 22], [24, 26]], gold.light);
  rect(grid, 17, 24, 20, 4, gold.light);
  rect(grid, 17, 24, 20, 1, gold.shine);
  rect(grid, 17, 27, 20, 1, gold.dark);
  for (const x of [21, 27, 33]) rect(grid, x - 1, 25, 2, 2, ice.base);
  ring(false);
  // The crystal, cut in facets.
  polygon(grid, [[27, 29], [40, 46], [37, 56], [27, 75], [17, 56], [14, 46]], ice.base);
  polygon(grid, [[27, 29], [14, 46], [22, 47]], ice.shine);
  polygon(grid, [[27, 29], [22, 47], [32, 47]], ice.light);
  polygon(grid, [[27, 29], [32, 47], [40, 46]], ice.base);
  polygon(grid, [[14, 46], [22, 47], [27, 75], [17, 56]], ice.light);
  polygon(grid, [[40, 46], [32, 47], [27, 75], [37, 56]], ice.dark);
  stroke(grid, [26, 31], [17, 44], '#ffffff');
  stroke(grid, [22, 48], [26, 70], ice.shine);
  stroke(grid, [32, 48], [28, 70], tones(ice.dark).dark);
  // The light at its heart.
  ellipse(grid, MIDDLE, 48, 5, 6.5, '#c8fff0');
  ellipse(grid, MIDDLE, 48, 3, 4.5, '#fffbe0');
  ring(true);
  for (const x of [8, 26, 44]) gem(grid, x, x === 26 ? 57 : 54, tones('#4fa88c'));
  // Shards and sparks drifting around it, and a drop below.
  for (const [x, y, size] of [[6, 35, 1.3], [46, 69, 1.4], [46, 33, 1], [8, 66, 1]]) gem(grid, x, y, ice, size);
  for (const [x, y] of [[13, 75], [42, 41]]) star(grid, x, y, 3, tones('#fff3b0'));
  rect(grid, MIDDLE, 77, 1, 3, gold.dark);
  gem(grid, MIDDLE - 1, 84, ice, 1.2);
  outline(grid, '#08303a');
  return grid;
}
