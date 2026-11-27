// Light, floating sparks, candles and the furniture of the room. A choice of this device, not part of the backup.
import { writable } from 'svelte/store';
import { readPref, writePref } from '../prefs';
import { PIECES, type Piece } from './furniture';

export const LIGHTS = ['dim', 'normal', 'bright'] as const;
export const PARTICLES = { off: 0, few: 14, many: 40 } as const;

export interface Ambience {
  light: (typeof LIGHTS)[number];
  particles: keyof typeof PARTICLES;
  candles: boolean;
  /** Which pieces of the room are shown. */
  room: Record<Piece, boolean>;
}

function saved(): Ambience {
  const particles = readPref('particles');
  const hidden = readPref('hidden-furniture')?.split(',') ?? [];
  return {
    light: LIGHTS.find((light) => light === readPref('light')) ?? 'normal',
    particles: particles === 'off' || particles === 'many' ? particles : 'few',
    candles: readPref('candles') !== 'off',
    // We remember the pieces switched off, so that new ones appear by default.
    room: Object.fromEntries(
      PIECES.map((piece) => [piece, !hidden.includes(piece)]),
    ) as Ambience['room'],
  };
}

export const ambience = writable<Ambience>(saved());

ambience.subscribe(({ light, particles, candles, room }) => {
  writePref('hidden-furniture', PIECES.filter((piece) => !room[piece]).join());
  writePref('light', light);
  writePref('particles', particles);
  writePref('candles', candles ? 'on' : 'off');
});
