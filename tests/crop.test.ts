import { describe, expect, it } from 'vitest';
import { COVER_SHAPE, moveView, shownPart, startView, ZOOM, zoomView } from '../src/lib/paint/crop';

const wide = { width: 4000, height: 1000 };
const tall = { width: 700, height: 3000 };

describe('the part of a picture shown as a cover', () => {
  it('starts in the middle, as big as possible and with the shape of a cover', () => {
    const expected = [[wide, [1650, 0, 700, 1000]], [tall, [0, 1000, 700, 1000]]] as const;
    for (const [picture, numbers] of expected) {
      const { x, y, width, height } = shownPart(picture, startView(picture));
      [x, y, width, height].forEach((value, i) => expect(value).toBeCloseTo(numbers[i]));
    }
  });

  it('follows the finger: dragging to the right shows more of the left', () => {
    const moved = moveView(wide, startView(wide), 0.5, 0);
    expect(shownPart(wide, moved).x).toBeCloseTo(1300);
  });

  it('never leaves the picture', () => {
    for (const picture of [wide, tall]) {
      for (const [dx, dy] of [[99, 99], [-99, -99]]) {
        for (const zoom of [1, 2.5, 99]) {
          const view = moveView(picture, zoomView(picture, startView(picture), zoom), dx, dy);
          const part = shownPart(picture, zoomView(picture, view, 1.2));
          for (const { x, y, width, height } of [shownPart(picture, view), part]) {
            expect(x).toBeGreaterThanOrEqual(-1e-6);
            expect(y).toBeGreaterThanOrEqual(-1e-6);
            expect(x + width).toBeLessThanOrEqual(picture.width + 1e-6);
            expect(y + height).toBeLessThanOrEqual(picture.height + 1e-6);
            expect(width / height).toBeCloseTo(COVER_SHAPE);
          }
        }
      }
    }
  });

  it('keeps the zoom within its limits', () => {
    expect(zoomView(wide, startView(wide), 99).zoom).toBe(ZOOM.max);
    expect(zoomView(wide, startView(wide), 0.1).zoom).toBe(ZOOM.min);
  });

  it('zooms around the point under the finger', () => {
    const at = { x: 0.25, y: 0.75 };
    const under = (view: ReturnType<typeof startView>) => {
      const part = shownPart(wide, view);
      return [part.x + at.x * part.width, part.y + at.y * part.height];
    };
    const before = startView(wide);
    const [x, y] = under(zoomView(wide, before, 3, at));
    expect(x).toBeCloseTo(under(before)[0]);
    expect(y).toBeCloseTo(under(before)[1]);
  });
});
