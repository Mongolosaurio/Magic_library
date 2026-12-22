// The side walls of the room, seen in perspective. Like the floor (see
// `projection.ts`), we work out for each pixel of the screen which point of the
// wall is seen there. Both share the same vanishing point, so they fit together.
// All sizes are art pixels (2 on screen).
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { shade } from '../../paint/color';
import { GROUND_HEIGHT } from './ground';
import { DEPTH, HORIZON, sideWidth } from './projection';

/** How strongly the pattern shrinks towards the corner, matching the floor. */
const REACH = (HORIZON * DEPTH) / GROUND_HEIGHT;
/** Pixels of soft shadow on the back wall, next to each corner. */
const SOFT = 4;
const SKIRTING = ['light', 'wood', 'wood', 'wood', 'wood', 'dark', 'wood', 'dark'] as const;

export interface Scene {
  /** Size of the whole page. It may end in .5. */
  width: number;
  height: number;
  /** The repeating wall pattern. Empty pixels show the background color. */
  tile: Grid;
  background: string;
  /** Colors of the skirting board, if there is a floor to put it on. */
  skirting: Record<(typeof SKIRTING)[number], string>;
}

/**
 * The point of a side wall seen at screen position `x`, `y` (`y` counts from the
 * back edge of the floor, negative above it). `along` and `up` continue the
 * pattern of the back wall; `depth` is the distance from the corner.
 */
export function wallPoint(x: number, y: number, width: number) {
  const middle = width / 2;
  const back = middle - sideWidth(width);
  const scale = Math.abs(x - middle) / back;
  const depth = REACH * (1 - 1 / scale);
  return {
    along: middle + Math.sign(x - middle) * (back + depth),
    up: (y + HORIZON) / scale - HORIZON,
    depth,
  };
}

/** Size of the drawing of a side wall. */
export const sideWallSize = ({ width, height }: Scene) => ({ width: sideWidth(width) + SOFT, height: Math.ceil(height) });

/**
 * Draws one side wall, from the top of the page down to where it meets the floor. `put`
 * gets the place of each pixel and its color, already translated by `translate`.
 *
 * On a tall page there are millions of pixels, but each column of the picture is one
 * single line of the wall, with the same light from top to bottom: its colors are worked
 * out once and then only looked up.
 */
function eachPixel<T>(side: 'left' | 'right', scene: Scene, translate: (color: string) => T, put: (at: number, color: T) => void) {
  const { width, height, tile, background, skirting } = scene;
  const { width: columns, height: rows } = sideWallSize(scene);
  const corner = width / 2 - sideWidth(width);
  // The walls have few colors and few lights: each pair is worked out once.
  const cache = new Map<number, Map<string, T>>();
  const darker = (color: string, light: number) => {
    const amount = Math.round(light * 100) / 100;
    let ofLight = cache.get(amount);
    if (!ofLight) cache.set(amount, (ofLight = new Map()));
    let result = ofLight.get(color);
    if (result === undefined) ofLight.set(color, (result = translate(shade(color, -amount))));
    return result;
  };
  const wrap = (value: number, by: number) => ((Math.floor(value) % by) + by) % by;

  // The drawing is placed against the bottom and the side of the page.
  const floorLine = height - GROUND_HEIGHT;
  for (let column = 0; column < columns; column++) {
    const x = (side === 'left' ? 0 : width - columns) + column + 0.5;
    const aside = Math.abs(x - width / 2);
    // Next to the corner it is still the back wall: only its shadow.
    const flat = aside < corner;
    const { along, depth } = flat ? { along: x, depth: 0 } : wallPoint(x, 0, width);
    const scale = aside / corner;
    // How dark the column is. Every other pixel (`jitter`) softens the steps.
    const darkness = [0, 1].map((jitter) => {
      if (flat) return corner - aside < 1 + jitter ? 0.22 : 0.1;
      const near = depth + jitter * 3;
      return near < 6 ? 0.42 : near < 18 ? 0.3 : 0.2;
    });
    // One turn of the pattern in this column, lit in both ways.
    const line = Array.from({ length: tile.height }, (_, y) => tile.cells[y * tile.width + wrap(along, tile.width)] || background);
    const lit = darkness.map((amount) => line.map((color) => darker(color, amount)));

    for (let row = 0; row < rows; row++) {
      const y = row + 0.5 - rows + GROUND_HEIGHT;
      const up = flat ? y : (y + HORIZON) / scale - HORIZON;
      // From here down it is all floor.
      if (up >= 0) break;
      const jitter = (row + column) % 2;
      const spot = wrap(floorLine + up, tile.height);
      let color = lit[jitter][spot];
      if (up >= -SKIRTING.length) color = darker(skirting[SKIRTING[Math.floor(up) + SKIRTING.length]], darkness[jitter]);
      else if (up >= -SKIRTING.length - 1) color = darker(line[spot], darkness[jitter] + 0.25);
      put(row * columns + column, color);
    }
  }
}

/** One side wall as a drawing. */
export function drawSideWall(side: 'left' | 'right', scene: Scene): Grid {
  const { width, height } = sideWallSize(scene);
  const grid = blank(width, height);
  eachPixel(side, scene, (color) => color, (at, color) => (grid.cells[at] = color));
  return grid;
}

/** The same, straight into the pixels of a canvas (see `paintNumbers`): much faster. */
export function paintSideWall(side: 'left' | 'right', scene: Scene, pixels: Uint32Array): void {
  eachPixel(side, scene, pixelNumber, (at, color) => (pixels[at] = color));
}
