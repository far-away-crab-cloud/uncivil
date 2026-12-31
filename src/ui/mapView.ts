// Which part of a battle's map is in view when it is zoomed in with the mouse wheel (mapZoom.ts), apart from Phaser so that the tests can follow it.
import { MAP_X, MAP_Y, TILE } from './theme';

export interface Spot { x: number; y: number }
export interface Size { width: number; height: number }
/** The window on the screen that the map is seen through. */
export interface Pane { x: number; y: number; w: number; h: number }

/** The closest there is: a little help in a crowd, not another scale of the game. */
export const CLOSEST = 2;

/** The zoom after a turn of the wheel by `dy`, as the browser tells it. */
export const turned = (z: number, dy: number, least = 1): number => {
  const to = Math.min(CLOSEST, Math.max(least, z * Math.exp(-Math.max(-100, Math.min(100, dy)) * 0.0015)));
  return to < least + 0.02 ? least : to;
};

/** The window at the usual size: the map itself, beside the side panel. */
export const usual = (size: Size): Pane => ({ x: MAP_X, y: MAP_Y, w: size.width * TILE, h: size.height * TILE });

/** The window while the side panel is hidden: as much of this room as the map fills at this zoom, so that nothing beside the map comes into view. */
export const widened = (size: Size, room: { w: number; h: number }, z: number): Pane => ({ x: MAP_X, y: MAP_Y, w: Math.min(room.w, size.width * TILE * z), h: Math.min(room.h, size.height * TILE * z) });

/** The zoom at which the map is as wide as the room. */
export const filling = (size: Size, room: { w: number }): number => Math.max(1, room.w / (size.width * TILE));

/** The middle of the window that the map is seen through, on the screen. */
export const middleOf = (size: Size, { x, y, w, h }: Pane = usual(size)): Spot => ({ x: x + w / 2, y: y + h / 2 });

/** The nearest to `at` that the middle of the view can be. Units reach a little over the top and the left edge of the map, so the view does too. */
export function keepIn(at: Spot, z: number, size: Size, pane = usual(size)): Spot {
  const more = Math.min(1, (z - 1) * 4);
  const [w, h] = [pane.w / 2 / z, pane.h / 2 / z];
  const fit = (v: number, from: number, to: number, half: number) => (to - from <= 2 * half ? (from + to) / 2 : Math.min(to - half, Math.max(from + half, v)));
  return {
    x: fit(at.x, MAP_X - 16 * more, MAP_X + size.width * TILE + 4 * more, w),
    y: fit(at.y, MAP_Y - 24 * more, MAP_Y + size.height * TILE + 4 * more, h),
  };
}

/** The place on the map under a place on the screen, with the view's middle at `at`. */
export const underneath = (p: Spot, at: Spot, z: number, size: Size, pane = usual(size)): Spot => {
  const m = middleOf(size, pane);
  return { x: at.x + (p.x - m.x) / z, y: at.y + (p.y - m.y) / z };
};

/** The view's middle that keeps what is under the mouse there, when the zoom goes from `z` to `to`. */
export function zoomedAt(p: Spot, at: Spot, z: number, to: number, size: Size, pane = usual(size)): Spot {
  const spot = underneath(p, at, z, size, pane);
  const m = middleOf(size, pane);
  return keepIn({ x: spot.x - (p.x - m.x) / to, y: spot.y - (p.y - m.y) / to }, to, size, pane);
}

/** The view's middle, moved no more than it takes to have these tiles in view. If there is no room for them all, the first one. */
export function showing(tiles: Spot[], at: Spot, z: number, size: Size, pane = usual(size), margin = 0.5): Spot {
  if (!tiles.length) return at;
  const [w, h] = [pane.w / 2 / z, pane.h / 2 / z];
  const box = (list: Spot[]) => {
    const [xs, ys] = [list.map((t) => t.x), list.map((t) => t.y)];
    return { l: MAP_X + (Math.min(...xs) - margin) * TILE, r: MAP_X + (Math.max(...xs) + 1 + margin) * TILE, t: MAP_Y + (Math.min(...ys) - margin) * TILE, b: MAP_Y + (Math.max(...ys) + 1 + margin) * TILE };
  };
  let b = box(tiles);
  if (b.r - b.l > 2 * w || b.b - b.t > 2 * h) b = box(tiles.slice(0, 1));
  const x = Math.max(b.r - w, Math.min(b.l + w, at.x));
  const y = Math.max(b.b - h, Math.min(b.t + h, at.y));
  return keepIn({ x, y }, z, size, pane);
}

/** The half of a map `width` tiles wide with the fewer of these columns in it, for a box that would cover them: the right one if they are even. */
export function emptierSide(xs: number[], width: number): 'left' | 'right' {
  const off = xs.reduce((sum, x) => sum + Math.sign(x + 0.5 - width / 2), 0);
  return off > 0 ? 'left' : 'right';
}

/** The same for two things this wide on neighboring tiles, so that neither covers the other. */
export function sideBySide(a: number, b: number, width: number, seen: { left: number; right: number }): [number, number] {
  const between = Math.max(Math.abs(b - a), width + 2);
  const mid = inSight((a + b) / 2, between + width, seen, 1);
  return a < b ? [mid - between / 2, mid + between / 2] : [mid + between / 2, mid - between / 2];
}

/** Where the middle of something this wide goes, as near to x as it can be with both ends in sight. */
export function inSight(x: number, width: number, seen: { left: number; right: number }, gap = 4): number {
  const half = width / 2 + gap;
  if (seen.right - seen.left < 2 * half) return (seen.left + seen.right) / 2;
  return Math.min(seen.right - half, Math.max(seen.left + half, x));
}
