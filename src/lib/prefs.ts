// Small per-device preferences (language, theme...). Storage can be blocked, hence the try.
export function readPref(key: string): string | null {
  try {
    return localStorage.getItem(`libreria.${key}`);
  } catch {
    return null;
  }
}

export function writePref(key: string, value: string): void {
  try {
    localStorage.setItem(`libreria.${key}`, value);
  } catch {
    // The preference is simply not remembered.
  }
}
