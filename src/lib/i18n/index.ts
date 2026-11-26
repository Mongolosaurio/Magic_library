import { derived, writable } from 'svelte/store';
import { setAriaStrings } from 'svelte-dnd-action';
import { readPref, writePref } from '../prefs';
import { en, type Messages } from './en';
import { es } from './es';

export const languages = { es: 'Español', en: 'English' };
export type Language = keyof typeof languages;

const messages: Record<Language, Messages> = { es, en };

function initialLanguage(): Language {
  const saved = readPref('language');
  if (saved === 'es' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export const language = writable<Language>(initialLanguage());

language.subscribe((value) => {
  writePref('language', value);
  document.documentElement.lang = value;
  document.title = messages[value].appName;
  setAriaStrings({ zoneActiveInstruction: messages[value].dragInstructions });
});

/** In components: `$t('save')` or `$t('confirmDeleteBook', { name })`. */
export const t = derived(
  language,
  (value) =>
    (key: keyof Messages, params: Record<string, string | number> = {}): string =>
      messages[value][key].replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? '')),
);
