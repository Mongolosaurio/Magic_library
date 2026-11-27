// The side walls of the room, seen in perspective. Like the floor (see
// `projection.ts`), we work out for each pixel of the screen which point of the
// wall is seen there. Both share the same vanishing point, so they fit together.
// All sizes are art pixels (2 on screen).
import { blank, type Grid } from '../../paint/art';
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

/** One side wall, from the top of the page down to where it meets the floor. */
export function drawSideWall(side: 'left' | 'right', scene: Scene): Grid {
  const { width, height, tile, background, skirting } = scene;
  const columns = sideWidth(width) + SOFT;
  const rows = Math.ceil(height);
  const grid = blank(columns, rows);
  const corner = width / 2 - sideWidth(width);
  const cache = new Map<string, string>();
  const darker = (color: string, amount: number) => {
    const key = color + amount;
    if (!cache.has(key)) cache.set(key, shade(color, -amount));
    return cache.get(key)!;
  };
  const wrap = (value: number, by: number) => ((Math.floor(value) % by) + by) % by;
  const pattern = (x: number, y: number) =>
    tile.cells[wrap(y, tile.height) * tile.width + wrap(x, tile.width)] || background;

  // The drawing is placed against the bottom and the side of the page.
  const floorLine = height - GROUND_HEIGHT;
  for (let row = 0; row < rows; row++) {
    const y = row + 0.5 - rows + GROUND_HEIGHT;
    for (let column = 0; column < columns; column++) {
      const x = (side === 'left' ? 0 : width - columns) + column + 0.5;
      const aside = Math.abs(x - width / 2);
      const jitter = (row + column) % 2;
      let color: string;
      let up = y;
      let amount: number;
      if (aside < corner) {
        // Still the back wall: only its shadow near the corner.
        if (y >= 0) continue;
        color = pattern(x, floorLine + y);
        amount = corner - aside < 1 + jitter ? 0.22 : 0.1;
      } else {
        const point = wallPoint(x, y, width);
        if (point.up >= 0) continue;
        up = point.up;
        color = pattern(point.along, floorLine + up);
        const near = point.depth + jitter * 3;
        amount = near < 6 ? 0.42 : near < 18 ? 0.3 : 0.2;
      }
      if (up >= -SKIRTING.length) color = skirting[SKIRTING[Math.floor(up) + SKIRTING.length]];
      else if (up >= -SKIRTING.length - 1) amount += 0.25;
      grid.cells[row * columns + column] = darker(color, Math.round(amount * 100) / 100);
    }
  }
  return grid;
}
