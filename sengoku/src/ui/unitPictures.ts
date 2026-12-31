// The pictures of each kind of unit: the big heads are in ui/armySets.ts. Here are the silhouettes of the side panel, the symbols
// of the counters, and what is drawn by hand if the sheet did not load.
import type * as Phaser from 'phaser';
import { UNIFORMS, type Side } from '../sides';
import type { UnitType } from '../units';

/** The silhouettes for the list in the side panel, made by sengoku/art/build_art.py, which prints these widths. */
export const SILHOUETTE_WIDTHS: Record<UnitType, number> = { yari: 17, yumi: 22, teppo: 28, samurai: 19, kiba: 29, hatamoto: 29, umajirushi: 24 };

const INK = 0x101c44;

/** The symbol of a kind in a frame (`fx`, `fy` its corner, `fw` by `fh`), as on a military map: a cross for foot, one stroke for horse, an arrow for those who shoot (with a ball at its foot for guns), a dot for samurai, a bar for the guard, and a flag for a standard. */
export function drawCounterSymbol(g: Phaser.GameObjects.Graphics, type: UnitType, fx: number, fy: number, fw: number, fh: number): void {
  g.lineStyle(2, INK, 1);
  const [mx, my] = [fx + fw / 2, fy + fh / 2];
  if (type === 'umajirushi') {
    g.lineBetween(mx - 4, fy + 1, mx - 4, fy + fh - 1);
    g.fillStyle(INK, 1).fillTriangle(mx - 4, fy + 2, mx + 6, my - 1, mx - 4, my + 2);
    return;
  }
  g.lineBetween(fx, fy + fh, fx + fw, fy);
  if (type === 'kiba') return;
  g.lineBetween(fx, fy, fx + fw, fy + fh);
  if (type === 'samurai' || type === 'hatamoto') g.fillStyle(INK, 1).fillCircle(mx, my, 3);
  if (type === 'hatamoto') g.fillStyle(INK, 1).fillRect(fx, fy + fh - 3, fw, 3);
  if (type === 'yumi' || type === 'teppo') {
    g.lineBetween(mx, fy + 2, mx, fy + fh - 2);
    g.lineBetween(mx - 3, fy + 5, mx, fy + 2).lineBetween(mx + 3, fy + 5, mx, fy + 2);
    if (type === 'teppo') g.fillStyle(INK, 1).fillCircle(mx, fy + fh - 3, 2.5);
  }
}

/** Draws a kind's figure by hand, facing right, and says how large it is to be shown. */
export function drawStandIn(g: Phaser.GameObjects.Graphics, type: UnitType, side: Side): number {
  const pal = UNIFORMS[side];
  const mounted = type === 'kiba';
  if (mounted) {
    g.fillStyle(0x7a4f2c, 1).fillRoundedRect(-13, 0, 26, 10, 4);
    g.fillRect(-11, 9, 3, 7).fillRect(8, 9, 3, 7).fillRect(11, -5, 5, 8);
  }
  const y = mounted ? -12 : 0;
  g.fillStyle(pal.coat, 1).fillRect(-4, y - 4, 8, 12);
  g.fillStyle(0xe8b88a, 1).fillCircle(0, y - 9, 5);
  g.fillStyle(pal.cap, 1).fillTriangle(-8, y - 11, 8, y - 11, 0, y - 18);
  if (!mounted) g.fillStyle(pal.trousers, 1).fillRect(-4, 8, 3, 7).fillRect(1, 8, 3, 7);
  g.lineStyle(2, 0x5a3e24, 1).lineBetween(7, y - 16, 7, y + 10);
  if (type === 'umajirushi') g.fillStyle(pal.blanket, 1).fillTriangle(-3, -14, 17, -14, 7, -22);
  return mounted ? 0.85 : 1.03;
}
