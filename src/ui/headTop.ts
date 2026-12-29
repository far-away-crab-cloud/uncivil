// Where the head of a drawn figure is, read off the picture itself, so that a mark can sit on it whatever the figure is.

/** The top of the figure in a picture of w by h pixels, given how opaque each is (0 to 255): the first row with `least` solid pixels side by side, which a head or a mast's yard has and the point of a spear has not, and the middle of them. Null for an empty picture. */
export function headTop(alpha: (x: number, y: number) => number, w: number, h: number, least: number): { x: number; y: number } | null {
  for (let y = 0; y < h; y++)
    for (let x = 0, run = 0; x <= w; x++) {
      if (x < w && alpha(x, y) > 128) run++;
      else if (run >= least) return { x: x - run / 2, y };
      else run = 0;
    }
  return null;
}
