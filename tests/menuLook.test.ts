import { describe, expect, it } from 'vitest';
import { themes } from '../src/lib/theme/definitions';
import { contrast, menuStyle, menuVars } from '../src/lib/theme/menuLook';

const theme = themes.tower.colors;

describe('menu colors and font', () => {
  it('change nothing until something is chosen', () => {
    expect(menuVars({}, theme)).toEqual({});
    expect(menuStyle(undefined, theme)).toBe('');
  });

  it.each(['#ffffff', '#f1e4c3', '#000000', '#171226', '#808080', '#d04040'])(
    'keep text and titles readable on %s',
    (background) => {
      const vars = menuVars({ background }, theme);
      expect(contrast(vars.text, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(vars.text, vars.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(vars.accent, background)).toBeGreaterThanOrEqual(3);
    },
  );

  it('use a chosen highlight as it is, with readable text on it', () => {
    expect(menuVars({ accent: '#102080' }, theme)).toEqual({ accent: '#102080', 'accent-text': '#ffffff' });
    expect(menuVars({ accent: '#f0f080' }, theme)['accent-text']).toBe('#000000');
  });

  it('make the border tones from one color', () => {
    expect(Object.keys(menuVars({ border: '#336699' }, theme))).toEqual(['wood', 'wood-light', 'wood-dark', 'wood-text']);
  });

  it('keep the selected tab readable on a dark and a light border', () => {
    expect(menuVars({ background: '#ffffff', border: '#201008' }, theme)['wood-text']).toBe('#ffffff');
    expect(menuVars({ border: '#f0e0c0' }, theme)['wood-text']).toBe('#000000');
  });

  it('set the font, ignoring one that is not a font id', () => {
    expect(menuStyle({ font: 'cinzel' }, theme)).toContain("font-family: 'Cinzel'");
    expect(menuStyle({ font: 'x; color: red' }, theme)).toBe('');
  });
});
