// Which part of a picture is shown as a cover: moving it, zooming it, and staying inside it.

export interface Size { width: number; height: number }

/** `x` and `y` are the point of the picture at the center of the cover, in its own pixels. */
export interface View { x: number; y: number; zoom: number }

/** The shape of a cover, as wide as 7 for every 10 of height. */
export const COVER_SHAPE = 7 / 10;
/** At 1 the picture just fills the cover. */
export const ZOOM = { min: 1, max: 5 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The middle of the picture, as big a part as possible. */
export const startView = ({ width, height }: Size): View => ({ x: width / 2, y: height / 2, zoom: ZOOM.min });

/** The part of the picture that is shown, in its own pixels. */
export function shownPart(picture: Size, { x, y, zoom }: View): Size & { x: number; y: number } {
  const width = Math.min(picture.width, picture.height * COVER_SHAPE) / zoom;
  const height = width / COVER_SHAPE;
  return { x: x - width / 2, y: y - height / 2, width, height };
}

/** The closest view that leaves no empty space at the sides. */
function keepInside(picture: Size, view: View): View {
  const zoom = clamp(view.zoom, ZOOM.min, ZOOM.max);
  const { width, height } = shownPart(picture, { ...view, zoom });
  return {
    x: clamp(view.x, width / 2, picture.width - width / 2),
    y: clamp(view.y, height / 2, picture.height - height / 2),
    zoom,
  };
}

/** Drags the picture. `dx` and `dy` are parts of the cover: 1 is its whole width or height. */
export function moveView(picture: Size, view: View, dx: number, dy: number): View {
  const { width, height } = shownPart(picture, view);
  return keepInside(picture, { ...view, x: view.x - dx * width, y: view.y - dy * height });
}

/** Zooms around a point of the cover (0 to 1 on each side), which stays where it is. */
export function zoomView(picture: Size, view: View, zoom: number, at = { x: 0.5, y: 0.5 }): View {
  const wanted = clamp(zoom, ZOOM.min, ZOOM.max);
  const before = shownPart(picture, view);
  const after = shownPart(picture, { ...view, zoom: wanted });
  return keepInside(picture, {
    x: view.x + (at.x - 0.5) * (before.width - after.width),
    y: view.y + (at.y - 0.5) * (before.height - after.height),
    zoom: wanted,
  });
}
