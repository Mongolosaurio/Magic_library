// The colors and font you chose for the menus, as CSS. Plain functions: no screen, no database.
import { fontFamily } from '../fonts/fonts';
import { mix, shade } from '../paint/color';
import type { MenuLook } from '../data/types';
import type { Theme } from './definitions';

/** How bright a "#rrggbb" color looks, from 0 (black) to 1 (white). */
function brightness(color: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** How different two colors are in brightness: 1 is the same, 21 is black on white. */
export function contrast(one: string, other: string): number {
  const [dark, light] = [brightness(one), brightness(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

/** Black or white, whichever reads better on the color. */
const textOn = (color: string) =>
  contrast(color, '#000000') > contrast(color, '#ffffff') ? '#000000' : '#ffffff';

/** The CSS variables that the choices replace. What is left out follows the theme. */
export function menuVars(look: MenuLook, theme: Theme['colors']): Record<string, string> {
  const vars: Record<string, string> = {};
  let accent = look.accent;
  if (look.background) {
    const text = textOn(look.background);
    const light = text === '#000000';
    Object.assign(vars, {
      panel: look.background,
      text,
      muted: mix(text, look.background, 0.2),
      // Behind what you type: further away from the color of the letters.
      bg: shade(look.background, light ? 0.4 : -0.3),
    });
    if (!accent) {
      // Titles are written in the accent: the one of the theme may not show on this color.
      accent = theme.accent;
      for (let step = 1; step <= 10 && contrast(accent, look.background) < 3; step++) {
        accent = mix(theme.accent, text, step / 10);
      }
    }
  }
  if (accent) Object.assign(vars, { accent, 'accent-text': textOn(accent) });
  if (look.border) {
    Object.assign(vars, {
      wood: look.border,
      'wood-light': shade(look.border, 0.25),
      'wood-dark': shade(look.border, -0.4),
    });
  }
  // The selected tab is written on the border color.
  if (look.background || look.border) vars['wood-text'] = textOn(look.border ?? theme.wood);
  return vars;
}

/** For the `style` attribute of a window or the top bar. Empty when nothing is chosen. */
export function menuStyle(look: MenuLook | undefined, theme: Theme['colors']): string {
  if (!look) return '';
  const parts = Object.entries(menuVars(look, theme)).map(([name, value]) => `--${name}: ${value}`);
  if (look.background) {
    parts.push('color: var(--text)', `color-scheme: ${textOn(look.background) === '#000000' ? 'light' : 'dark'}`);
  }
  const family = fontFamily(look.font);
  if (family) parts.push(`font-family: ${family}`);
  return parts.join('; ');
}
