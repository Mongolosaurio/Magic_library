export function byPosition<T extends { position: number }>(a: T, b: T): number {
  return a.position - b.position;
}

export function nextPosition(items: { position: number }[]): number {
  return items.reduce((next, item) => Math.max(next, item.position + 1), 0);
}
