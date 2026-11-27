import { describe, expect, it } from 'vitest';
import { ROW_WIDTH, widestRow } from '../src/lib/layout/sizes';
import { themes } from '../src/lib/theme/definitions';
import { drawGround, GROUND_HEIGHT } from '../src/lib/theme/room/ground';
import { HORIZON, sideWidth } from '../src/lib/theme/room/projection';
import { drawSideWall, wallPoint, type Scene } from '../src/lib/theme/room/sidewall';

describe('side walls', () => {
  const scene: Scene = {
    width: 960,
    height: 700,
    tile: themes.tower.wallpaper,
    background: themes.tower.colors.bg,
    skirting: { wood: '#111111', light: '#222222', dark: '#333333' },
  };
  const corner = sideWidth(960);

  it('are left out on small screens', () => {
    expect(sideWidth(195)).toBe(0);
    expect(corner).toBe(86);
  });

  it('continue the back wall at the corner', () => {
    for (const x of [corner, 960 - corner]) {
      const point = wallPoint(x, -120, 960);
      expect(point.along).toBeCloseTo(x);
      expect(point.up).toBeCloseTo(-120);
    }
  });

  it('shrink the pattern towards the corner and stand on a slanted foot', () => {
    // Further from the corner (nearer to us), the foot of the wall is lower.
    const back = 480 - corner;
    const foot = HORIZON * (480 / back - 1);
    expect(wallPoint(0, foot, 960).up).toBeCloseTo(0);
    expect(foot).toBeGreaterThan(30);
    expect(foot).toBeLessThan(GROUND_HEIGHT);
  });

  it.each(['left', 'right'] as const)('draws the %s wall down to the floor', (side) => {
    const grid = drawSideWall(side, scene);
    const lowest = (column: number) => {
      for (let y = grid.height - 1; y >= 0; y--) if (grid.cells[y * grid.width + column]) return y;
      return -1;
    };
    const edge = side === 'left' ? 0 : grid.width - 1;
    const inner = side === 'left' ? corner - 1 : grid.width - corner;
    expect(lowest(edge)).toBeGreaterThan(lowest(inner));
    // The wall reaches the top of the page, with no holes at its outer side.
    expect(grid.cells[edge]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('cast a shadow on the floor', () => {
    const floor = { kind: 'wood', colors: { wood: '#808080', 'wood-light': '#909090', 'wood-dark': '#707070' } } as const;
    const open = drawGround(960, { floor });
    const walled = drawGround(960, { floor, walls: true });
    // A point just inside the foot of the left wall, near the back.
    const at = 40 * 960 + 480 - Math.floor((480 - corner) * 1.2) + 2;
    expect(walled.cells[at]).not.toBe(open.cells[at]);
  });
});

describe('row width', () => {
  it('grows with the height of the screen, within limits', () => {
    expect(widestRow(500)).toBe(ROW_WIDTH * 1.25);
    expect(widestRow(1080)).toBe(1139);
    expect(widestRow(2000)).toBe(ROW_WIDTH * 2);
  });
});
