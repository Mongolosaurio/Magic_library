// Turns a picture file you choose (a photo, a scan) into the cover of a book.
import { fitsAsCover } from '../search/common';
import { shownPart, type Size, type View } from './crop';

/** Largest size kept: twice what the screen shows, for sharp screens. Photos are far bigger. */
const LARGEST = { width: 700, height: 1000 };

/** What the file window offers. Anything else the browser can read is fine too. */
export const COVER_FILES = 'image/png,image/jpeg,image/webp,image/gif,image/avif';

/** A chosen file, ready to be shown. Call `forget` when it is no longer on screen. */
export interface Picture extends Size {
  file: File;
  image: HTMLImageElement;
  forget: () => void;
}

/** Opens a file. Returns nothing if it is not a picture this browser can read. */
export async function openPicture(file: File): Promise<Picture | undefined> {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  const forget = () => URL.revokeObjectURL(image.src);
  try {
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (width && height) return { file, image, width, height, forget };
  } catch {
    // Not a picture, or a damaged one.
  }
  forget();
  return undefined;
}

/** The size of a picture made to fit in the largest cover, with the same proportions. Never bigger than it was. */
export function coverSize({ width, height }: Size): Size {
  const scale = Math.min(1, LARGEST.width / width, LARGEST.height / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Cuts out the part you chose, made smaller if needed so that the library and its backups
 * stay light. Returns nothing if the browser could not do it.
 */
export async function cutCover(picture: Picture, view: View): Promise<Blob | undefined> {
  const { file, image } = picture;
  const part = shownPart(picture, view);
  const { width, height } = coverSize(part);
  try {
    // Small, and nothing to cut: kept as it is. The copy no longer depends on the file on the disk.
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
    paper.drawImage(image, part.x, part.y, part.width, part.height, 0, 0, width, height);
    const cover = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.88));
    return cover ?? undefined;
  } catch {
    return undefined;
  }
}
