// Light, floating sparks and candles. A choice of this device, not part of the backup.
import { writable } from 'svelte/store';
import { readPref, writePref } from '../prefs';

export const LIGHTS = ['dim', 'normal', 'bright'] as const;
export const PARTICLES = { off: 0, few: 14, many: 40 } as const;

export interface Ambience {
  light: (typeof LIGHTS)[number];
  particles: keyof typeof PARTICLES;
  candles: boolean;
}

function saved(): Ambience {
  const particles = readPref('particles');
  return {
    light: LIGHTS.find((light) => light === readPref('light')) ?? 'normal',
    particles: particles === 'off' || particles === 'many' ? particles : 'few',
    candles: readPref('candles') !== 'off',
  };
}

export const ambience = writable<Ambience>(saved());

ambience.subscribe(({ light, particles, candles }) => {
  writePref('light', light);
  writePref('particles', particles);
  writePref('candles', candles ? 'on' : 'off');
});
