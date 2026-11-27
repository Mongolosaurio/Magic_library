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
  const grid = blank(31, 46);
  const brass = tones('#c9962c');
  ellipse(grid, 15.5, 34, 5, 9, brass.dark);
  ellipse(grid, 15, 33, 3.5, 7, brass.base);
  // The two arms.
  for (const [from, middle, to] of [[4, 7, 14], [26, 23, 16]]) {
    for (const [dy, color] of [[0, brass.light], [1, brass.base]] as const) {
      stroke(grid, [from, 27 + dy], [middle, 33 + dy], color);
      stroke(grid, [middle, 33 + dy], [to, 34 + dy], color);
    }
  }
  rect(grid, 14, 26, 3, 9, brass.base);
  for (const [x, top] of [[2, 19], [13, 14], [24, 19]]) {
    stick(grid, x + 1, top, 3, 26 - top - (x === 13 ? 0 : -1), ivory);
    rect(grid, x, x === 13 ? 25 : 26, 5, 2, brass.light);
    rect(grid, x, x === 13 ? 26 : 27, 5, 1, brass.dark);
  }
  gem(grid, 15, 34, tones('#d84a6a'));
  polygon(grid, [[13, 42], [18, 42], [15.5, 46]], brass.base);
  outline(grid, '#2a1808');
  flame(grid, 4.5, 17.5, 9, 2.5, ordinary, frame);
  flame(grid, 15.5, 12.5, 11, 3, ordinary, frame === 0 ? 1 : 0);
  flame(grid, 26.5, 17.5, 9, 2.5, ordinary, frame);
  return grid;
}

function chamberstick(frame: Frame): Grid {
  const grid = blank(11, 20);
  const brass = tones('#c9962c');
  ellipse(grid, 5.5, 17.5, 4.8, 1.8, brass.base);
  rect(grid, 2, 16, 7, 2, brass.light);
  stick(grid, 3, 10, 5, 6, ivory);
  outline(grid, '#2a1808');
  flame(grid, 5.5, 8.5, 8, 2.6, ordinary, frame);
  return grid;
}

// Enchanted forest: a candle held by a branch, and one in an acorn cup.

const woodland: Fire = ['#6fb832', '#d2ff66', '#fbffd8'];
const beeswax = tones('#e2d58a');

function branchCandle(frame: Frame): Grid {
  const grid = blank(31, 45);
  const wood = tones('#7a5528');
  const green = tones('#6f9e3c');
  // A knot on the wall and the branch growing out of it.
  ellipse(grid, 6, 36, 4.5, 6, wood.dark);
  ellipse(grid, 6, 36, 2.5, 3.5, wood.base);
  dot(grid, 6, 36, wood.deep);
  polygon(grid, [[5, 32], [12, 38], [19, 34], [21, 30], [17, 30], [12, 34], [8, 30]], wood.base);
  stroke(grid, [7, 31], [12, 35], wood.light);
  stroke(grid, [12, 35], [18, 31], wood.light);
  stick(grid, 15, 17, 7, 11, beeswax);
  // The cup of the branch.
  polygon(grid, [[12, 27], [25, 27], [22, 32], [15, 32]], wood.base);
  rect(grid, 12, 27, 13, 1, wood.shine);
  for (const [x, y, way] of [[9, 28, -1], [26, 30, 1], [23, 34, 1], [14, 39, 1], [3, 28, -1]] as const) {
    leaf(grid, x, y, way, green);
  }
  // A creeper with berries hanging from the cup.
  stroke(grid, [21, 33], [22, 41], green.dark);
  leaf(grid, 20, 38, -1, green);
  for (const [x, y] of [[22, 42], [25, 36]]) ellipse(grid, x, y, 1.8, 1.8, '#d84a4a');
  outline(grid, '#141006');
  flame(grid, 18.5, 15.5, 12, 3.5, woodland, frame);
  for (const [x, y] of frame ? [[9, 9], [27, 17], [24, 4]] : [[11, 13], [26, 11], [8, 20]]) {
    dot(grid, x, y, '#e8ff9a');
  }
  return grid;
}

function acornCandle(frame: Frame): Grid {
  const grid = blank(11, 20);
  const cup = tones('#8a5c2a');
  stick(grid, 3, 10, 5, 5, beeswax);
  ellipse(grid, 5.5, 15.5, 4.8, 3.5, cup.base);
  rect(grid, 1, 14, 9, 1, cup.light);
  for (let x = 2; x < 10; x += 2) {
    dot(grid, x, 16, cup.dark);
    dot(grid, x - 1, 17, cup.light);
  }
  leaf(grid, 7, 18, 1, tones('#6f9e3c'));
  outline(grid, '#141006');
  flame(grid, 5.5, 8.5, 8, 2.6, woodland, frame);
  return grid;
}

// Night observatory: a candle on a crescent moon, and one on a silver star.

const starlight: Fire = ['#3f8cf0', '#a8dcff', '#ffffff'];
const midnight = tones('#5a78d0');

function moonCandle(frame: Frame): Grid {
  const grid = blank(31, 46);
  const silver = tones('#b8c4e4');
  // The chain to the wall.
  for (let y = 33; y < 40; y += 3) rect(grid, 15, y + 4, 2, 2, silver.dark);
  // The crescent, drawn between two curves.
  for (let y = 18; y < 38; y++) {
    for (let x = 1; x < 30; x++) {
      const outer = ((x + 0.5 - 15.5) / 14) ** 2 + ((y + 0.5 - 23) / 14) ** 2;
      const inner = ((x + 0.5 - 15.5) / 14) ** 2 + ((y + 0.5 - 17) / 13) ** 2;
      if (outer > 1 || inner <= 1) continue;
      dot(grid, x, y, y > 33 ? silver.dark : x < 12 ? silver.shine : silver.base);
    }
  }
  stick(grid, 13, 18, 5, 13, midnight);
  rect(grid, 11, 30, 9, 2, silver.light);
  for (const y of [22, 26]) dot(grid, 15, y, '#fff3b0');
  star(grid, 15, 43, 2, tones('#f0d878'));
  outline(grid, '#0a0e22');
  flame(grid, 15.5, 16.5, 13, 3.5, starlight, frame);
  for (const [x, y] of frame ? [[6, 8], [25, 14]] : [[8, 14], [24, 6]]) {
    star(grid, x, y, 2, tones('#c9d6ff'));
  }
  return grid;
}

function starCandle(frame: Frame): Grid {
  const grid = blank(11, 20);
  const silver = tones('#b8c4e4');
  stick(grid, 3, 10, 5, 6, midnight);
  polygon(grid, [[0.5, 17.5], [4, 16], [5.5, 13.5], [7, 16], [10.5, 17.5], [7, 18], [5.5, 19.5], [4, 18]], silver.light);
  rect(grid, 3, 17, 5, 1, silver.shine);
  dot(grid, 5, 16, '#fff3b0');
  outline(grid, '#0a0e22');
  flame(grid, 5.5, 8.5, 8, 2.6, starlight, frame);
  return grid;
}

// Dragon's cave: an iron torch, and a candle on a skull.

const dragonfire: Fire = ['#d02e18', '#ff8a1e', '#ffe680'];
const bloodWax = tones('#9e2c22');

function torch(frame: Frame): Grid {
  const grid = blank(31, 46);
  const iron = tones('#6a6470');
  const wood = tones('#6a4020');
  // The bracket on the wall.
  rect(grid, 3, 25, 5, 15, iron.base);
  rect(grid, 3, 25, 1, 15, iron.light);
  for (const y of [27, 37]) dot(grid, 5, y, iron.shine);
  rect(grid, 7, 30, 9, 3, iron.dark);
  // The shaft, narrower at the bottom, wrapped in cloth.
  polygon(grid, [[13, 27], [20, 27], [18, 45], [15, 45]], wood.base);
  polygon(grid, [[13, 27], [15, 27], [16, 45], [15, 45]], wood.light);
  for (const y of [34, 37]) stroke(grid, [14, y], [18, y + 2], '#c9a878');
  rect(grid, 12, 29, 9, 3, iron.base);
  rect(grid, 12, 29, 9, 1, iron.shine);
  // The basket that holds the fire.
  polygon(grid, [[9, 21], [24, 21], [21, 28], [12, 28]], iron.dark);
  rect(grid, 9, 21, 15, 2, iron.light);
  for (const x of [11, 16, 21]) rect(grid, x, 23, 1, 4, iron.base);
  outline(grid, '#0c0605');
  flame(grid, 16.5, 21, 20, 8, dragonfire, frame);
  flame(grid, 12, 21, 12, 4, dragonfire, frame === 0 ? 1 : 0);
  flame(grid, 21.5, 21, 10, 3.5, dragonfire, frame);
  for (const [x, y] of frame ? [[7, 7], [24, 3], [26, 12]] : [[9, 3], [25, 8], [6, 13]]) {
    dot(grid, x, y, '#ffb040');
  }
  return grid;
}

function skullCandle(frame: Frame): Grid {
  const grid = blank(11, 22);
  const bone = tones('#d8ccb0');
  ellipse(grid, 5.5, 16, 4.8, 4, bone.base);
  ellipse(grid, 4.5, 15, 2.5, 2, bone.shine);
  rect(grid, 3, 19, 5, 2, bone.dark);
  for (const x of [2, 6]) rect(grid, x, 15, 3, 2, '#2a0e08');
  dot(grid, 5, 18, '#2a0e08');
  for (const x of [4, 6]) dot(grid, x, 20, '#2a0e08');
  stick(grid, 4, 10, 3, 3, bloodWax);
  // Wax running over the bone.
  rect(grid, 3, 12, 5, 1, bloodWax.base);
  rect(grid, 8, 13, 1, 2, bloodWax.base);
  outline(grid, '#120807');
  flame(grid, 5.5, 8.5, 8, 2.6, dragonfire, frame);
  return grid;
}

// Old murim cottage: a red candle on a wooden bracket, and a bronze oil lamp.

const lantern: Fire = ['#f06a14', '#ffc23c', '#fff3c0'];
const redWax = tones('#c93424');

function bracketCandle(frame: Frame): Grid {
  const grid = blank(31, 46);
  const wood = tones('#7a3a1c');
  const bronze = tones('#b8883c');
  // Wall board, arm and brace.
  rect(grid, 2, 24, 5, 20, wood.base);
  rect(grid, 2, 24, 1, 20, wood.light);
  rect(grid, 6, 31, 21, 3, wood.base);
  rect(grid, 6, 31, 21, 1, wood.shine);
  rect(grid, 6, 33, 21, 1, wood.dark);
  stroke(grid, [7, 41], [17, 34], wood.dark);
  stroke(grid, [7, 40], [16, 34], wood.light);
  for (const y of [26, 41]) rect(grid, 4, y, 2, 2, bronze.light);
  stick(grid, 17, 16, 5, 12, redWax);
  rect(grid, 17, 21, 5, 1, '#f0c060');
  rect(grid, 19, 23, 1, 3, '#f0c060');
  ellipse(grid, 19.5, 29.5, 7, 2, bronze.base);
  rect(grid, 14, 28, 11, 1, bronze.shine);
  // A knot with its tassel.
  stroke(grid, [26, 34], [26, 36], bronze.dark);
  gem(grid, 25, 38, tones('#e8b44a'));
  for (const x of [24, 26, 28]) stroke(grid, [x, 41], [x, x === 26 ? 45 : 44], redWax.light);
  outline(grid, '#1e0c06');
  flame(grid, 19.5, 14.5, 12, 3.5, lantern, frame);
  return grid;
}

function oilLamp(frame: Frame): Grid {
  const grid = blank(11, 20);
  const bronze = tones('#b8883c');
  // Foot, stem and a shallow bowl.
  rect(grid, 2, 18, 7, 1, bronze.base);
  rect(grid, 4, 15, 3, 3, bronze.dark);
  polygon(grid, [[0.5, 12], [10.5, 12], [8, 15.5], [3, 15.5]], bronze.base);
  rect(grid, 1, 12, 9, 1, bronze.shine);
  rect(grid, 3, 14, 5, 1, bronze.dark);
  rect(grid, 5, 10, 1, 2, '#3a2a22');
  outline(grid, '#1e0c06');
  flame(grid, 5.5, 10.5, 9, 3, lantern, frame);
  return grid;
}

// Divine library: candles in lotus flowers.

const spirit: Fire = ['#2fc0a8', '#b0fff0', '#ffffff'];
const jadeWax = tones('#f4ecd0');
const petal = tones('#f1a8c0');

function lotusWall(frame: Frame): Grid {
  const grid = blank(31, 46);
  const gold = tones('#e0b84f');
  stick(grid, 13, 16, 5, 10, jadeWax);
  // Petals, those behind first.
  for (const x of [8, 23]) polygon(grid, [[x, 20], [x + 4, 26], [x, 30], [x - 4, 26]], petal.dark);
  polygon(grid, [[2, 24], [11, 26], [13, 31], [6, 30]], petal.base);
  polygon(grid, [[29, 24], [20, 26], [18, 31], [25, 30]], petal.base);
  for (const [x, top] of [[10, 22], [21, 22], [15.5, 23]]) {
    polygon(grid, [[x, top], [x + 4, 28], [x, 32], [x - 4, 28]], petal.light);
    stroke(grid, [Math.floor(x), top + 2], [Math.floor(x), 30], petal.shine);
  }
  // A golden cloud carries it.
  ellipse(grid, 15.5, 34, 10, 3, gold.base);
  for (const [x, r] of [[7, 3], [15.5, 4], [24, 3]]) ellipse(grid, x, 35, r, 2.5, gold.light);
  rect(grid, 8, 33, 15, 1, gold.shine);
  stroke(grid, [15, 38], [15, 40], gold.dark);
  gem(grid, 14, 42, tones('#4fa88c'));
  outline(grid, '#08303a');
  flame(grid, 15.5, 14.5, 13, 3.5, spirit, frame);
  for (const [x, y] of frame ? [[5, 12], [26, 7]] : [[6, 6], [25, 15]]) {
    star(grid, x, y, 2, tones('#fff3b0'));
  }
  return grid;
}

function lotusSmall(frame: Frame): Grid {
  const grid = blank(11, 20);
  stick(grid, 4, 10, 3, 5, jadeWax);
  polygon(grid, [[0.5, 13], [4, 15], [4, 18], [1, 16]], petal.base);
  polygon(grid, [[10.5, 13], [7, 15], [7, 18], [10, 16]], petal.base);
  polygon(grid, [[5.5, 13], [8, 16], [5.5, 18.5], [3, 16]], petal.light);
  dot(grid, 5, 15, petal.shine);
  rect(grid, 2, 18, 7, 1, '#4fa88c');
  outline(grid, '#08303a');
  flame(grid, 5.5, 8.5, 8, 2.6, spirit, frame);
  return grid;
}

export const towerCandles: CandleDesign = { wall: candelabrum, table: chamberstick, glow: '#ffb84d' };
export const forestCandles: CandleDesign = { wall: branchCandle, table: acornCandle, glow: '#a8f060' };
export const observatoryCandles: CandleDesign = { wall: moonCandle, table: starCandle, glow: '#7fc4ff' };
export const dragonCandles: CandleDesign = { wall: torch, table: skullCandle, glow: '#ff6a1e' };
export const cottageCandles: CandleDesign = { wall: bracketCandle, table: oilLamp, glow: '#ffa040' };
export const divineCandles: CandleDesign = { wall: lotusWall, table: lotusSmall, glow: '#6fffe0' };
