// The real outline of a book: scrolls are narrower than their rollers, crystals end in a
// point, crowns have spikes. The effects that go around a book follow it, so that there is
// never a gap between the magic and the book.
import type { Grid } from '../paint/art';

/**
 * Which points of a picture are drawn, as a short text that can travel to the worker and
 * tell two outlines apart: how many empty points, then how many drawn, then empty again...
 * A picture without empty points (a painted spine) needs none.
 */
export function outlineOf({ cells }: Grid): string | undefined {
  const runs: number[] = [];
  let drawn = false;
  let count = 0;
  for (const cell of cells) {
    if (!!cell !== drawn) {
      runs.push(count);
      drawn = !drawn;
      count = 0;
    }
    count++;
  }
  runs.push(count);
  return runs.length === 2 && !runs[0] ? undefined : runs.join();
}

export interface Contour {
  /** Whether a point is on the book. */
  inside(x: number, y: number): boolean;
  /** First and last point of the book in each row. */
  left: number[];
  right: number[];
  /** First and last point of the book in each column. */
  top: number[];
  bottom: number[];
  /** The height of the head at any place across the book, without small notches and spikes. */
  head(x: number): number;
  /** Moves a place beside or across a full rectangle to the same place of this book. */
  hug(x: number, y: number): number;
  /** The points of the book that touch the air: from outside, the nearest one is always here. */
  border: [number, number][];
}

/** Each number averaged with its neighbours, `reach` to each side. */
function smooth(values: number[], reach: number): number[] {
  return values.map((_, i) => {
    const near = values.slice(Math.max(0, i - reach), i + reach + 1);
    return near.reduce((sum, value) => sum + value, 0) / near.length;
  });
}

/** Fills the lines where the book has no point with the nearest line that has. */
function filled(values: number[]): number[] {
  return values.map((value, i) => {
    for (let away = 0; away < values.length; away++) {
      for (const near of [values[i + away], values[i - away]]) if (near !== undefined && near >= 0) return near;
    }
    return value;
  });
}

const at = (values: number[], i: number) => values[Math.max(0, Math.min(values.length - 1, Math.round(i)))];

interface Outlined {
  width: number;
  height: number;
  outline?: string;
}

/** The points of the book row by row: 1 where it is drawn. */
function maskOf({ width: w, height: h, outline }: Outlined): Uint8Array {
  const mask = new Uint8Array(w * h).fill(outline ? 0 : 1);
  if (outline) {
    let from = 0;
    outline.split(',').map(Number).forEach((count, i) => {
      if (i % 2) mask.fill(1, from, from + count);
      from += count;
    });
  }
  return mask;
}

/**
 * Where something that hangs over the head, `wide` points from `x`, rests on the book: the
 * lowest point of the head under it, so that all of its end touches the book.
 */
export function restOn(book: Outlined, x: number, wide: number): number {
  const mask = maskOf(book);
  const tops = Array.from({ length: wide }, (_, i) => {
    let y = 0;
    while (y < book.height && !mask[y * book.width + x + i]) y++;
    return y;
  });
  return Math.max(0, ...tops.filter((y) => y < book.height));
}

export function contourOf(book: Outlined): Contour {
  const { width: w, height: h } = book;
  const mask = maskOf(book);
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;

  const columns = Array.from({ length: w }, (_, x) => x);
  const rows = Array.from({ length: h }, (_, y) => y);
  const left = filled(rows.map((y) => columns.findIndex((x) => inside(x, y))));
  const right = filled(rows.map((y) => columns.map((x) => inside(x, y)).lastIndexOf(true)));
  const top = filled(columns.map((x) => rows.findIndex((y) => inside(x, y))));
  const bottom = filled(columns.map((x) => rows.map((y) => inside(x, y)).lastIndexOf(true)));

  // Never all the way to the middle: what climbs both sides of a pointed book must not cross.
  const most = Math.max(0, w / 2 - 4);
  const fromLeft = smooth(left, 4).map((gap) => Math.min(most, gap));
  const fromRight = smooth(right.map((x) => w - 1 - x), 4).map((gap) => Math.min(most, gap));
  // The very edge may start lower, where a scroll is wider than its rollers: that is not the head.
  const heads = smooth(top.map((y, x) => Math.min(y, top[Math.max(3, Math.min(w - 4, x))])), 3);

  return {
    inside, left, right, top, bottom,
    head: (x) => at(heads, x),
    hug: (x, y) => {
      const across = Math.max(0, Math.min(1, x / (w - 1)));
      return x + at(fromLeft, y) * (1 - across) - at(fromRight, y) * across;
    },
    border: rows.flatMap((y) => columns
      .filter((x) => inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1)))
      .map((x): [number, number] => [x, y])),
  };
}

/** The way around the book, clockwise from the left end of its head, with its corners a little rounded. */
export function wayAround({ left, right, top, bottom }: Contour): [number, number][] {
  const w = top.length;
  const sides = (from: number) => left.map((_, y) => y).slice(from);
  const points: [number, number][] = [
    ...top.map((y, x): [number, number] => [x, y]),
    ...sides(top[w - 1]).map((y): [number, number] => [right[y], y]),
    ...bottom.map((y, x): [number, number] => [x, y]).reverse(),
    ...sides(top[0]).map((y): [number, number] => [left[y], y]).reverse(),
  ];
  const reach = 3;
  const n = points.length;
  return points.map((_, i) => {
    let [x, y] = [0, 0];
    for (let d = -reach; d <= reach; d++) {
      const near = points[(i + d + n) % n];
      x += near[0];
      y += near[1];
    }
    return [x / (reach * 2 + 1), y / (reach * 2 + 1)];
  });
}
