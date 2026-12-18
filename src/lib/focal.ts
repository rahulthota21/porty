// The focal point of a picture: the spot that must stay in view when the picture is cropped
// to a shape. Stored as "x% y%" (whole percentages) and used as CSS object-position.

export type Focal = { x: number; y: number };
const CENTER: Focal = { x: 50, y: 50 };
const PATTERN = /^(100|\d{1,2})% (100|\d{1,2})%$/;

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/** The saved point, or the center when nothing valid is saved. */
export function parseFocal(value: unknown): Focal {
  const m = typeof value === "string" ? PATTERN.exec(value) : null;
  return m ? { x: Number(m[1]), y: Number(m[2]) } : CENTER;
}

export function formatFocal(x: number, y: number): string {
  return `${clamp(x)}% ${clamp(y)}%`;
}

/** A safe object-position for the page: only a valid saved point is ever used. */
export function focalPosition(value: unknown): string {
  const { x, y } = parseFocal(value);
  return formatFocal(x, y);
}

/** Where a click landed inside the picture, as percentages of its width and height. */
export function focalFromClick(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Focal {
  if (rect.width <= 0 || rect.height <= 0) return CENTER;
  return {
    x: clamp(((clientX - rect.left) / rect.width) * 100),
    y: clamp(((clientY - rect.top) / rect.height) * 100),
  };
}
