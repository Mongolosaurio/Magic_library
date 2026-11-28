import { describe, expect, it } from 'vitest';
import { formatDate, isDay, readDay } from '../src/lib/dates';
import { en } from '../src/lib/i18n/en';
import { es } from '../src/lib/i18n/es';
import { rowLabel } from '../src/lib/layout/move';
import type { LibraryData } from '../src/lib/data/types';

describe('dates', () => {
  it('accept only real days written as YYYY-MM-DD', () => {
    expect(readDay('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
    for (const wrong of ['2025-02-29', '2026-02-30', '2026-13-01', '2026', '0999-01-01', 'soon', '', undefined]) {
      expect(isDay(wrong), String(wrong)).toBe(false);
    }
  });

  it('write real days in words, and anything else as it is', () => {
    expect(formatDate('2026-03-01', 'en-US')).toBe('March 1, 2026');
    expect(formatDate('2026-02-30', 'en-US')).toBe('2026-02-30');
    expect(formatDate('last summer', 'en-US')).toBe('last summer');
  });
});

it('names a row by its name, or its number in its own bookcase', () => {
  const data = {
    rows: [
      { id: 'a1', bookcaseId: 'a', name: '', position: 0 },
      { id: 'b2', bookcaseId: 'b', name: '', position: 1 },
      { id: 'b1', bookcaseId: 'b', name: 'Poems', position: 0 },
      { id: 'b3', bookcaseId: 'b', name: '', position: 2 },
    ],
  } as LibraryData;
  expect(rowLabel(data, 'b3')).toBe('3');
  expect(rowLabel(data, 'b1')).toBe('Poems');
  expect(rowLabel(data, 'a1')).toBe('1');
});

it('uses the same placeholders in English and Spanish', () => {
  const holes = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const key of Object.keys(en) as (keyof typeof en)[]) {
    expect(holes(es[key]), key).toEqual(holes(en[key]));
  }
});
