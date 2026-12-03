// Sheets, bookmark sizes and the imposition: where each bookmark sits on the
// sheet, and which bookmark sits behind which when the sheet prints double-sided.
// All numbers are millimetres. Sheets are landscape, so the bookmarks stand upright.

export const SHEETS = {
  letter: { w: 279.4, h: 215.9, label: 'US Letter' },
  a4: { w: 297, h: 210, label: 'A4' },
};
export const SHEET_IDS = Object.keys(SHEETS);
export const DEFAULT_SHEET = 'letter';

export const SIZES = {
  '2x6': { w: 50.8, h: 152.4, label: '2 × 6 in' },
  '50x180': { w: 50, h: 180, label: '50 × 180 mm' },
};
export const SIZE_IDS = Object.keys(SIZES);
/** The size that suits each sheet when the file does not pick one. */
export const DEFAULT_SIZE = { letter: '2x6', a4: '50x180' };

export const FLIPS = ['short', 'long'];
export const DEFAULT_FLIP = 'short';

export const COLS = 4;
export const GAP = 14; // between bookmarks
export const BLEED = 3; // background that runs past the cut line
export const MARK_OFFSET = 3.5; // crop mark starts this far from the corner
export const MARK_LENGTH = 3;

/** Top-left corner of each of the four slots, left to right. */
export function layout(sheetId, sizeId) {
  const sheet = SHEETS[sheetId];
  const size = SIZES[sizeId];
  const total = COLS * size.w + (COLS - 1) * GAP;
  const x0 = (sheet.w - total) / 2;
  const y = (sheet.h - size.h) / 2;
  return Array.from({ length: COLS }, (_, i) => ({ x: x0 + i * (size.w + GAP), y }));
}

/**
 * Which bookmark fills each front slot. One or two bookmarks repeat to fill
 * the sheet (a set of 4 fills it exactly); three leave the last slot empty.
 * Returns an array of 4: a bookmark index, or null for an empty slot.
 */
export function frontSlots(count) {
  return Array.from({ length: COLS }, (_, i) => (COLS % count === 0 ? i % count : i < count ? i : null));
}

/**
 * The back page. Flipping on the short edge turns the sheet left to right, so
 * the columns run in reverse. Flipping on the long edge keeps the columns.
 * Either way, each back sits directly behind its own front.
 */
export function backSlots(count, flip) {
  const front = frontSlots(count);
  return flip === 'long' ? front : front.slice().reverse();
}
