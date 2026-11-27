// The chosen theme, applied to the page through CSS variables.
import { writable } from 'svelte/store';
import { artUrl, toArt } from '../paint/art';
import { readPref, writePref } from '../prefs';
import { themeIds, themes, type ThemeId } from './definitions';
import { texture } from './textures';

export { themeIds, themes, type ThemeId };

export const theme = writable<ThemeId>(
  themeIds.find((id) => id === readPref('theme')) ?? 'tower',
);

theme.subscribe((id) => {
  writePref('theme', id);
  const { colors, wallpaper, texture: kind } = themes[id];
  const root = document.documentElement.style;
  for (const [name, value] of Object.entries(colors)) root.setProperty(`--${name}`, value);
  root.setProperty('--wood-image', artUrl(toArt(texture(kind, colors))));
  root.setProperty('--wallpaper', artUrl(toArt(wallpaper)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.bg);
});
