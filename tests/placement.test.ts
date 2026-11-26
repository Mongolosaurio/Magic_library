import { describe, expect, it } from 'vitest';
import { firstFree, freeSpot, GAP, planDrop, type Span } from '../src/lib/layout/placement';

const span = (id: string, x: number, width = 30): Span => ({ id, x, width });
const drop = (others: Span[], x: number, capacity = 200, width = 30) =>
  planDrop(others, { id: 'new', width }, x, capacity);

/** Applies a plan and checks that nothing overlaps or sticks out. */
function expectTidy(others: Span[], x: number, capacity: number, width = 30) {
  const plan = drop(others, x, capacity, width)!;
  const result = [...others, span('new', 0, width)]
    .map((item) => ({ ...item, x: plan.get(item.id) ?? item.x }))
    .sort((a, b) => a.x - b.x);
  expect(result[0].x).toBeGreaterThanOrEqual(0);
  for (let i = 1; i < result.length; i++) {
    expect(result[i].x).toBeGreaterThanOrEqual(result[i - 1].x + result[i - 1].width + GAP);
  }
  expect(result.at(-1)!.x + result.at(-1)!.width).toBeLessThanOrEqual(capacity);
}

describe('placing things on a shelf', () => {
  it('drops anywhere on free space, leaving gaps', () => {
    expect(drop([span('a', 0)], 120)).toEqual(new Map([['new', 120]]));
  });

  it('stays inside the walls', () => {
    expect(drop([], -50)).toEqual(new Map([['new', 0]]));
    expect(drop([], 900)).toEqual(new Map([['new', 170]]));
  });

  it('uses a very close free spot instead of moving the neighbour', () => {
    expect(drop([span('a', 50)], 72)).toEqual(new Map([['new', 82]]));
  });

  it('pushes neighbours aside when dropped on top of them', () => {
    const plan = drop([span('a', 60), span('b', 92)], 76)!;
    expect(plan.get('new')).toBe(76);
    expect(plan.get('a')).toBe(76 - GAP - 30);
    expect(plan.get('b')).toBe(76 + 30 + GAP);
  });

  it('pushes a whole line of neighbours, stopping at the wall', () => {
    const others = [span('a', 0), span('b', 32), span('c', 64)];
    const plan = drop(others, 30)!;
    expect(plan.get('new')).toBe(32);
    expect(plan.get('a')).toBeUndefined();
    expect(plan.get('b')).toBe(64);
    expect(plan.get('c')).toBe(96);
  });

  it('says when there is no room', () => {
    const others = [span('a', 0), span('b', 32), span('c', 64)];
    expect(drop(others, 20, 120)).toBeNull();
    expect(drop([], 0, 20)).toBeNull();
  });

  it('squeezes into a row that only has room in separate gaps', () => {
    const others = [span('a', 20), span('b', 70), span('c', 120)];
    expect(freeSpot(others, 30, 80, 150)).toBeNull();
    expectTidy(others, 80, 150);
  });

  it('never overlaps, wherever it is dropped', () => {
    const others = [span('a', 5, 40), span('b', 47, 25), span('c', 110, 60), span('d', 200, 30)];
    for (let x = -10; x <= 260; x += 3) expectTidy(others, x, 240);
  });

  it('finds the leftmost free spot', () => {
    expect(firstFree([span('a', 0), span('b', 100)], 30, 200)).toBe(32);
    expect(firstFree([span('a', 0, 200)], 30, 200)).toBeNull();
  });

  it('keeps the order when something grows', () => {
    const plan = planDrop([span('b', 52)], { id: 'a', width: 90 }, 20, 200, 35)!;
    expect(plan.get('a')).toBe(20);
    expect(plan.get('b')).toBe(112);
  });
});
