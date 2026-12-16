// The style of windows and of the top bar, following your choices and the theme on screen.
import { derived } from 'svelte/store';
import { library } from '../data/library';
import { themes } from './definitions';
import { menuStyle } from './menuLook';
import { activeTheme } from './themes';

export const menus = derived([library, activeTheme], ([state, id]) =>
  menuStyle(state.data?.menu, themes[id].colors),
);
