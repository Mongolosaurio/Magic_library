import { describe, expect, it } from 'vitest';
import { fontFamily, isFontFile, isFontId } from '../src/lib/fonts/fonts';

describe('fonts', () => {
  it('recognises font files by their first bytes', async () => {
    for (const start of ['OTTO', 'wOFF', 'wOF2', 'true', '\u0000\u0001\u0000\u0000']) {
      expect(await isFontFile(new Blob([`${start}rest`]))).toBe(true);
    }
    expect(await isFontFile(new Blob(['<svg></svg>']))).toBe(false);
    expect(await isFontFile(new Blob([]))).toBe(false);
  });

  it('only accepts known font ids', () => {
    expect(isFontId('cinzel')).toBe(true);
    expect(isFontId('custom:0a1b')).toBe(true);
    for (const bad of ['', 'toString', 'custom:', "custom:a'b", 'arial']) {
      expect(isFontId(bad), bad).toBe(false);
    }
  });

  it('writes the CSS name, falling back to the pixel font', () => {
    expect(fontFamily('vt323')).toBe("'VT323', 'Pixelify Sans', sans-serif");
    expect(fontFamily('custom:ff')).toContain("'custom-ff'");
    expect(fontFamily(undefined)).toBeUndefined();
  });
});
