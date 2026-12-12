// The normal drawing of every form must never change: books you already have keep their look.
import { expect, it } from 'vitest';
import { EMBLEMS, SHAPES, type BookKind, type SpinePattern } from '../src/lib/data/types';
import { drawSpine, type SpineLook } from '../src/lib/theme/spine/draw';

// Written here and not taken from the app: new choices must not change these numbers.
const KINDS: BookKind[] = ['book', 'worn', 'paper', 'bamboo', 'paperback', 'grimoire', 'jacket'];
const PATTERNS: SpinePattern[] = ['plain', 'bands', 'runes', 'gems', 'stars', 'scales', 'vines', 'chains', 'checkers'];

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

function fingerprintOf(kind: BookKind, patterns: SpinePattern[]): string {
  let hash = 2166136261;
  for (const pattern of patterns) {
    for (const shape of SHAPES) {
      for (const [width, height] of [[24, 90], [36, 120], [48, 140]]) {
        for (const extra of extras) {
          const look = { width, height, kind, pattern, shape, color: '#8e2f3c', accent: '#f4c95d', ...extra };
          hash = fingerprint(JSON.stringify(drawSpine(look)), hash);
        }
      }
    }
  }
  return hash.toString(16);
}

it.each(KINDS)('draws the normal %s exactly as before', (kind) => {
  expect(fingerprintOf(kind, PATTERNS)).toMatchSnapshot();
});

it.each(['book', 'worn'] as const)('draws the plain %s exactly as before', (kind) => {
  expect(fingerprintOf(kind, ['plain'])).toMatchSnapshot();
});
