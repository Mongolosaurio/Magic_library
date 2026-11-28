// Display cases drawn as pixel art, one pixel per shelf unit: a wooden or metal
// cabinet with walls and floor seen in perspective, and two glass doors in front.
import type { BookcaseLook, CaseStyle } from '../data/types';
import { CASE_FRAME, CASE_HEIGHT } from '../layout/sizes';
import { artKey, artUrl, blank, toArt, toGrid, type Grid } from '../paint/art';
import { mix, shade } from '../paint/color';
import { dot, ellipse, polygon, rect, type Corner } from '../paint/shapes';
import { lookColors, plainTexture } from './materials';
import type { Texture, Wood } from './textures';

/** Height of the base, which holds the name plate. */
export const CASE_BASE = 18;
/** Width of each post of the frame. The rest of `CASE_FRAME` is the inner wall. */
export const CASE_POST = 4;
/** How far back the floor of the case reaches. */
const FLOOR = 5;

type Top = NonNullable<CaseStyle['top']>;

/** Space above the opening. */
export const topSize = (top: Top = 'cornice') => (top === 'cornice' ? 10 : 18);

/** Shaped tops rise a little higher, so that books keep their room. */
export const caseHeight = (top?: Top) => CASE_HEIGHT + topSize(top) - topSize();

export interface CasePaint {
  /** Color of the frame material at each pixel. */
  material: (x: number, y: number) => string;
  /** Knobs, hinges and ornaments. */
  trim: string;
  back: string;
  /** Color of the glass, with its transparency: "#rrggbbaa". */
  glass: string;
}

const METALS = {
  gold: { color: '#c9962c', trim: '#b8394a' },
  iron: { color: '#5b606b', trim: '#c3c8d4' },
  jade: { color: '#3f8f72', trim: '#f0cd6a' },
};
const TINTS = { blue: '#4aa3ff', green: '#57d17f', amber: '#ffb03a' };

/** The materials of a case: its own choices, then those of the bookcase. */
type Look = (BookcaseLook & { frame?: CaseStyle['frame'] }) | undefined;
type CaseTheme = { colors: Wood & { back: string; glass: string }; texture: Texture };

// The same choices give the same paint object, so its drawings can be kept (see CaseArt).
const paints = new Map<string, CasePaint>();

export function casePaint(style: CaseStyle, look: Look, theme: CaseTheme): CasePaint {
  const key = JSON.stringify([
    style.frame, style.glass, look?.frame, look?.material,
    look?.woodArt && artKey(look.woodArt), theme.colors, theme.texture,
  ]);
  let paint = paints.get(key);
  if (!paint) {
    paint = makePaint(style, look, theme);
    paints.set(key, paint);
    if (paints.size > 100) paints.delete(paints.keys().next().value!);
  }
  return paint;
}

function makePaint(style: CaseStyle, look: Look, theme: CaseTheme): CasePaint {
  const colors = lookColors(look, theme.colors);
  const frame = style.frame ?? look?.frame ?? 'wood';
  const tint = style.glass && style.glass !== 'clear' ? TINTS[style.glass] : undefined;
  const glass = tint ? `${tint}30` : `${colors.glass}1f`;
  // Colored glass also colors the inside, so it shows with the doors open.
  const behind = tint ? mix(colors.back, tint, 0.28) : colors.back;
  if (frame !== 'wood') {
    const { color, trim } = METALS[frame];
    // A few faint glints.
    const shine = shade(color, 0.14);
    const material = (x: number, y: number) => ((x + 2 * y) % 29 < 2 ? shine : color);
    return { material, trim, back: behind, glass };
  }
  // Wood follows the bookcase, painted or not, a little lighter to stand out.
  const tile = look?.woodArt ? toGrid(look.woodArt) : plainTexture(look, theme);
  // A wood tile has few colors: each is made lighter once, not once per pixel.
  const lighter = new Map<string, string>();
  const light = (color: string) => {
    let result = lighter.get(color);
    if (!result) lighter.set(color, (result = shade(color, 0.16)));
    return result;
  };
  return {
    material: (x, y) => light(tile.cells[(y % tile.height) * tile.width + (x % tile.width)] || colors.wood),
    trim: '#e3b23c',
    back: behind,
    glass,
  };
}

/** A drawing on which areas are filled with the material, lighter or darker. */
function canvas(width: number, height: number, paint: CasePaint) {
  const grid = blank(width, height);
  const cache = new Map<string, string>();
  const tone = (color: string, amount: number) => {
    const key = color + amount;
    if (!cache.has(key)) cache.set(key, shade(color, amount));
    return cache.get(key)!;
  };
  const put = (x: number, y: number, amount: number) =>
    dot(grid, x, y, tone(paint.material(x, y), amount));
  const fill = (x: number, y: number, w: number, h: number, amount: number) => {
    for (let row = y; row < y + h; row++) {
      for (let column = x; column < x + w; column++) put(column, row, amount);
    }
  };
  const shape = (corners: Corner[], amount: number) => {
    const mask = blank(width, height);
    polygon(mask, corners, '#');
    mask.cells.forEach((inside, i) => inside && put(i % width, Math.floor(i / width), amount));
  };
  /** A small metal piece with a shadow under it. */
  const stud = (x: number, y: number, w = 2, h = 2) => {
    rect(grid, x, y + 1, w, h, tone(paint.trim, -0.55));
    rect(grid, x, y, w, h, paint.trim);
    dot(grid, x, y, tone(paint.trim, 0.45));
  };
  return { grid, tone, put, fill, shape, stud };
}

/** Everything behind the books: inside, frame, base and top. */
export function drawCabinet(width: number, height: number, top: Top, paint: CasePaint): Grid {
  const { grid, tone, put, fill, shape, stud } = canvas(width, height, paint);
  const above = topSize(top);
  const floor = height - CASE_BASE;
  const middle = Math.floor(width / 2);

  // The back: boards, darker under the top.
  for (let y = above; y < floor; y++) {
    const shadow = y < above + 4 ? -0.4 : y < above + 9 ? -0.2 : 0;
    for (let x = CASE_POST; x < width - CASE_POST; x++) {
      const seam = (x - middle + 640) % 14 === 0 ? -0.25 : 0.05;
      dot(grid, x, y, tone(paint.back, seam + shadow));
    }
  }
  // Inner walls and floor, meeting in the back corners.
  const back = floor - FLOOR;
  shape([[CASE_POST, above], [CASE_FRAME, above], [CASE_FRAME, back], [CASE_POST, floor]], -0.35);
  shape([[width - CASE_FRAME, above], [width - CASE_POST, above], [width - CASE_POST, floor], [width - CASE_FRAME, back]], -0.5);
  shape([[CASE_FRAME, back], [width - CASE_FRAME, back], [width - CASE_POST, floor], [CASE_POST, floor]], -0.1);

  // Posts, lit from the left.
  [-0.6, 0.3, 0, -0.35].forEach((amount, x) => fill(x, above, 1, floor - above, amount));
  [0.15, 0, -0.3, -0.6].forEach((amount, x) => fill(width - CASE_POST + x, above, 1, floor - above, amount));

  // Base with two small feet.
  [0.35, 0.1, ...Array<number>(11).fill(0), -0.15, -0.3, -0.55].forEach((amount, row) =>
    fill(0, floor + row, width, 1, amount),
  );
  fill(0, floor, 1, CASE_BASE - 2, -0.6);
  fill(width - 1, floor, 1, CASE_BASE - 2, -0.6);
  for (const x of [1, width - 9]) {
    fill(x, height - 2, 8, 1, -0.3);
    fill(x + 1, height - 1, 6, 1, -0.6);
  }
  for (const x of [3, width - 5]) {
    stud(x, floor + 3);
    stud(x, floor + 10);
  }

  if (top === 'cornice') {
    [-0.6, 0.35, 0.05, 0.05, -0.35].forEach((amount, y) => fill(0, y, width, 1, amount));
    [0.2, 0, 0, -0.25, -0.55].forEach((amount, y) => fill(1, 5 + y, width - 2, 1, amount));
    fill(0, 0, 1, 5, -0.6);
    fill(width - 1, 0, 1, 5, -0.6);
    stud(middle - 3, 2, 6, 1);
    stud(middle - 1, 1, 2, 3);
    stud(2, 6);
    stud(width - 4, 6);
    return grid;
  }

  // A crest, round or pointed, resting on a band.
  const base = above - 6;
  const crest = blank(width, height);
  if (top === 'arch') ellipse(crest, width / 2, base, width / 2, base, '#');
  else polygon(crest, [[0, base], [width / 2, 0], [width, base]], '#');
  for (let x = 0; x < width; x++) {
    let depth = 0;
    for (let y = 0; y < base; y++) {
      if (!crest.cells[y * width + x]) continue;
      // Outline, a highlight under it, then the face.
      put(x, y, depth === 0 ? -0.6 : depth === 1 ? 0.35 : 0);
      depth++;
    }
  }
  [-0.5, 0.3, 0.05, 0, -0.25, -0.55].forEach((amount, y) => fill(0, base + y, width, 1, amount));
  if (top === 'arch') {
    // A rising sun.
    ellipse(grid, width / 2, base, 7, 6, paint.trim);
    rect(grid, 0, base, width, 1, tone(paint.material(0, base), -0.5));
    stud(middle - 1, 2, 2, 2);
  } else {
    stud(middle - 2, 5, 4, 3);
    stud(middle - 1, 0, 2, 3);
  }
  stud(2, base + 2);
  stud(width - 4, base + 2);
  return grid;
}

/** One glass door. Its hinges are on one side and its knob near the other. */
export function drawDoor(
  width: number,
  height: number,
  hinge: 'left' | 'right',
  paint: CasePaint,
): Grid {
  const { grid, fill, stud } = canvas(width, height, paint);
  rect(grid, 0, 0, width, height, paint.glass);
  // Light falling across the glass, in two slanted bands.
  const start = Math.round(width * 0.55);
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const across = x + Math.floor(y / 2) - start;
      if (across >= 0 && across < 6) dot(grid, x, y, '#ffffff2e');
      else if (across >= 10 && across < 12) dot(grid, x, y, '#ffffff1f');
    }
  }
  // Frame of the door.
  fill(0, 0, width, 1, -0.45);
  fill(0, 1, width, 1, 0.2);
  fill(0, height - 2, width, 1, 0.05);
  fill(0, height - 1, width, 1, -0.5);
  fill(0, 0, 1, height, -0.45);
  fill(1, 1, 1, height - 2, 0.2);
  fill(width - 2, 1, 1, height - 2, 0.05);
  fill(width - 1, 0, 1, height, -0.5);

  const atHinge = hinge === 'left' ? 0 : width - 2;
  stud(atHinge, 10, 2, 5);
  stud(atHinge, height - 17, 2, 5);
  stud(hinge === 'left' ? width - 5 : 3, Math.floor(height / 2) - 2, 2, 4);
  return grid;
}

// Drawings are kept once made: drawing them is slow and many cases look alike.
const drawn = new WeakMap<CasePaint, Map<string, string>>();

/** The picture called `name` for this paint, drawn by `draw` the first time only. */
export function casePicture(paint: CasePaint, name: string, draw: () => Grid): string {
  let pictures = drawn.get(paint);
  if (!pictures) drawn.set(paint, (pictures = new Map()));
  let url = pictures.get(name);
  if (!url) pictures.set(name, (url = artUrl(toArt(draw()))));
  return url;
}
