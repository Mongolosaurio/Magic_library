// The candles of each theme: one fixed to the wall and a small one for the table.
// Each has two drawings of the flame, shown in turns.
import { blank, type Grid } from '../../paint/art';
import { tones, type Tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke } from '../../paint/shapes';
import { gem, leaf, star } from './ornaments';

export type Frame = 0 | 1;

export interface CandleDesign {
  /** Hung on the wall beside the bookcase. */
  wall: (frame: Frame) => Grid;
  /** Standing on the table. */
  table: (frame: Frame) => Grid;
  /** Color of the light around the flames. */
  glow: string;
}

/** The colors of a flame, from the outside in. */
type Fire = [string, string, string];

/** A flame `tall` pixels high standing on x, y. In the second drawing its tip leans. */
function flame(
  grid: Grid,
  x: number,
  y: number,
  tall: number,
  half: number,
  [outer, inner, heart]: Fire,
  frame: Frame,
): void {
  const lean = frame * half * 0.6;
  const drop = (size: number, color: string) =>
    polygon(
      grid,
      [
        [x + lean * size, y - tall * size - frame * 0.5],
        [x + half * size, y - tall * size * 0.4],
        [x + half * size * 0.7, y - tall * size * 0.1],
        [x, y],
        [x - half * size * 0.7, y - tall * size * 0.1],
        [x - half * size, y - tall * size * 0.4],
      ],
      color,
    );
  drop(1, outer);
  drop(0.65, inner);
  ellipse(grid, x, y - tall * 0.2, Math.max(0.6, half * 0.35), Math.max(0.9, tall * 0.14), heart);
}

/** A stick of wax from row `top` down, with its wick. */
function stick(grid: Grid, x: number, top: number, w: number, h: number, wax: Tones): void {
  rect(grid, x, top, w, h, wax.base);
  rect(grid, x, top, Math.ceil(w / 4), h, wax.shine);
  rect(grid, x + w - Math.ceil(w / 4), top, Math.ceil(w / 4), h, wax.dark);
  rect(grid, x - 1, top, 2, 3, wax.light);
  rect(grid, x, top, w, 1, wax.shine);
  rect(grid, x + Math.floor(w / 2), top - 2, 1, 2, '#3a2a22');
}

// Wizard tower: a brass candelabrum, and a holder with a handle.

const ordinary: Fire = ['#ff8a2a', '#ffd75e', '#fff6cc'];
const ivory = tones('#eadfc0');

function candelabrum(frame: Frame): Grid {
  const grid = blank(46, 67);
  const brass = tones('#c9962c');
  // The plate fixed to the wall.
  ellipse(grid, 23, 51, 7.5, 13.5, brass.dark);
  ellipse(grid, 22.5, 50, 5.5, 11, brass.base);
  ellipse(grid, 21.5, 47, 2.5, 6, brass.light);
  // The two curving arms.
  for (const [from, middle, to] of [[6, 10, 21], [39, 35, 25]]) {
    for (const [dy, color] of [[0, brass.shine], [1, brass.light], [2, brass.base], [3, brass.dark]] as const) {
      stroke(grid, [from, 40 + dy], [middle, 49 + dy], color);
      stroke(grid, [middle, 49 + dy], [to, 51 + dy], color);
    }
  }
  rect(grid, 21, 39, 4, 13, brass.base);
  rect(grid, 21, 39, 1, 13, brass.light);
  // Three candles in their cups.
  for (const [x, top] of [[3, 28], [19, 21], [36, 28]]) {
    const cup = x === 19 ? 37 : 39;
    stick(grid, x + 2, top, 4, cup - top, ivory);
    rect(grid, x, cup, 8, 3, brass.light);
    rect(grid, x, cup, 8, 1, brass.shine);
    rect(grid, x + 1, cup + 2, 6, 1, brass.dark);
    rect(grid, x + 2, cup + 3, 4, 1, brass.base);
  }
  // A wax drip on the tallest.
  rect(grid, 21, 24, 1, 4, ivory.light);
  gem(grid, 23, 51, tones('#d84a6a'));
  polygon(grid, [[19, 62], [27, 62], [23, 67]], brass.base);
  dot(grid, 22, 63, brass.shine);
  outline(grid, '#2a1808');
  flame(grid, 7, 26, 13, 3.5, ordinary, frame);
  flame(grid, 23, 19, 16, 4.5, ordinary, frame === 0 ? 1 : 0);
  flame(grid, 40, 26, 13, 3.5, ordinary, frame);
  return grid;
}

function chamberstick(frame: Frame): Grid {
  const grid = blank(17, 30);
  const brass = tones('#c9962c');
  // A dish with a ring to hold it by.
  ellipse(grid, 13.5, 24, 2.5, 2.5, brass.base);
  ellipse(grid, 13.5, 24, 1, 1, '');
  ellipse(grid, 8, 27, 7.5, 2.6, brass.base);
  rect(grid, 2, 25, 12, 2, brass.light);
  rect(grid, 3, 25, 4, 1, brass.shine);
  rect(grid, 4, 28, 9, 1, brass.dark);
  rect(grid, 5, 23, 7, 2, brass.base);
  stick(grid, 5, 14, 7, 9, ivory);
  outline(grid, '#2a1808');
  flame(grid, 8.5, 12, 11, 3.6, ordinary, frame);
  return grid;
}

// Enchanted forest: a candle held by a branch, and one in an acorn cup.

const woodland: Fire = ['#6fb832', '#d2ff66', '#fbffd8'];
const beeswax = tones('#e2d58a');

function branchCandle(frame: Frame): Grid {
  const grid = blank(46, 66);
  const wood = tones('#7a5528');
  const green = tones('#6f9e3c');
  // A knot on the wall and the branch growing out of it.
  ellipse(grid, 9, 53, 7, 9.5, wood.dark);
  ellipse(grid, 8.5, 52.5, 5.5, 8, wood.base);
  ellipse(grid, 8.5, 53, 3.5, 5, wood.dark);
  ellipse(grid, 8.5, 53, 1.8, 2.8, wood.deep);
  polygon(grid, [[7, 47], [17, 56], [29, 51], [32, 44], [25, 44], [18, 50], [12, 44]], wood.base);
  polygon(grid, [[10, 50], [17, 56], [29, 51], [31, 47], [18, 53]], wood.dark);
  stroke(grid, [11, 46], [18, 51], wood.shine);
  stroke(grid, [18, 51], [26, 46], wood.light);
  stick(grid, 22, 27, 10, 14, beeswax);
  // Wax running down the side.
  rect(grid, 25, 28, 2, 5, beeswax.light);
  rect(grid, 29, 28, 2, 8, beeswax.light);
  dot(grid, 29, 36, beeswax.shine);
  // The cup of the branch, with its bark.
  polygon(grid, [[17, 40], [37, 40], [33, 48], [22, 48]], wood.base);
  polygon(grid, [[17, 40], [23, 40], [25, 48], [22, 48]], wood.light);
  rect(grid, 17, 40, 20, 1, wood.shine);
  for (const x of [26, 31, 34]) rect(grid, x, 42, 1, 4, wood.dark);
  for (const [x, y, way] of [[13, 42, -1], [39, 44, 1], [35, 51, 1], [21, 58, 1], [5, 43, -1], [14, 61, -1]] as const) {
    leaf(grid, x, y, way, green, 1.5);
  }
  // A creeper with berries hanging from the cup.
  stroke(grid, [31, 49], [33, 61], green.dark);
  leaf(grid, 29, 57, -1, green, 1.3);
  for (const [x, y] of [[33, 63], [37, 55], [40, 57]]) {
    ellipse(grid, x, y, 2.5, 2.5, '#d84a4a');
    dot(grid, x - 1, y - 2, '#ffb0a0');
  }
  outline(grid, '#141006');
  flame(grid, 27.5, 24, 18, 5, woodland, frame);
  for (const [x, y] of frame ? [[13, 13], [40, 25], [36, 6]] : [[16, 19], [39, 16], [11, 30]]) {
    rect(grid, x, y, 2, 2, '#e8ff9a');
  }
  return grid;
}

function acornCandle(frame: Frame): Grid {
  const grid = blank(17, 30);
  const cup = tones('#8a5c2a');
  stick(grid, 5, 14, 7, 8, beeswax);
  rect(grid, 9, 15, 1, 4, beeswax.light);
  // The cup of an acorn, with its scales.
  ellipse(grid, 8.5, 23.5, 7.3, 5.3, cup.base);
  ellipse(grid, 6, 23, 3.5, 3.5, cup.light);
  rect(grid, 1, 21, 15, 2, cup.light);
  rect(grid, 1, 21, 15, 1, cup.shine);
  for (let row = 0; row < 2; row++) {
    for (let x = 3 + row; x < 14; x += 3) {
      dot(grid, x, 24 + row * 2, cup.deep);
      dot(grid, x + 1, 25 + row * 2, cup.dark);
    }
  }
  leaf(grid, 11, 27, 1, tones('#6f9e3c'), 1.2);
  outline(grid, '#141006');
  flame(grid, 8.5, 12, 11, 3.6, woodland, frame);
  return grid;
}

// Night observatory: a candle on a crescent moon, and one on a silver star.

const starlight: Fire = ['#3f8cf0', '#a8dcff', '#ffffff'];
const midnight = tones('#5a78d0');

function moonCandle(frame: Frame): Grid {
  const grid = blank(46, 68);
  const silver = tones('#b8c4e4');
  // Beads hanging under the moon.
  for (const y of [54, 57]) rect(grid, 22, y, 2, 2, silver.light);
  // The crescent, drawn between two curves, lit from the left.
  for (let y = 27; y < 56; y++) {
    for (let x = 1; x < 45; x++) {
      const outer = ((x + 0.5 - 23) / 21) ** 2 + ((y + 0.5 - 33) / 21) ** 2;
      const inner = ((x + 0.5 - 23) / 21) ** 2 + ((y + 0.5 - 24) / 19.5) ** 2;
      if (outer > 1 || inner <= 1) continue;
      dot(grid, x, y, outer > 0.9 && x > 14 ? silver.dark : inner < 1.12 && x < 26 ? silver.shine : x < 18 ? silver.light : silver.base);
    }
  }
  // Craters.
  for (const [x, y, r] of [[13, 46, 2], [32, 48, 2.4], [39, 41, 1.6]]) {
    ellipse(grid, x, y, r, r * 0.8, silver.dark);
    dot(grid, x, y, silver.light);
  }
  stick(grid, 19, 27, 8, 18, midnight);
  for (const [x, y] of [[23, 32], [21, 37], [24, 41]]) {
    dot(grid, x, y, '#fff3b0');
    dot(grid, x - 1, y, '#f0d878');
  }
  rect(grid, 16, 44, 14, 3, silver.light);
  rect(grid, 16, 44, 14, 1, silver.shine);
  rect(grid, 17, 46, 12, 1, silver.dark);
  star(grid, 22, 62, 4, tones('#f0d878'));
  outline(grid, '#0a0e22');
  flame(grid, 23, 24, 19, 5, starlight, frame);
  for (const [x, y] of frame ? [[9, 12], [38, 21]] : [[12, 20], [36, 9]]) {
    star(grid, x, y, 3, tones('#c9d6ff'));
  }
  return grid;
}

function starCandle(frame: Frame): Grid {
  const grid = blank(17, 30);
  const silver = tones('#b8c4e4');
  stick(grid, 5, 14, 7, 10, midnight);
  for (const [x, y] of [[8, 17], [9, 21]]) dot(grid, x, y, '#fff3b0');
  // A star lying flat, one half in the light.
  polygon(grid, [[0.5, 26], [6, 24], [8.5, 21], [11, 24], [16.5, 26], [11, 27.5], [8.5, 30], [6, 27.5]], silver.base);
  polygon(grid, [[0.5, 26], [6, 24], [8.5, 21], [8.5, 26]], silver.shine);
  polygon(grid, [[16.5, 26], [11, 27.5], [8.5, 30], [8.5, 26]], silver.dark);
  rect(grid, 7, 25, 3, 2, '#fff3b0');
  outline(grid, '#0a0e22');
  flame(grid, 8.5, 12, 11, 3.6, starlight, frame);
  return grid;
}

// Dragon's cave: an iron torch, and a candle on a skull.

const dragonfire: Fire = ['#d02e18', '#ff8a1e', '#ffe680'];
const bloodWax = tones('#9e2c22');

function torch(frame: Frame): Grid {
  const grid = blank(46, 68);
  const iron = tones('#6a6470');
  const wood = tones('#6a4020');
  // The bracket on the wall, with its rivets.
  rect(grid, 4, 37, 8, 23, iron.base);
  rect(grid, 4, 37, 2, 23, iron.light);
  rect(grid, 11, 37, 1, 23, iron.dark);
  for (const y of [40, 55]) {
    rect(grid, 7, y, 3, 3, iron.dark);
    rect(grid, 7, y, 2, 2, iron.shine);
  }
  rect(grid, 11, 45, 12, 5, iron.dark);
  rect(grid, 11, 45, 12, 1, iron.light);
  // The shaft, narrower at the bottom, wrapped in cloth.
  polygon(grid, [[19, 40], [30, 40], [27, 67], [22, 67]], wood.base);
  polygon(grid, [[19, 40], [22, 40], [24, 67], [22, 67]], wood.light);
  polygon(grid, [[30, 40], [28, 40], [26, 67], [27, 67]], wood.dark);
  for (const y of [52, 56, 60]) {
    stroke(grid, [21, y], [28, y + 3], '#c9a878');
    stroke(grid, [21, y + 1], [28, y + 4], '#8a7048');
  }
  rect(grid, 18, 44, 14, 5, iron.base);
  rect(grid, 18, 44, 14, 1, iron.shine);
  rect(grid, 18, 48, 14, 1, iron.dark);
  // The basket that holds the fire.
  polygon(grid, [[13, 32], [36, 32], [31, 43], [18, 43]], iron.deep);
  polygon(grid, [[16, 35], [33, 35], [29, 41], [20, 41]], '#a83a1a');
  for (const [top, bottom] of [[16, 19], [22, 23], [28, 27], [34, 31]]) {
    stroke(grid, [top, 34], [bottom, 42], iron.base);
    stroke(grid, [top - 1, 34], [bottom - 1, 42], iron.light);
  }
  rect(grid, 13, 31, 23, 4, iron.base);
  rect(grid, 13, 31, 23, 1, iron.shine);
  rect(grid, 13, 34, 23, 1, iron.dark);
  outline(grid, '#0c0605');
  flame(grid, 24.5, 31, 29, 11, dragonfire, frame);
  flame(grid, 18, 31, 18, 5.5, dragonfire, frame === 0 ? 1 : 0);
  flame(grid, 31.5, 31, 15, 5, dragonfire, frame);
  for (const [x, y] of frame ? [[10, 10], [36, 5], [39, 18]] : [[13, 5], [37, 12], [9, 19]]) {
    rect(grid, x, y, 2, 2, '#ffb040');
  }
  return grid;
}

function skullCandle(frame: Frame): Grid {
  const grid = blank(17, 30);
  const bone = tones('#d8ccb0');
  ellipse(grid, 8.5, 22, 7.3, 5.5, bone.base);
  ellipse(grid, 7, 20.5, 4.5, 3, bone.shine);
  rect(grid, 4, 26, 9, 3, bone.base);
  rect(grid, 4, 28, 9, 1, bone.dark);
  rect(grid, 14, 21, 1, 4, bone.dark);
  // Eyes with an ember in them, nose and teeth.
  for (const x of [3, 10]) {
    rect(grid, x, 21, 4, 3, '#2a0e08');
    dot(grid, x + 2, 22, '#ff7a1e');
  }
  rect(grid, 8, 24, 1, 2, '#2a0e08');
  for (const x of [5, 7, 9, 11]) rect(grid, x, 27, 1, 2, '#2a0e08');
  stick(grid, 6, 14, 5, 4, bloodWax);
  // Wax running over the bone.
  rect(grid, 4, 17, 9, 1, bloodWax.base);
  rect(grid, 4, 18, 1, 2, bloodWax.base);
  rect(grid, 12, 18, 2, 2, bloodWax.base);
  rect(grid, 7, 18, 2, 1, bloodWax.light);
  outline(grid, '#120807');
  flame(grid, 8.5, 12, 11, 3.6, dragonfire, frame);
  return grid;
}

// Old murim cottage: a red candle on a wooden bracket, and a bronze oil lamp.

const lantern: Fire = ['#f06a14', '#ffc23c', '#fff3c0'];
const redWax = tones('#c93424');

function bracketCandle(frame: Frame): Grid {
  const grid = blank(46, 66);
  const wood = tones('#7a3a1c');
  const bronze = tones('#b8883c');
  // Wall board, arm and carved brace.
  rect(grid, 3, 35, 8, 30, wood.base);
  rect(grid, 3, 35, 2, 30, wood.light);
  rect(grid, 10, 35, 1, 30, wood.dark);
  polygon(grid, [[10, 60], [10, 53], [17, 50], [21, 47], [29, 47], [22, 54], [16, 57]], wood.dark);
  polygon(grid, [[10, 58], [10, 53], [17, 50], [21, 47], [26, 47], [20, 52]], wood.base);
  rect(grid, 9, 43, 33, 5, wood.base);
  rect(grid, 9, 43, 33, 1, wood.shine);
  rect(grid, 9, 47, 33, 1, wood.dark);
  for (const [x, w] of [[14, 7], [31, 5]]) rect(grid, x, 45, w, 1, wood.dark);
  for (const y of [38, 60]) {
    rect(grid, 6, y, 3, 3, bronze.base);
    rect(grid, 6, y, 2, 1, bronze.shine);
  }
  // The candle, with golden bands and a diamond.
  stick(grid, 25, 25, 8, 16, redWax);
  rect(grid, 25, 30, 8, 1, '#f0c060');
  rect(grid, 25, 37, 8, 1, '#f0c060');
  for (const [x, y] of [[28, 32], [29, 32], [27, 33], [30, 33], [27, 34], [30, 34], [28, 35], [29, 35]]) {
    dot(grid, x, y, '#f0c060');
  }
  ellipse(grid, 29, 41.5, 11, 2.8, bronze.dark);
  rect(grid, 20, 40, 18, 2, bronze.base);
  rect(grid, 20, 40, 18, 1, bronze.shine);
  // A knot with its tassel.
  rect(grid, 38, 48, 2, 3, bronze.dark);
  gem(grid, 38, 54, tones('#e8b44a'), 1.3);
  rect(grid, 35, 58, 8, 1, '#f0c060');
  for (let x = 35; x < 43; x++) rect(grid, x, 59, 1, 5 + ((x * 3) % 3), x % 2 ? redWax.light : redWax.dark);
  outline(grid, '#1e0c06');
  flame(grid, 29, 22, 17, 5, lantern, frame);
  return grid;
}

function oilLamp(frame: Frame): Grid {
  const grid = blank(17, 30);
  const bronze = tones('#b8883c');
  // Foot, stem with a ring, and a shallow bowl.
  rect(grid, 3, 27, 11, 2, bronze.base);
  rect(grid, 3, 27, 11, 1, bronze.shine);
  rect(grid, 5, 25, 7, 2, bronze.dark);
  rect(grid, 7, 22, 3, 3, bronze.base);
  rect(grid, 7, 22, 1, 3, bronze.light);
  rect(grid, 6, 23, 5, 1, bronze.light);
  polygon(grid, [[0.5, 17], [16.5, 17], [12.5, 22.5], [4.5, 22.5]], bronze.base);
  polygon(grid, [[0.5, 17], [6, 17], [7, 22.5], [4.5, 22.5]], bronze.light);
  rect(grid, 1, 17, 15, 1, bronze.shine);
  rect(grid, 4, 20, 9, 1, bronze.dark);
  rect(grid, 4, 16, 9, 1, '#4a2c10');
  rect(grid, 8, 14, 1, 3, '#3a2a22');
  outline(grid, '#1e0c06');
  flame(grid, 8.5, 14, 13, 4.2, lantern, frame);
  return grid;
}

// Divine library: candles in lotus flowers.

const spirit: Fire = ['#2fc0a8', '#b0fff0', '#ffffff'];
const jadeWax = tones('#f4ecd0');
const petal = tones('#f1a8c0');

function lotusWall(frame: Frame): Grid {
  const grid = blank(46, 68);
  const gold = tones('#e0b84f');
  stick(grid, 19, 25, 8, 15, jadeWax);
  rect(grid, 23, 26, 1, 5, jadeWax.light);
  /** A pointed petal standing on row `bottom`, with a darker edge. */
  const standing = (x: number, top: number, bottom: number, half: number, color: Tones) => {
    const middle = (top + bottom) / 2 + 1;
    polygon(grid, [[x, top - 1], [x + half + 1, middle], [x, bottom + 1], [x - half - 1, middle]], petal.deep);
    polygon(grid, [[x, top], [x + half, middle], [x, bottom], [x - half, middle]], color.base);
    polygon(grid, [[x, top], [x, bottom], [x - half, middle]], color.light);
    stroke(grid, [Math.floor(x), top + 3], [Math.floor(x), bottom - 3], color.shine);
  };
  // Petals, those behind first.
  for (const x of [12, 34]) standing(x, 29, 45, 6, tones(petal.dark));
  for (const way of [-1, 1]) {
    const at = (dx: number, y: number): [number, number] => [23 + dx * way, y];
    polygon(grid, [at(22, 34), at(8, 38), at(4, 47), at(15, 46)], petal.deep);
    polygon(grid, [at(20.5, 35), at(8, 39), at(5, 46), at(14.5, 45)], petal.base);
    stroke(grid, at(18, 36), at(9, 42), petal.shine);
  }
  for (const x of [15, 31]) standing(x, 33, 48, 6, petal);
  standing(23, 35, 49, 6, petal);
  // A golden cloud carries it.
  ellipse(grid, 23, 50, 16, 4.5, gold.dark);
  for (const [x, r] of [[10, 4.5], [23, 6], [36, 4.5]]) {
    ellipse(grid, x, 51.5, r, 3.8, gold.base);
    ellipse(grid, x - 0.5, 51, r - 1.5, 2.5, gold.light);
    rect(grid, x - 2, 49, 3, 1, gold.shine);
    dot(grid, x, 52, gold.dark);
  }
  rect(grid, 22, 57, 2, 3, gold.dark);
  gem(grid, 22, 63, tones('#4fa88c'), 1.2);
  outline(grid, '#08303a');
  flame(grid, 23, 22, 18, 5, spirit, frame);
  for (const [x, y] of frame ? [[7, 18], [39, 10]] : [[9, 9], [38, 22]]) {
    star(grid, x, y, 3, tones('#fff3b0'));
  }
  return grid;
}

function lotusSmall(frame: Frame): Grid {
  const grid = blank(17, 30);
  stick(grid, 6, 14, 5, 8, jadeWax);
  // Side petals, then the front one, on a jade leaf.
  polygon(grid, [[0.5, 19], [6, 22], [6, 27], [2, 25]], petal.base);
  polygon(grid, [[16.5, 19], [11, 22], [11, 27], [15, 25]], petal.dark);
  polygon(grid, [[4, 18], [8, 23], [6, 27], [2.5, 23]], petal.light);
  polygon(grid, [[13, 18], [9, 23], [11, 27], [14.5, 23]], petal.base);
  polygon(grid, [[8.5, 18], [13, 23], [8.5, 28], [4, 23]], petal.deep);
  polygon(grid, [[8.5, 19], [12, 23], [8.5, 27.5], [5, 23]], petal.light);
  rect(grid, 8, 21, 1, 5, petal.shine);
  rect(grid, 2, 27, 13, 2, '#4fa88c');
  rect(grid, 2, 27, 13, 1, '#84c2af');
  outline(grid, '#08303a');
  flame(grid, 8.5, 12, 11, 3.6, spirit, frame);
  return grid;
}

export const towerCandles: CandleDesign = { wall: candelabrum, table: chamberstick, glow: '#ffb84d' };
export const forestCandles: CandleDesign = { wall: branchCandle, table: acornCandle, glow: '#a8f060' };
export const observatoryCandles: CandleDesign = { wall: moonCandle, table: starCandle, glow: '#7fc4ff' };
export const dragonCandles: CandleDesign = { wall: torch, table: skullCandle, glow: '#ff6a1e' };
export const cottageCandles: CandleDesign = { wall: bracketCandle, table: oilLamp, glow: '#ffa040' };
export const divineCandles: CandleDesign = { wall: lotusWall, table: lotusSmall, glow: '#6fffe0' };
