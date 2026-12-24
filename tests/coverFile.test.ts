import { describe, expect, it } from 'vitest';
import { coverSize } from '../src/lib/paint/coverFile';
import { fitsAsCover, MAX_COVER_BYTES } from '../src/lib/search/common';

describe('the size of an uploaded cover', () => {
  it('makes big photos smaller and keeps their proportions', () => {
    expect(coverSize({ width: 3000, height: 4000 })).toEqual({ width: 700, height: 933 });
    expect(coverSize({ width: 4000, height: 3000 })).toEqual({ width: 700, height: 525 });
    expect(coverSize({ width: 1000, height: 4000 })).toEqual({ width: 250, height: 1000 });
  });

  it('never makes a picture bigger, nor smaller than one pixel', () => {
    expect(coverSize({ width: 70, height: 100 })).toEqual({ width: 70, height: 100 });
    expect(coverSize({ width: 10_000, height: 1 })).toEqual({ width: 700, height: 1 });
  });
});

it('keeps only the kinds of picture and sizes that a backup accepts', () => {
  expect(fitsAsCover(new Blob(['a'], { type: 'image/png' }))).toBe(true);
  expect(fitsAsCover(new Blob(['a'], { type: 'image/svg+xml' }))).toBe(false);
  expect(fitsAsCover(new Blob([new Uint8Array(MAX_COVER_BYTES + 1)], { type: 'image/png' }))).toBe(false);
});
