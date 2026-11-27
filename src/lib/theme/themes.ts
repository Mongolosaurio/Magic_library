// The theme on screen, applied to the page through CSS variables.
import { derived, writable } from 'svelte/store';
import { artUrl, toArt } from '../paint/art';
import { readPref, writePref } from '../prefs';
import { themeIds, themes, type ThemeId } from './definitions';
import { texture } from './textures';

export { themeIds, themes, type ThemeId };

/** The theme chosen in Settings. */
export const theme = writable<ThemeId>(
  themeIds.find((id) => id === readPref('theme')) ?? 'tower',
);

/** The style of the open bookcase, if it has one of its own. */
export const ownStyle = writable<ThemeId | undefined>(undefined);

/** What is on screen: the style of the open bookcase, or else the theme in Settings. */
export const activeTheme = derived([theme, ownStyle], ([chosen, own]) => own ?? chosen);

theme.subscribe((id) => writePref('theme', id));

activeTheme.subscribe((id) => {
  const { colors, wallpaper, texture: kind } = themes[id];
  const root = document.documentElement.style;
  for (const [name, value] of Object.entries(colors)) root.setProperty(`--${name}`, value);
  root.setProperty('--wood-image', artUrl(toArt(texture(kind, colors))));
  root.setProperty('--wallpaper', artUrl(toArt(wallpaper)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.bg);
});
