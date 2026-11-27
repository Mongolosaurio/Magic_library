// The floor of each kind: given a point of the floor, which color is there.
import { shade } from '../../paint/color';
import { mod, noise, type Spot } from './projection';

export interface FloorColors {
  wood: string;
  'wood-light': string;
  'wood-dark': string;
}

export type FloorKind = 'wood' | 'stone' | 'jade' | 'rock';

type Painter = (spot: Spot) => string;

/** Boards running away from you, with grain, joints and nails. */
function planks({ wood, ...colors }: FloorColors): Painter {
  const boards = [wood, shade(wood, 0.07), shade(wood, -0.09), shade(wood, 0.03)];
  const dark = colors['wood-dark'];
  const light = colors['wood-light'];
  const gap = shade(dark, -0.35);
  return ({ u, z }) => {
    const board = Math.floor(u / 26);
    const across = mod(u, 26);
    const along = mod(z + noise(board) * 90, 78);
    if (across < 2.2 || along < 2.4) return gap;
    if (across < 3.8 || along < 4.4) return light;
    if (across > 24 || along > 75.5) return dark;
    // A nail near each end of a board.
    if (Math.abs(across - 13) < 2 && (Math.abs(along - 9) < 1.8 || Math.abs(along - 70) < 1.8)) {
      return along % 1 < 0.5 && across < 13 ? light : gap;
    }
    // Grain: short streaks that follow the board.
    const streak = noise(board * 31 + Math.floor(across / 2.5), Math.floor((z + board * 17) / 13));
    if (streak < 0.12) return dark;
    if (streak > 0.9) return light;
    return boards[Math.floor(noise(board, 7) * boards.length)];
  };
}

/** Large slabs of stone with bevelled edges and speckles. */
function slabs({ wood, ...colors }: FloorColors): Painter {
  const stones = [wood, shade(wood, 0.08), shade(wood, -0.1)];
  const dark = colors['wood-dark'];
  const light = colors['wood-light'];
  const mortar = shade(dark, -0.35);
  return ({ u, z }) => {
    const row = Math.floor(z / 34);
    const shifted = u + (row % 2) * 29;
    const column = Math.floor(shifted / 58);
    const x = mod(shifted, 58);
    const y = mod(z, 34);
    if (x < 3 || y < 3) return mortar;
    if (x < 5.5 || y > 31) return light;
    if (x > 55 || y < 5.5) return dark;
    const speck = noise(Math.floor(u / 2), Math.floor(z / 2));
    if (speck < 0.05) return dark;
    if (speck > 0.96) return light;
    return stones[Math.floor(noise(column, row) * stones.length)];
  };
}

/** Broken cave rock: irregular pieces, deep cracks and flecks of gold. */
function rock({ wood, ...colors }: FloorColors): Painter {
  const pieces = [wood, shade(wood, 0.09), shade(wood, -0.12), shade(wood, -0.04)];
  const dark = colors['wood-dark'];
  const light = colors['wood-light'];
  const crack = shade(dark, -0.5);
  const size = 36;
  return ({ u, z }) => {
    // Each piece surrounds a point scattered in a square; the nearest point wins.
    let first = Infinity;
    let second = Infinity;
    let owner = 0;
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const cx = Math.floor(u / size) + i;
        const cy = Math.floor(z / size) + j;
        const dx = u - (cx + noise(cx, cy)) * size;
        const dy = z - (cy + noise(cy + 99, cx)) * size;
        const distance = Math.hypot(dx, dy);
        if (distance < first) {
          [second, first] = [first, distance];
          owner = noise(cx * 7, cy * 13);
        } else if (distance < second) second = distance;
      }
    }
    const edge = second - first;
    if (edge < 2.6) return crack;
    if (edge < 5) return dark;
    const speck = noise(Math.floor(u / 2.5), Math.floor(z / 2.5));
    if (speck > 0.988) return '#d9a838';
    if (speck > 0.93) return light;
    if (speck < 0.06) return dark;
    return pieces[Math.floor(owner * pieces.length)];
  };
}

/** Polished jade tiles with golden inlay and pale veins. */
function jadeTiles({ wood, ...colors }: FloorColors): Painter {
  const light = colors['wood-light'];
  const dark = colors['wood-dark'];
  const gold = '#d9b85c';
  return ({ u, z }) => {
    const column = Math.floor(u / 44);
    const row = Math.floor(z / 44);
    const x = mod(u, 44);
    const y = mod(z, 44);
    if (x < 2.6 || y < 2.6) return gold;
    if (x < 4.6 || y < 4.6) return dark;
    if (x > 42 || y > 42) return light;
    // A small golden flower where four tiles meet.
    const corner = Math.min(x, 44 - x) + Math.min(y, 44 - y);
    if (corner < 13 && corner > 9.5) return gold;
    const tile = (column + row) % 2 === 0 ? wood : shade(wood, 0.14);
    const vein = Math.sin((u + z * 1.7) / 7 + Math.sin(z / 5 + column) * 2.4);
    if (vein > 0.94) return light;
    if (noise(Math.floor(u / 3), Math.floor(z / 3)) < 0.08) return shade(tile, -0.12);
    return tile;
  };
}

export function floorPainter(kind: FloorKind, colors: FloorColors): Painter {
  return { wood: planks, stone: slabs, rock, jade: jadeTiles }[kind](colors);
}
