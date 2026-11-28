import { describe, expect, it } from 'vitest';
import { balance, fitTitle, MIN_SIZE, type Measure } from '../src/lib/layout/spineTitle';

// Every letter (and space) is 0.6 of the size wide: like a pixel font.
const measure: Measure = (text, size) => text.length * size * 0.6;
const words = (lines: string[]) => lines.join(' ').split(' ');

describe('spine titles', () => {
  it('keep a title that fits on one line as it is', () => {
    expect(fitTitle('Dune', { length: 90, thickness: 20 }, measure, { direction: 'down' })).toEqual({
      lines: ['Dune'],
      size: 12,
      across: false,
    });
  });

  it('use two balanced lines before getting smaller, never splitting words', () => {
    // 19 letters at 12 px is 137 px: too long for 90.
    const fit = fitTitle('El nombre del viento', { length: 90, thickness: 30 }, measure, { direction: 'down' });
    expect(fit.size).toBe(12);
    expect(fit.lines).toEqual(['El nombre', 'del viento']);
  });

  it('shrink the letters when thin books allow only one line', () => {
    const fit = fitTitle('Solo Leveling', { length: 80, thickness: 14 }, measure, { direction: 'down' });
    expect(fit.lines).toEqual(['Solo Leveling']);
    expect(fit.size).toBeLessThan(12);
    expect(measure(fit.lines[0], fit.size)).toBeLessThanOrEqual(80);
  });

  it('use three lines only on thick books', () => {
    const title = 'The Lord of the Rings: The Fellowship of the Ring';
    const thick = fitTitle(title, { length: 110, thickness: 42 }, measure, { direction: 'down' });
    expect(thick.lines).toHaveLength(3);
    expect(words(thick.lines)).toEqual(title.split(' '));
    const thin = fitTitle(title, { length: 110, thickness: 20 }, measure, { direction: 'down' });
    expect(thin.lines.length).toBeLessThanOrEqual(2);
  });

  it('cut the end with "…" only when nothing else fits, at the smallest size', () => {
    const fit = fitTitle('A very long title that cannot possibly fit on such a small spine at all', { length: 60, thickness: 12 }, measure, { direction: 'down' });
    expect(fit.size).toBe(MIN_SIZE);
    expect(fit.lines).toHaveLength(1);
    expect(fit.lines[0].endsWith('…')).toBe(true);
    expect(measure(fit.lines[0], fit.size)).toBeLessThanOrEqual(60);
  });

  it('cut a single word only if it is longer than the whole spine', () => {
    const fit = fitTitle('Supercalifragilisticexpialidocious', { length: 50, thickness: 12 }, measure, { direction: 'down' });
    expect(fit.lines[0].endsWith('…')).toBe(true);
    expect(measure(fit.lines[0], fit.size)).toBeLessThanOrEqual(50);
  });

  it('write short titles across thick books by themselves', () => {
    expect(fitTitle('1984', { length: 90, thickness: 40 }, measure)).toMatchObject({ lines: ['1984'], across: true });
    expect(fitTitle('It', { length: 90, thickness: 20 }, measure)).toMatchObject({ across: true });
    // Too long across: along the spine instead.
    expect(fitTitle('Cien años de soledad', { length: 100, thickness: 40 }, measure).across).toBe(false);
  });

  it('follow the chosen direction', () => {
    expect(fitTitle('1984', { length: 90, thickness: 40 }, measure, { direction: 'down' }).across).toBe(false);
    const across = fitTitle('Cien años de soledad', { length: 100, thickness: 40 }, measure, { direction: 'across' });
    expect(across.across).toBe(true);
    expect(across.lines.every((line) => measure(line, across.size) <= 40)).toBe(true);
  });

  it('leave an empty title empty', () => {
    expect(fitTitle('   ', { length: 90, thickness: 20 }, measure).lines).toEqual([]);
  });

  it('balance lines so that none is much longer', () => {
    expect(balance('aaaa b c dddd'.split(' '), 2, measure, 10)).toEqual(['aaaa b', 'c dddd']);
    expect(balance(['one'], 2, measure, 10)).toBeUndefined();
  });
});
