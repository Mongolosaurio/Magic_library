// Where things go on a shelf. Plain calculations, with no screen or database.
// All measures are "shelf units": a row is always ROW_WIDTH units wide, and the
// screen scales it to fit.

/** Smallest space between two neighbours. */
export const GAP = 2;
/** If a free spot is this close to where you drop, nothing else needs to move. */
export const SNAP = 16;

export interface Span {
  id: string;
  /** Distance from the left wall. */
  x: number;
  width: number;
}

/** New left edge for every thing that has to move, by id. */
export type Positions = Map<string, number>;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const sorted = (spans: Span[]) => [...spans].sort((a, b) => a.x - b.x);
const room = (spans: Span[]) => spans.reduce((sum, span) => sum + span.width + GAP, 0);

/** Whether all of these widths could stand side by side. */
export function fits(others: Span[], width: number, capacity: number): boolean {
  return room(others) + width <= capacity;
}

/** The free stretches where something `width` wide can start: [first, last] pairs. */
function openings(others: Span[], width: number, capacity: number): [number, number][] {
  const result: [number, number][] = [];
  let start = 0;
  for (const other of sorted(others)) {
    const last = other.x - GAP - width;
    if (last >= start) result.push([start, last]);
    start = Math.max(start, other.x + other.width + GAP);
  }
  if (capacity - width >= start) result.push([start, capacity - width]);
  return result;
}

/** The free spot closest to `wantedX`, without moving anything else. */
export function freeSpot(
  others: Span[],
  width: number,
  wantedX: number,
  capacity: number,
): number | null {
  let best: number | null = null;
  for (const [first, last] of openings(others, width, capacity)) {
    const x = clamp(wantedX, first, last);
    if (best === null || Math.abs(x - wantedX) < Math.abs(best - wantedX)) best = x;
  }
  return best;
}

/** The leftmost free spot. */
export function firstFree(others: Span[], width: number, capacity: number): number | null {
  return openings(others, width, capacity)[0]?.[0] ?? null;
}

/**
 * Puts something at `wantedX`. If a free spot is very close, it goes there. Otherwise
 * the neighbours are pushed aside just enough. Returns null if there is no room.
 *
 * `others` must not overlap each other. `center` decides who goes left and who goes
 * right; pass the old center when something only changes width, to keep the order.
 */
export function planDrop(
  others: Span[],
  moving: { id: string; width: number },
  wantedX: number,
  capacity: number,
  center?: number,
): Positions | null {
  const { id, width } = moving;
  if (!fits(others, width, capacity)) return null;
  const wanted = clamp(Math.round(wantedX), 0, capacity - width);

  const free = freeSpot(others, width, wanted, capacity);
  if (free !== null && Math.abs(free - wanted) <= SNAP) return new Map([[id, free]]);

  const middle = center ?? wanted + width / 2;
  const ordered = sorted(others);
  const left = ordered.filter((other) => other.x + other.width / 2 < middle);
  const right = ordered.slice(left.length);
  const x = clamp(wanted, room(left), capacity - width - room(right));
  const positions: Positions = new Map([[id, x]]);

  let limit = x;
  for (const other of left.reverse()) {
    limit = Math.min(other.x, limit - GAP - other.width);
    if (limit !== other.x) positions.set(other.id, limit);
  }
  let end = x + width;
  for (const other of right) {
    const next = Math.max(other.x, end + GAP);
    if (next !== other.x) positions.set(other.id, next);
    end = next + other.width;
  }
  return positions;
}
