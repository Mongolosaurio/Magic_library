// The magic object of each theme, on the wall: it opens the reading statistics.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import { gem, leaf, star } from './ornaments';

/** A crystal ball on a brass claw, on a wooden wall shelf. */
export function crystalBall(): Grid {
  const grid = blank(66, 84);
  const brass = tones('#c9962c');
  const wood = tones('#8a5a2e');
  const glass = tones('#6a58c8');
  // The glass, darker where it turns away from the light on the left.
  ellipse(grid, 33, 28.5, 25.5, 25.5, glass.dark);
  ellipse(grid, 31.5, 27, 22.5, 22.5, glass.base);
  ellipse(grid, 30, 25.5, 16.5, 16.5, glass.light);
  // Mist turning inside, with a star caught in it.
  ellipse(grid, 36, 34.5, 12, 5, '#b9a8ff');
  ellipse(grid, 34, 35.5, 7, 2.5, '#d8ccff');
  ellipse(grid, 27, 28.5, 9, 3.8, '#d8ccff');
  ellipse(grid, 28, 28, 5, 2, '#efe8ff');
  ellipse(grid, 37.5, 22.5, 6, 3, '#b9a8ff');
  star(grid, 39, 30, 4, tones('#fff3b0'));
  for (const [x, y] of [[19, 36], [45, 18], [28, 44], [47, 40], [23, 20]]) dot(grid, x, y, '#ffffff');
  // Shine on the glass, and the light it throws on its rim.
  ellipse(grid, 19.5, 15, 5, 6.5, glass.shine);
  rect(grid, 17, 11, 5, 5, '#ffffff');
  rect(grid, 16, 13, 1, 2, '#ffffff');
  stroke(grid, [44, 45], [51, 38], glass.base);
  // The claw that holds it: three brass fingers.
  polygon(grid, [[13, 44], [21, 50], [45, 50], [53, 44], [48, 60], [18, 60]], brass.base);
  polygon(grid, [[13, 44], [21, 50], [24, 60], [18, 60]], brass.light);
  polygon(grid, [[53, 44], [45, 50], [42, 60], [48, 60]], brass.dark);
  stroke(grid, [14, 45], [19, 58], brass.shine);
  rect(grid, 19, 51, 28, 1, brass.shine);
  for (const x of [26, 40]) stroke(grid, [x, 52], [x, 59], brass.dark);
  gem(grid, 33, 55, tones('#4fc0d0'));
  // Shelf and bracket, with a brass rosette.
  rect(grid, 3, 60, 60, 8, wood.base);
  rect(grid, 3, 60, 60, 1, wood.shine);
  rect(grid, 3, 61, 60, 1, wood.light);
  rect(grid, 3, 65, 60, 3, wood.dark);
  for (const [x, w] of [[9, 9], [28, 6], [44, 11]]) rect(grid, x, 63, w, 1, wood.light);
  polygon(grid, [[18, 68], [48, 68], [39, 76], [33, 83], [27, 76]], wood.dark);
  polygon(grid, [[18, 68], [33, 68], [33, 83], [27, 76]], wood.base);
  stroke(grid, [20, 69], [28, 76], wood.light);
  ellipse(grid, 33, 72, 3.5, 3.5, brass.base);
  ellipse(grid, 33, 72, 1.5, 1.5, brass.dark);
  dot(grid, 31, 70, brass.shine);
  outline(grid, '#160c18');
  return grid;
}

/** A slice of an old trunk hung from a cord: its rings are the years. */
export function treeRings(): Grid {
  const grid = blank(72, 84);
  const bark = tones('#5a3f22');
  const wood = tones('#c99a5c');
  const green = tones('#6f9e3c');
  for (const x of [20, 52]) {
    stroke(grid, [36, 3], [x, 21], '#b9a06a');
    stroke(grid, [36, 4], [x, 22], '#8a7444');
  }
  rect(grid, 33, 0, 7, 6, bark.light);
  rect(grid, 34, 1, 2, 2, bark.shine);

  // Bark with a rough edge, lit from the upper left.
  ellipse(grid, 36, 47, 32, 32, bark.base);
  ellipse(grid, 34, 45, 30, 30, bark.light);
  for (let step = 0; step < 36; step++) {
    const angle = (step * Math.PI) / 18;
    const reach = 30.5 + (step % 3) * 0.8;
    const at: Corner = [Math.round(36 + Math.cos(angle) * reach), Math.round(47 + Math.sin(angle) * reach)];
    rect(grid, at[0] - 1, at[1] - 1, 2, 2, step % 2 ? bark.dark : bark.base);
  }
  ellipse(grid, 36, 47, 27.5, 27.5, bark.deep);
  ellipse(grid, 36, 47, 26, 26, wood.light);
  // Rings, a little off centre and not all as wide: good years and bad ones.
  for (const [r, color] of [
    [23.5, wood.base], [22.5, wood.light], [20, wood.dark], [19, wood.base], [17, wood.dark], [16, wood.light],
    [12.5, wood.dark], [11.5, wood.base], [9, wood.dark], [8, wood.light], [5, wood.dark], [4, wood.base],
    [2, wood.deep],
  ] as const) {
    ellipse(grid, 37.5, 48.5, r, r * 0.95, color);
  }
  // Cracks from the heart outwards.
  for (const [from, to] of [
    [[38, 49], [47, 57]], [[47, 57], [50, 64]], [[37, 47], [33, 37]], [[33, 37], [34, 31]], [[36, 49], [27, 53]],
  ] as [Corner, Corner][]) {
    stroke(grid, from, to, wood.deep);
  }
  stroke(grid, [39, 49], [48, 57], wood.shine);
  // Light on the wood.
  for (const [x, y, w] of [[21, 33, 5], [18, 37, 4], [17, 41, 2]]) rect(grid, x, y, w, 1, wood.shine);

  // Leaves, berries and a mushroom growing on the bark.
  for (const [x, y, way] of [[11, 25, -1], [17, 19, 1], [8, 34, -1], [15, 29, 1], [59, 69, 1], [53, 75, -1], [65, 61, 1], [61, 63, -1]] as const) {
    leaf(grid, x, y, way, green, 1.6);
  }
  for (const [x, y] of [[13, 33], [20, 24], [57, 64], [62, 71]]) {
    ellipse(grid, x, y, 2.3, 2.3, '#d84a4a');
    dot(grid, x - 1, y - 1, '#ffb0a0');
  }
  rect(grid, 14, 70, 3, 5, '#eadfc0');
  ellipse(grid, 15.5, 69, 5, 3, '#c9452f');
  rect(grid, 11, 70, 9, 1, '#8e2f24');
  for (const [x, y] of [[13, 67], [17, 68]]) rect(grid, x, y, 2, 1, '#fff4d6');
  outline(grid, '#171006');
  return grid;
}

/** A brass astrolabe hanging from its ring. */
export function astrolabe(): Grid {
  const grid = blank(70, 88);
  const brass = tones('#c9962c');
  const night = tones('#22356e');
  const [cx, cy] = [35, 54];
  ellipse(grid, cx, 8, 7, 7, brass.base);
  ellipse(grid, cx - 0.5, 7.5, 6, 6, brass.light);
  ellipse(grid, cx, 8, 4, 4, '');
  rect(grid, 30, 14, 10, 8, brass.base);
  rect(grid, 30, 14, 3, 8, brass.light);
  rect(grid, 30, 17, 10, 1, brass.dark);
  // Scrolls beside the neck.
  for (const x of [26, 44]) {
    ellipse(grid, x, 22, 4, 3.5, brass.base);
    ellipse(grid, x, 22, 1.5, 1.5, brass.deep);
  }

  // The disc, its rim and the sky inside.
  ellipse(grid, cx, cy, 33, 33, brass.dark);
  ellipse(grid, cx - 0.5, cy - 0.5, 32, 32, brass.base);
  ellipse(grid, cx - 1.5, cy - 1.5, 29.5, 29.5, brass.light);
  ellipse(grid, cx, cy, 28.5, 28.5, brass.base);
  ellipse(grid, cx, cy, 25.5, 25.5, brass.deep);
  ellipse(grid, cx, cy, 24.5, 24.5, night.dark);
  ellipse(grid, cx, cy, 20, 20, night.base);
  ellipse(grid, cx - 4, cy - 5, 11, 10, '#2c4488');
  /** A thin circle, or marks along it. */
  const ring = (x: number, y: number, r: number, color: string, marks = 180) => {
    for (let step = 0; step < marks; step++) {
      const angle = (step * 2 * Math.PI) / marks;
      dot(grid, Math.floor(x + Math.cos(angle) * r), Math.floor(y + Math.sin(angle) * r), color);
    }
  };
  // Marks around the rim: long ones for the hours.
  ring(cx, cy, 30.5, brass.deep, 48);
  ring(cx, cy, 27, brass.dark, 72);
  for (const r of [29, 30, 31]) ring(cx, cy, r, brass.deep, 12);

  ring(cx, cy - 8, 13, brass.base);
  ring(cx, cy + 7, 16, brass.dark);
  ring(cx, cy, 22, night.light);
  stroke(grid, [12, cy], [58, cy], brass.dark);
  stroke(grid, [cx, 31], [cx, 77], brass.dark);
  // Stars, and a constellation.
  const shape: Corner[] = [[45, 62], [50, 59], [49, 66], [43, 70]];
  shape.forEach((from, i) => i && stroke(grid, shape[i - 1], from, night.shine));
  for (const [x, y] of [...shape, [27, 67], [44, 45], [51, 48], [21, 58], [29, 41], [39, 35]]) dot(grid, x, y, '#ffffff');
  star(grid, 22, 45, 3, tones('#fff3b0'));
  star(grid, 28, 71, 2, tones('#c9d6ff'));

  // The pointer, with its tip and its tail.
  for (const [dy, color] of [[0, brass.shine], [1, brass.light], [2, brass.dark]] as const) {
    stroke(grid, [17, 70 + dy], [53, 36 + dy], color);
  }
  polygon(grid, [[48, 36], [59, 31], [54, 42]], brass.light);
  polygon(grid, [[59, 31], [54, 42], [52, 38]], brass.dark);
  ellipse(grid, 17, 71, 3, 3, brass.base);
  dot(grid, 16, 69, brass.shine);
  ellipse(grid, cx + 0.5, cy + 0.5, 5.5, 5.5, brass.dark);
  ellipse(grid, cx, cy, 5, 5, brass.light);
  gem(grid, cx, cy, tones('#7fd0ff'));
  outline(grid, '#0a0c1c');
  return grid;
}

/** A glowing dragon egg in a nest on a stone ledge. */
export function dragonEgg(): Grid {
  const grid = blank(70, 84);
  const shell = tones('#9e2f22');
  const straw = tones('#8a6a34');
  const stone = tones('#66544f');
  // The egg, narrower at the top, darker away from the light.
  ellipse(grid, 35, 40, 20, 26, shell.dark);
  ellipse(grid, 35, 28, 14, 22, shell.dark);
  ellipse(grid, 33.5, 39, 18, 25, shell.base);
  ellipse(grid, 34, 27, 12.5, 21, shell.base);
  ellipse(grid, 30, 35, 12, 20, shell.light);
  // Scales: a dark edge below and a spot of light on each.
  for (let row = 0; row < 11; row++) {
    for (let x = 14 + (row % 2) * 4; x < 54; x += 8) {
      const y = 9 + row * 5;
      const inside = [[0, 0], [6, 0], [3, 4]].every(([dx, dy]) => grid.cells[(y + dy) * grid.width + x + dx] !== '');
      if (!inside) continue;
      stroke(grid, [x, y + 1], [x + 2, y + 3], shell.deep);
      stroke(grid, [x + 4, y + 3], [x + 6, y + 1], shell.deep);
      dot(grid, x + 3, y + 4, shell.deep);
      rect(grid, x + 2, y, 2, 1, x < 34 ? shell.shine : shell.light);
    }
  }
  ellipse(grid, 25.5, 21, 2.5, 6, shell.shine);
  rect(grid, 25, 17, 1, 4, '#ffd8c8');
  // Fire showing through the cracks: a hot line between two orange ones.
  for (const [from, to] of [
    [[35, 8], [32, 18]], [[32, 18], [39, 27]], [[39, 27], [34, 38]], [[34, 38], [41, 47]],
    [[39, 27], [47, 31]], [[34, 38], [24, 43]], [[24, 43], [21, 50]], [[47, 31], [50, 38]],
  ] as [Corner, Corner][]) {
    for (const dx of [-1, 1]) stroke(grid, [from[0] + dx, from[1]], [to[0] + dx, to[1]], '#ff7a1e');
    stroke(grid, from, to, '#ffe68a');
  }

  // Nest: straws crossing, with twigs sticking out.
  ellipse(grid, 35, 60, 29, 9, straw.deep);
  ellipse(grid, 35, 63, 31, 8, straw.dark);
  ellipse(grid, 34, 62, 28, 6, straw.base);
  for (let x = 7; x < 60; x += 4) {
    const drop = Math.round(((x - 34) / 10) ** 2 / 2);
    stroke(grid, [x, 60 - drop + (x % 3)], [x + 8, 67 - (x % 2) - drop], x % 8 < 4 ? straw.light : straw.shine);
    stroke(grid, [x + 7, 59 - drop + (x % 4)], [x - 1, 66 - drop], straw.dark);
  }
  for (const [from, to] of [
    [[3, 53], [14, 60]], [[8, 48], [15, 57]], [[56, 57], [67, 52]], [[53, 56], [60, 47]], [[4, 67], [12, 64]], [[58, 64], [67, 66]],
  ] as [Corner, Corner][]) {
    stroke(grid, from, to, straw.light);
    stroke(grid, [from[0], from[1] + 1], [to[0], to[1] + 1], straw.dark);
  }
  gem(grid, 14, 62, tones('#e0a832'), 1.4);
  gem(grid, 55, 63, tones('#3fc06a'), 1.4);

  // Ledge of broken stone.
  polygon(grid, [[2, 69], [68, 69], [63, 77], [6, 77]], stone.base);
  rect(grid, 2, 69, 66, 1, stone.shine);
  rect(grid, 2, 70, 66, 1, stone.light);
  polygon(grid, [[10, 77], [59, 77], [50, 81], [40, 79], [34, 83], [27, 80], [19, 82]], stone.dark);
  for (const [x, y, w] of [[12, 72, 7], [31, 74, 6], [50, 72, 8], [22, 75, 4]]) {
    rect(grid, x, y, w, 1, stone.dark);
    rect(grid, x, y + 1, w - 2, 1, stone.light);
  }
  stroke(grid, [44, 71], [41, 77], stone.deep);
  outline(grid, '#120807');
  return grid;
}

/** A hanging scroll with a painted mountain, a column of brush strokes and a red seal. */
export function wallScroll(): Grid {
  const grid = blank(60, 98);
  const wood = tones('#5a2c1c');
  const paper = tones('#eadbb0');
  const silk = tones('#8e2f24');
  const ink = '#2a1c10';
  for (const x of [10, 49]) stroke(grid, [30, 2], [x, 12], '#c9a050');
  rect(grid, 28, 0, 5, 4, '#e8c060');
  rect(grid, 29, 1, 2, 1, '#fff0b0');

  // Silk with a woven pattern, and the paper on it.
  rect(grid, 7, 16, 46, 72, silk.base);
  for (let y = 20; y < 86; y += 5) {
    for (const x of [9, 50]) {
      dot(grid, x, y, '#d8a850');
      dot(grid, x, y + 2, silk.dark);
    }
  }
  rect(grid, 7, 16, 1, 72, silk.light);
  rect(grid, 52, 16, 1, 72, silk.dark);
  rect(grid, 11, 23, 38, 58, '#d8a850');
  rect(grid, 12, 24, 36, 56, paper.base);
  rect(grid, 12, 24, 36, 1, paper.dark);
  rect(grid, 12, 25, 2, 55, paper.light);

  // Sun, three rows of mountains with mist between them, and birds.
  ellipse(grid, 23, 35, 5, 5, '#c9452f');
  ellipse(grid, 22, 34, 3, 3, '#e0694a');
  polygon(grid, [[12, 64], [19, 51], [25, 56], [33, 41], [40, 52], [48, 58], [48, 66], [12, 66]], '#9aaaa0');
  polygon(grid, [[33, 41], [29, 49], [32, 47], [34, 51], [37, 48]], '#e8ebe0');
  rect(grid, 12, 61, 36, 3, paper.light);
  polygon(grid, [[12, 70], [12, 62], [20, 55], [27, 64], [34, 70]], '#6a7a74');
  stroke(grid, [20, 56], [14, 62], '#8a9a92');
  polygon(grid, [[28, 71], [40, 59], [48, 66], [48, 71]], '#566660');
  rect(grid, 12, 68, 24, 2, paper.light);
  rect(grid, 30, 70, 18, 1, paper.light);
  polygon(grid, [[12, 80], [12, 73], [22, 70], [33, 76], [37, 80]], '#3f4f4a');
  for (const [x, y] of [[31, 33], [35, 36]]) {
    dot(grid, x - 1, y - 1, ink);
    dot(grid, x, y, ink);
    dot(grid, x + 1, y - 1, ink);
  }
  // A bent pine on the near hill.
  stroke(grid, [18, 74], [19, 69], ink);
  stroke(grid, [19, 69], [17, 64], ink);
  for (const [x, y, w] of [[13, 66, 9], [15, 63, 6], [18, 69, 7], [15, 61, 4]]) {
    rect(grid, x, y, w, 2, '#2f4a30');
    rect(grid, x + 1, y, w - 3, 1, '#4f7048');
  }
  // Brush strokes down the right side.
  for (const y of [27, 36, 45]) {
    stroke(grid, [40, y + 1], [45, y], ink);
    stroke(grid, [42, y - 1], [42, y + 3], ink);
    stroke(grid, [42, y + 3], [39, y + 6], ink);
    stroke(grid, [43, y + 3], [46, y + 6], ink);
    if (y !== 36) stroke(grid, [40, y + 4], [45, y + 4], ink);
  }
  rect(grid, 40, 73, 6, 6, '#b8301f');
  for (const [x, y] of [[41, 74], [43, 74], [42, 76], [44, 77], [41, 77]]) dot(grid, x, y, paper.light);

  // Rods with their knobs.
  for (const y of [10, 87]) {
    rect(grid, 4, y, 52, 7, wood.base);
    rect(grid, 4, y + 1, 52, 1, wood.shine);
    rect(grid, 4, y + 2, 52, 1, wood.light);
    rect(grid, 4, y + 5, 52, 2, wood.dark);
    for (const x of [1, 54]) {
      rect(grid, x, y - 1, 5, 9, '#d8a850');
      rect(grid, x, y - 1, 1, 9, '#f4d488');
      rect(grid, x + 4, y - 1, 1, 9, '#97752f');
      rect(grid, x + 1, y + 3, 3, 1, '#97752f');
    }
  }
  outline(grid, '#1e0c06');
  return grid;
}

/** An eight-sided mirror framed in jade, with the trigrams around it. */
export function jadeMirror(): Grid {
  const grid = blank(72, 93);
  const jade = tones('#4fa88c');
  const gold = tones('#e0b84f');
  const water = tones('#7fb8d0');
  const middle: Corner = [36, 43];
  /** The corners of an octagon around the middle. */
  const octagon = (r: number): Corner[] =>
    Array.from({ length: 8 }, (_, i) => {
      const angle = ((i + 0.5) * Math.PI) / 4;
      return [middle[0] + Math.cos(angle) * r, middle[1] + Math.sin(angle) * r];
    });
  ellipse(grid, 36, 4.5, 4.5, 4.5, gold.base);
  ellipse(grid, 36, 4.5, 2, 2, '');
  dot(grid, 33, 2, gold.shine);
  polygon(grid, octagon(37), gold.dark);
  polygon(grid, octagon(36), gold.base);
  polygon(grid, [middle, ...octagon(36).slice(3, 7)], gold.light);
  polygon(grid, octagon(33.5), jade.base);
  // Each side of the frame catches the light its own way.
  const corners = octagon(33.5);
  const faces = [jade.dark, jade.dark, jade.base, jade.light, jade.light, jade.light, jade.base];
  faces.forEach((color, i) => polygon(grid, [middle, corners[i], corners[i + 1]], color));
  for (const corner of corners) stroke(grid, middle, [Math.round(corner[0]), Math.round(corner[1])], jade.dark);
  polygon(grid, octagon(21), gold.shine);
  polygon(grid, octagon(20), gold.base);
  polygon(grid, octagon(18.5), gold.dark);
  // Three lines on each side: whole or broken.
  for (let side = 0; side < 8; side++) {
    const angle = (side * Math.PI) / 4;
    const [out, along] = [[Math.cos(angle), Math.sin(angle)], [-Math.sin(angle), Math.cos(angle)]];
    for (let bar = 0; bar < 3; bar++) {
      const distance = 21.8 + bar * 3.2;
      for (let step = -5; step <= 5; step += 0.5) {
        if (Math.abs(step) < 1.5 && (side >> bar) & 1) continue;
        dot(
          grid,
          Math.floor(middle[0] + out[0] * distance + along[0] * step),
          Math.floor(middle[1] + out[1] * distance + along[1] * step),
          jade.deep,
        );
      }
    }
  }
  // The mirror, like still water.
  ellipse(grid, 36, 43, 16.5, 16.5, water.dark);
  ellipse(grid, 35, 42, 14.5, 14.5, water.base);
  ellipse(grid, 33, 39, 9, 9, water.light);
  for (const [from, to, color] of [
    [[25, 44], [36, 31], '#ffffff'], [[26, 45], [37, 32], '#ffffff'], [[29, 47], [38, 37], water.shine],
  ] as [Corner, Corner, string][]) {
    stroke(grid, from, to, color);
  }
  star(grid, 42, 49, 4, tones('#fff3b0'));
  for (const [x, y] of [[35, 53], [46, 41]]) dot(grid, x, y, '#ffffff');
  // Cord, knot and tassel.
  rect(grid, 35, 77, 2, 3, gold.dark);
  gem(grid, 35, 82, jade, 1.3);
  rect(grid, 31, 86, 10, 1, gold.shine);
  for (let x = 31; x < 41; x++) rect(grid, x, 87, 1, 3 + ((x * 3) % 3), x % 2 ? gold.base : gold.dark);
  outline(grid, '#082a26');
  return grid;
}
