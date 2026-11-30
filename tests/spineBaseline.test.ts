// The normal drawing of every form must never change: books you already have keep their look.
import { expect, it } from 'vitest';
import { BOOK_KINDS, EMBLEMS, SHAPES, SPINE_PATTERNS } from '../src/lib/data/types';
import { drawSpine, type SpineLook } from '../src/lib/theme/spine/draw';

const extras: Partial<SpineLook>[] = [
  {},
  { emblem: EMBLEMS[0], metal: 'iron', fittings: 'both', volume: 12 },
];

/** A short number that changes if any letter of the text does. */
function fingerprint(text: string, start: number): number {
  let hash = start;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0;
  return hash;
}

it.each(BOOK_KINDS)('draws the normal %s exactly as before', (kind) => {
  let hash = 2166136261;
  for (const pattern of SPINE_PATTERNS) {
    for (const shape of SHAPES) {
      for (const [width, height] of [[24, 90], [36, 120], [48, 140]]) {
        for (const extra of extras) {
          const look = { width, height, kind, pattern, shape, color: '#8e2f3c', accent: '#f4c95d', ...extra };
          hash = fingerprint(JSON.stringify(drawSpine(look)), hash);
        }
      }
    }
  }
  expect(hash.toString(16)).toMatchSnapshot();
});
