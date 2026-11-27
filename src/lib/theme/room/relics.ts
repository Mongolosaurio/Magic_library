// The magic object of each theme, on the wall: it opens the reading statistics.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import { gem, leaf, star } from './ornaments';

/** A crystal ball on a brass claw, on a wooden wall shelf. */
export function crystalBall(): Grid {
  const grid = blank(44, 56);
  const brass = tones('#c9962c');
  const wood = tones('#8a5a2e');
  const glass = tones('#6a58c8');
  ellipse(grid, 22, 19, 17, 17, glass.dark);
  ellipse(grid, 21, 18, 15, 15, glass.base);
  ellipse(grid, 20, 17, 11, 11, glass.light);
  // Mist turning inside.
  ellipse(grid, 24, 23, 8, 3.5, '#b9a8ff');
  ellipse(grid, 18, 19, 6, 2.5, '#d8ccff');
  ellipse(grid, 25, 15, 4, 2, '#b9a8ff');
  star(grid, 26, 20, 3, tones('#fff3b0'));
  for (const [x, y] of [[13, 24], [30, 12], [19, 29]]) dot(grid, x, y, '#ffffff');
  // Shine on the glass.
  ellipse(grid, 13, 10, 3.5, 4.5, glass.shine);
  rect(grid, 12, 8, 3, 3, '#ffffff');
  // The claw that holds it.
  polygon(grid, [[9, 29], [14, 33], [30, 33], [35, 29], [32, 40], [12, 40]], brass.base);
  polygon(grid, [[9, 29], [14, 33], [16, 40], [12, 40]], brass.light);
  polygon(grid, [[35, 29], [30, 33], [28, 40], [32, 40]], brass.dark);
  rect(grid, 12, 34, 20, 1, brass.shine);
  gem(grid, 21, 37, tones('#4fc0d0'));
  // Shelf and bracket.
  rect(grid, 2, 40, 40, 5, wood.base);
  rect(grid, 2, 40, 40, 1, wood.shine);
  rect(grid, 2, 43, 40, 2, wood.dark);
  for (const x of [8, 19, 31]) rect(grid, x, 42, 5, 1, wood.light);
  polygon(grid, [[12, 45], [32, 45], [26, 50], [22, 55], [18, 50]], wood.dark);
  polygon(grid, [[12, 45], [22, 45], [22, 55], [18, 50]], wood.base);
  ellipse(grid, 22, 48, 2.5, 2.5, brass.base);
  dot(grid, 21, 47, brass.shine);
  outline(grid, '#160c18');
  return grid;
}

/** A slice of an old trunk hung from a cord: its rings are the years. */
export function treeRings(): Grid {
  const grid = blank(48, 56);
  const bark = tones('#5a3f22');
  const wood = tones('#c99a5c');
  const green = tones('#6f9e3c');
  stroke(grid, [24, 2], [14, 14], '#b9a06a');
  stroke(grid, [24, 2], [34, 14], '#b9a06a');
  rect(grid, 22, 0, 5, 4, bark.light);
  ellipse(grid, 24, 31, 21, 21, bark.base);
  ellipse(grid, 22, 29, 19, 19, bark.light);
  ellipse(grid, 24, 31, 18, 18, bark.dark);
  ellipse(grid, 24, 31, 17, 17, wood.light);
  // Rings, a little off centre.
  for (const [r, color] of [[14, wood.dark], [13, wood.base], [10, wood.dark], [9, wood.light],
    [6, wood.dark], [5, wood.base], [2.5, wood.deep], [1.5, wood.dark]] as const) {
    ellipse(grid, 25, 32, r, r * 0.95, color);
  }
  // A crack.
  stroke(grid, [25, 32], [34, 41], wood.deep);
  stroke(grid, [34, 41], [37, 42], wood.deep);
  dot(grid, 15, 23, wood.shine);
  rect(grid, 13, 25, 2, 3, wood.shine);
  for (const [x, y, way] of [[7, 17, -1], [11, 13, 1], [6, 23, -1], [39, 46, 1], [35, 50, -1], [43, 41, 1]] as const) {
    leaf(grid, x, y, way, green);
  }
  for (const [x, y] of [[9, 20], [40, 49]]) gem(grid, x, y, tones('#d84a4a'));
  outline(grid, '#171006');
  return grid;
}

/** A brass astrolabe hanging from its ring. */
export function astrolabe(): Grid {
  const grid = blank(46, 58);
  const brass = tones('#c9962c');
  const night = tones('#22356e');
  ellipse(grid, 23, 5, 5, 5, brass.base);
  ellipse(grid, 23, 5, 2.5, 2.5, '');
  rect(grid, 20, 9, 7, 5, brass.base);
  rect(grid, 20, 9, 2, 5, brass.light);
  // The disc, its rim and the sky inside.
  ellipse(grid, 23, 35, 21, 21, brass.base);
  ellipse(grid, 22, 34, 19, 19, brass.light);
  ellipse(grid, 23, 35, 18, 18, brass.dark);
  ellipse(grid, 23, 35, 16, 16, night.dark);
  ellipse(grid, 23, 35, 13, 13, night.base);
  // Marks around the rim.
  for (let step = 0; step < 24; step++) {
    const angle = (step * Math.PI) / 12;
    dot(grid, Math.floor(23 + Math.cos(angle) * 19), Math.floor(35 + Math.sin(angle) * 19), brass.deep);
  }
  /** A thin circle. */
  const ring = (cx: number, cy: number, r: number, color: string) => {
    for (let step = 0; step < 90; step++) {
      const angle = (step * Math.PI) / 45;
      dot(grid, Math.floor(cx + Math.cos(angle) * r), Math.floor(cy + Math.sin(angle) * r), color);
    }
  };
  ring(23, 29, 8, brass.base);
  ring(23, 40, 11, brass.dark);
  for (const [from, to] of [[[8, 35], [38, 35]], [[23, 20], [23, 50]]] as [Corner, Corner][]) {
    stroke(grid, from, to, brass.dark);
  }
  // The pointer.
  stroke(grid, [11, 46], [35, 24], brass.shine);
  stroke(grid, [12, 46], [36, 24], brass.base);
  polygon(grid, [[32, 23], [38, 21], [36, 27]], brass.light);
  ellipse(grid, 23.5, 35.5, 3, 3, brass.light);
  gem(grid, 23, 35, tones('#7fd0ff'));
  star(grid, 15, 29, 2, tones('#fff3b0'));
  for (const [x, y] of [[31, 40], [18, 43], [29, 31], [33, 33], [14, 38]]) dot(grid, x, y, '#ffffff');
  outline(grid, '#0a0c1c');
  return grid;
}

/** A glowing dragon egg in a nest on a stone ledge. */
export function dragonEgg(): Grid {
  const grid = blank(46, 56);
  const shell = tones('#9e2f22');
  const straw = tones('#8a6a34');
  const stone = tones('#66544f');
  // The egg, narrower at the top.
  ellipse(grid, 23, 27, 13, 17, shell.base);
  ellipse(grid, 23, 18, 9, 14, shell.base);
  ellipse(grid, 20, 23, 8, 13, shell.light);
  ellipse(grid, 29, 30, 5, 10, shell.dark);
  // Scales.
  for (let row = 0; row < 8; row++) {
    for (let x = 14 + (row % 2) * 3; x < 33; x += 6) {
      const y = 11 + row * 4;
      if (grid.cells[y * grid.width + x] === '' || grid.cells[(y + 1) * grid.width + x + 1] === '') continue;
      dot(grid, x, y + 1, shell.deep);
      dot(grid, x + 1, y + 2, shell.deep);
      dot(grid, x + 2, y + 1, shell.deep);
    }
  }
  ellipse(grid, 17, 15, 2, 4, shell.shine);
  // Fire showing through the cracks.
  for (const [from, to] of [
    [[23, 5], [21, 12]], [[21, 12], [26, 18]], [[26, 18], [23, 25]], [[23, 25], [27, 31]],
    [[26, 18], [31, 20]], [[23, 25], [16, 29]],
  ] as [Corner, Corner][]) {
    stroke(grid, [from[0] + 1, from[1]], [to[0] + 1, to[1]], '#ff7a1e');
    stroke(grid, from, to, '#ffdc6a');
  }
  // Nest.
  ellipse(grid, 23, 40, 19, 6, straw.dark);
  ellipse(grid, 23, 42, 20, 5, straw.base);
  for (let x = 5; x < 41; x += 4) {
    stroke(grid, [x, 39 + (x % 3)], [x + 6, 45 - (x % 2)], straw.light);
    stroke(grid, [x + 4, 38 + (x % 4)], [x - 2, 44], straw.dark);
  }
  // Twigs sticking out.
  for (const [from, to] of [
    [[2, 36], [9, 40]], [[6, 33], [10, 38]], [[37, 38], [44, 35]], [[35, 37], [39, 32]], [[3, 45], [8, 43]],
  ] as [Corner, Corner][]) {
    stroke(grid, from, to, straw.light);
  }
  for (const [x, y] of [[9, 40], [36, 41]]) gem(grid, x, y, tones('#e0a832'));
  // Ledge.
  polygon(grid, [[1, 46], [45, 46], [42, 51], [4, 51]], stone.base);
  rect(grid, 1, 46, 44, 1, stone.shine);
  polygon(grid, [[7, 51], [39, 51], [31, 55], [26, 53], [19, 55]], stone.dark);
  for (const x of [10, 22, 33]) rect(grid, x, 48, 4, 1, stone.dark);
  outline(grid, '#120807');
  return grid;
}

/** A hanging scroll with a painted mountain, a column of brush strokes and a red seal. */
export function wallScroll(): Grid {
  const grid = blank(40, 66);
  const wood = tones('#5a2c1c');
  const paper = tones('#eadbb0');
  const silk = tones('#8e2f24');
  stroke(grid, [20, 1], [7, 8], '#c9a050');
  stroke(grid, [20, 1], [33, 8], '#c9a050');
  rect(grid, 19, 0, 3, 3, '#e8c060');
  rect(grid, 5, 11, 30, 48, silk.base);
  rect(grid, 5, 11, 2, 48, silk.light);
  rect(grid, 33, 11, 2, 48, silk.dark);
  rect(grid, 8, 16, 24, 38, paper.base);
  rect(grid, 8, 16, 24, 1, paper.dark);
  rect(grid, 8, 16, 2, 38, paper.light);
  // Sun, mountains, mist and a pine.
  ellipse(grid, 15, 24, 3.5, 3.5, '#c9452f');
  polygon(grid, [[8, 46], [17, 31], [21, 37], [26, 28], [32, 40], [32, 46]], '#6a7a74');
  polygon(grid, [[8, 49], [14, 40], [21, 49]], '#3f4f4a');
  polygon(grid, [[26, 28], [24, 33], [26, 32], [28, 34]], '#9aaaa0');
  rect(grid, 9, 45, 14, 2, paper.light);
  rect(grid, 18, 43, 12, 1, paper.light);
  stroke(grid, [12, 53], [12, 48], '#2a1c10');
  for (const [y, half] of [[47, 1], [49, 2], [51, 3]]) stroke(grid, [12 - half, y], [12 + half, y], '#2f4a30');
  // Brush strokes down the right side.
  for (const y of [18, 25]) {
    stroke(grid, [26, y + 1], [30, y], '#2a1c10');
    stroke(grid, [28, y], [26, y + 4], '#2a1c10');
    stroke(grid, [28, y + 2], [30, y + 4], '#2a1c10');
    dot(grid, 30, y + 5, '#2a1c10');
  }
  rect(grid, 26, 49, 4, 4, '#b8301f');
  dot(grid, 27, 50, paper.base);
  dot(grid, 28, 51, paper.base);
  // Rods with their knobs.
  for (const y of [7, 58]) {
    rect(grid, 3, y, 34, 5, wood.base);
    rect(grid, 3, y + 1, 34, 1, wood.shine);
    rect(grid, 3, y + 4, 34, 1, wood.dark);
    for (const x of [1, 36]) {
      rect(grid, x, y - 1, 3, 7, '#d8a850');
      rect(grid, x, y - 1, 1, 7, '#f4d488');
    }
  }
  outline(grid, '#1e0c06');
  return grid;
}

/** An eight-sided mirror framed in jade, with the trigrams around it. */
export function jadeMirror(): Grid {
  const grid = blank(48, 62);
  const jade = tones('#4fa88c');
  const gold = tones('#e0b84f');
  const water = tones('#7fb8d0');
  const middle: Corner = [24, 29];
  /** The corners of an octagon around the middle. */
  const octagon = (r: number): Corner[] =>
    Array.from({ length: 8 }, (_, i) => {
      const angle = ((i + 0.5) * Math.PI) / 4;
      return [middle[0] + Math.cos(angle) * r, middle[1] + Math.sin(angle) * r];
    });
  rect(grid, 22, 0, 5, 5, gold.base);
  rect(grid, 23, 1, 3, 3, '');
  polygon(grid, octagon(25), gold.base);
  polygon(grid, octagon(23), jade.base);
  polygon(grid, [middle, ...octagon(23).slice(3, 7)], jade.light);
  polygon(grid, octagon(15), gold.light);
  polygon(grid, octagon(13), gold.dark);
  // Three short lines on each side: whole or broken.
  for (let side = 0; side < 8; side++) {
    const angle = (side * Math.PI) / 4;
    const [out, along] = [[Math.cos(angle), Math.sin(angle)], [-Math.sin(angle), Math.cos(angle)]];
    for (let bar = 0; bar < 3; bar++) {
      const distance = 15.5 + bar * 2.2;
      for (let step = -3; step <= 3; step++) {
        if (step === 0 && (side >> bar) & 1) continue;
        dot(
          grid,
          Math.floor(middle[0] + out[0] * distance + along[0] * step),
          Math.floor(middle[1] + out[1] * distance + along[1] * step),
          jade.deep,
        );
      }
    }
  }
  ellipse(grid, 24, 29, 11, 11, water.dark);
  ellipse(grid, 23, 28, 9, 9, water.base);
  ellipse(grid, 22, 26, 5, 5, water.light);
  stroke(grid, [17, 29], [23, 21], '#ffffff');
  stroke(grid, [20, 31], [24, 26], water.shine);
  star(grid, 28, 33, 3, tones('#fff3b0'));
  // Knot and tassel.
  gem(grid, 23, 55, jade);
  for (const [x, end] of [[21, 60], [24, 61], [27, 60]]) stroke(grid, [x, 57], [x, end], gold.base);
  outline(grid, '#082a26');
  return grid;
}
