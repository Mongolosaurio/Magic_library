// Turns a picture file you choose (a photo, a scan) into the cover of a book.
import { fitsAsCover } from '../search/common';

/** Largest size kept: twice what the screen shows, for sharp screens. Photos are far bigger. */
const LARGEST = { width: 700, height: 1000 };

/** What the file window offers. Anything else the browser can read is fine too. */
export const COVER_FILES = 'image/png,image/jpeg,image/webp,image/gif,image/avif';

/** The size of a picture made to fit in the largest cover, with the same proportions. Never bigger than it was. */
export function coverSize(width: number, height: number): { width: number; height: number } {
  const scale = Math.min(1, LARGEST.width / width, LARGEST.height / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * The picture, made smaller if needed so that the library and its backups stay light.
 * Returns nothing if the file is not a picture this browser can read.
 */
export async function coverFromFile(file: File): Promise<Blob | undefined> {
  let picture: ImageBitmap | undefined;
  try {
    picture = await createImageBitmap(file);
    const { width, height } = coverSize(picture.width, picture.height);
    // Already small: kept as it is. The copy no longer depends on the file on the disk.
    if (width === picture.width && height === picture.height && fitsAsCover(file)) {
      return new Blob([await file.arrayBuffer()], { type: file.type });
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const paper = canvas.getContext('2d')!;
    // JPEG has no see-through parts: without this they would turn black.
    paper.fillStyle = '#fff';
    paper.fillRect(0, 0, width, height);
    paper.imageSmoothingQuality = 'high';
    paper.drawImage(picture, 0, 0, width, height);
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.88));
    return small ?? undefined;
  } catch {
    return undefined;
  } finally {
    picture?.close();
  }
}
