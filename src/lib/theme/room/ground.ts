// The whole strip under the bookcase: floor and rug, as seen on screen.
import { shade } from '../../paint/color';
import { floorPainter, type FloorColors, type FloorKind } from './floor';
import { HORIZON, project, sideWidth } from './projection';
import { rugColor, type RugColors, type RugMotif } from './rug';

/** Height of the strip in art pixels (each is 2 pixels on screen). */
export const GROUND_HEIGHT = 72;

export interface Ground {
  floor?: { kind: FloorKind; colors: FloorColors };
  rug?: { motif: RugMotif; colors: RugColors };
  /** Whether side walls stand on the floor, casting a shadow. */
  walls?: boolean;
}

/** Where the rug lies, in floor units. */
export function rugPlace(width: number) {
  const half = Math.round(Math.min(width * 0.31, 330));
  return { left: -half, width: half * 2, front: 12, depth: 96 };
}

/** Every other pixel, used to soften the steps between light and shadow. */
const speckled = (x: number, y: number) => (x + y) % 2 === 0;

export function drawGround(width: number, { floor, rug, walls }: Ground) {
  const side = walls ? sideWidth(width) : 0;
  const floorAt = floor && floorPainter(floor.kind, floor.colors);
  const place = rugPlace(width);
  const rugAt = rug && rugColor(rug.motif, rug.colors, place.width, place.depth);
  const cache = new Map<string, string>();
  const darker = (color: string, amount: number) => {
    const key = color + amount;
    if (!cache.has(key)) cache.set(key, shade(color, -amount));
    return cache.get(key)!;
  };

  return project(width, GROUND_HEIGHT, ({ u, z }, x, y) => {
    const woven = rugAt?.(u - place.left, z - place.front) ?? '';
    // The rug casts a thin shadow towards the front.
    const shadow =
      rugAt && !woven && rugAt(u - place.left - 2, z - place.front + 3.5) !== '' ? 0.35 : 0;
    const color = woven || floorAt?.({ u, z }) || '';
    if (!color) return '';
    // Darker under the bookcase and towards the sides, in steps.
    const distance = y + (speckled(x, y) ? 0 : 3);
    const shadowed = distance < 6 ? 0.5 : distance < 14 ? 0.32 : distance < 26 ? 0.16 : 0;
    const out = Math.abs(x + 0.5 - width / 2);
    // Along the foot of a side wall, or else just towards the edges.
    const foot = ((width / 2 - side) * (y + 0.5 + HORIZON)) / HORIZON;
    const aside = side
      ? out > foot - (speckled(x, y) ? 7 : 4) ? 0.3 : 0
      : out / (width / 2) > (speckled(x, y) ? 0.9 : 0.93) ? 0.14 : 0;
    const total = Math.min(0.7, shadowed + aside + shadow);
    return total ? darker(color, Math.round(total * 100) / 100) : color;
  });
}
