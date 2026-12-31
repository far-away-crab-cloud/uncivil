// The pictures of each kind of unit: the big heads are in ui/armySets.ts. Here are the silhouettes of the side panel, the symbols
// of the counters, and what is drawn by hand if the sheet did not load.
import type * as Phaser from 'phaser';
import { UNIFORMS, type Side } from '../sides';
import type { UnitType } from '../units';

/** The silhouettes for the list in the side panel, made by crusades/art/build_art.py, which prints these widths. */
export const SILHOUETTE_WIDTHS: Record<UnitType, number> = { spearman: 20, crossbow: 27, bowman: 25, footknight: 23, knight: 27, brother: 33, mountedbow: 26, mamluk: 26, raider: 26, standard: 28, wallguard: 25, miner: 26, mangonel: 36 };

const INK = 0x101c44;
const RIDES: readonly UnitType[] = ['knight', 'brother', 'mountedbow', 'mamluk', 'raider'];

/** The symbol of a kind in a frame (`fx`, `fy` its corner, `fw` by `fh`), as on a military map: a cross for foot, one stroke for horse, an arrow for those who shoot, a flag for a banner, a stone for a mangonel, and a hole at the foot for miners. */
export function drawCounterSymbol(g: Phaser.GameObjects.Graphics, type: UnitType, fx: number, fy: number, fw: number, fh: number): void {
  g.lineStyle(2, INK, 1);
  const [mx, my] = [fx + fw / 2, fy + fh / 2];
  if (type === 'standard') {
    g.lineBetween(mx - 4, fy + 1, mx - 4, fy + fh - 1);
    g.fillStyle(INK, 1).fillTriangle(mx - 4, fy + 2, mx + 6, my - 1, mx - 4, my + 2);
    return;
  }
  if (RIDES.includes(type)) {
    if (type === 'knight' || type === 'brother') g.fillStyle(INK, 1).fillTriangle(fx, fy + fh, fx + fw, fy, fx, fy);
    else g.lineBetween(fx, fy + fh, fx + fw, fy);
    if (type === 'brother') g.fillStyle(INK, 1).fillCircle(mx + 5, my + 3, 2.5);
  } else {
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx, fy + fh, fx + fw, fy);
    if (type === 'mangonel') g.fillStyle(INK, 1).fillCircle(mx, my, 4.5);
    if (type === 'miner') g.fillStyle(INK, 1).fillTriangle(mx - 5, fy + fh, mx + 5, fy + fh, mx, my);
    if (type === 'footknight') g.fillStyle(INK, 1).fillCircle(mx, my, 3);
  }
  // whoever shoots has an arrow standing up in the middle
  if (type === 'crossbow' || type === 'bowman' || type === 'wallguard' || type === 'mountedbow' || type === 'mamluk') {
    g.lineBetween(mx, fy + 2, mx, fy + fh - 2);
    g.lineBetween(mx - 3, fy + 5, mx, fy + 2).lineBetween(mx + 3, fy + 5, mx, fy + 2);
  }
}

/** Draws a kind's figure by hand, facing right, and says how large it is to be shown. */
export function drawStandIn(g: Phaser.GameObjects.Graphics, type: UnitType, side: Side): number {
  const pal = UNIFORMS[side];
  const mounted = RIDES.includes(type);
  if (mounted) {
    g.fillStyle(0x7a4f2c, 1).fillRoundedRect(-13, 0, 26, 10, 4);
    g.fillRect(-11, 9, 3, 7).fillRect(8, 9, 3, 7).fillRect(11, -5, 5, 8);
  }
  const y = mounted ? -12 : 0;
  g.fillStyle(pal.coat, 1).fillRect(-4, y - 4, 8, 12);
  g.fillStyle(0xe8b88a, 1).fillCircle(0, y - 9, 5);
  g.fillStyle(pal.cap, 1).fillRect(-5, y - 15, 10, 5);
  if (!mounted) g.fillStyle(pal.trousers, 1).fillRect(-4, 8, 3, 7).fillRect(1, 8, 3, 7);
  g.lineStyle(2, 0x5a3e24, 1).lineBetween(7, y - 14, 7, y + 10);
  if (type === 'standard') g.fillStyle(pal.blanket, 1).fillRect(7, -20, 14, 9);
  return mounted ? 0.85 : 1.03;
}
