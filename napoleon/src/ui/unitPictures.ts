// The pictures of each kind of unit: the big heads are in ui/armySets.ts. Here are the silhouettes of the side panel, the symbols
// of the counters, and what is drawn by hand if the sheet did not load.
import type * as Phaser from 'phaser';
import { UNIFORMS, type Side } from '../sides';
import type { UnitType } from '../units';

/** The silhouettes for the list in the side panel, made by napoleon/art/build_art.py, which prints these widths. */
export const SILHOUETTE_WIDTHS: Record<UnitType, number> = { fusilier: 20, voltigeur: 24, guardsman: 28, cuirassier: 24, dragoon: 22, footdragoon: 21, hussar: 30, cossack: 28, fieldgun: 37, horsegun: 38 };

const INK = 0x101c44;
const RIDES: readonly UnitType[] = ['cuirassier', 'dragoon', 'hussar', 'cossack'];

/** The symbol of a kind in a frame (`fx`, `fy` its corner, `fw` by `fh`), as on a military map: a cross for foot, one stroke for horse, a ball for guns. */
export function drawCounterSymbol(g: Phaser.GameObjects.Graphics, type: UnitType, fx: number, fy: number, fw: number, fh: number): void {
  g.lineStyle(2, INK, 1);
  const [mx, my] = [fx + fw / 2, fy + fh / 2];
  if (type === 'fieldgun' || type === 'horsegun') {
    g.fillStyle(INK, 1).fillCircle(mx, my, 3.5);
    if (type === 'horsegun') g.lineBetween(fx, fy + fh, fx + fw, fy);
  } else if (RIDES.includes(type)) {
    if (type === 'cuirassier') g.fillStyle(INK, 1).fillTriangle(fx, fy + fh, fx + fw, fy, fx, fy);
    else g.lineBetween(fx, fy + fh, fx + fw, fy);
  } else {
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx, fy + fh, fx + fw, fy);
    if (type === 'guardsman') g.fillStyle(INK, 1).fillCircle(mx, my, 3);
    if (type === 'footdragoon') g.lineBetween(fx + fw / 2, fy, fx + fw / 2, fy + fh);
  }
}

/** Draws a kind's figure by hand, facing right, and says how large it is to be shown. */
export function drawStandIn(g: Phaser.GameObjects.Graphics, type: UnitType, side: Side): number {
  const pal = UNIFORMS[side];
  if (type === 'fieldgun' || type === 'horsegun') {
    g.fillStyle(0xb8862c, 1).fillRect(-10, -3, 24, 6);
    g.lineStyle(3, 0x5a3e24, 1).strokeCircle(-4, 5, 8);
    return 1;
  }
  const mounted = RIDES.includes(type);
  if (mounted) {
    g.fillStyle(0x7a4f2c, 1).fillRoundedRect(-13, 0, 26, 10, 4);
    g.fillRect(-11, 9, 3, 7).fillRect(8, 9, 3, 7).fillRect(11, -5, 5, 8);
  }
  const y = mounted ? -12 : 0;
  g.fillStyle(pal.coat, 1).fillRect(-4, y - 4, 8, 12);
  g.fillStyle(0xe8b88a, 1).fillCircle(0, y - 9, 5);
  g.fillStyle(pal.cap, 1).fillRect(-5, y - 17, 10, 6);
  if (!mounted) g.fillStyle(pal.trousers, 1).fillRect(-4, 8, 3, 7).fillRect(1, 8, 3, 7);
  g.lineStyle(2, 0x5a3e24, 1).lineBetween(7, y - 14, 7, y + 10);
  return mounted ? 0.85 : 1.03;
}
