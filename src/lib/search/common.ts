// What the search modules share: time limits, cover downloads, reading texts.

/** Largest cover accepted, from a search, a file or a backup: 2 MB. */
export const MAX_COVER_BYTES = 2 * 1024 * 1024;

/** Whether a picture can be kept as a cover: its kind and size are those backups accept. */
export function fitsAsCover({ type, size }: Blob): boolean {
  return /^image\/(png|jpeg|gif|webp)$/.test(type) && size <= MAX_COVER_BYTES;
}

/** How long to wait for a search site before giving up. */
const SEARCH_TIMEOUT_MS = 15_000;

/** Stops a search when the window closes or the site takes too long. */
export function searchSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(SEARCH_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

/** Returns nothing if the picture cannot be downloaded; the book then has a drawn cover. */
export async function downloadCover(url: string): Promise<Blob | undefined> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return undefined;
    const blob = await response.blob();
    return fitsAsCover(blob) ? blob : undefined;
  } catch {
    return undefined;
  }
}

/** A text with something in it, without spaces around; otherwise nothing. */
export function cleanText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}
