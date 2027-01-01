// The pictures of each kind of unit. This war has the big heads only (ui/armySets.ts), so there are no small figures and no
// counters here: only the silhouettes of the side panel, and what is drawn by hand if the sheet did not load.

import * as Phaser from 'phaser';
import { can } from '@core/engine/kinds';
import type { UnitType } from '@core/engine/types';
import { UNIFORMS, type Side } from '../sides';

export const SPRITES: Record<string, string> = {};
export const POSES: Record<string, string> = {};
export const COUNTERS_URL: string | null = null;
export const COUNTER_TYPES: UnitType[] = [];

/** The silhouettes for the list in the side panel, made by macedon/art/build_art.py, which prints these widths. */
export const SILHOUETTE_SHEET: { url: string; cell: number; height: number; widths: Record<UnitType, number> } = {
  url: new URL('../assets/units/silhouettes.png', import.meta.url).href,
  cell: 64,
  height: 32,
  widths: { pike: 18, guard: 30, hoplite: 30, levy: 23, lancer: 28, lighthorse: 32, horsearcher: 30, javelin: 27, archer: 28, chariot: 43, elephant: 33, galley: 33, ramship: 31, transport: 33, garrison: 30, engine: 43, hero: 27, legion: 20, triarii: 18, warband: 24, slinger: 22, bowchariot: 34, trooper: 28, cohort: 37 },
};

const INK = 0x101c44;

/** The symbol of a kind in a frame (`fx`, `fy` its corner, `fw` by `fh`): a spear for men on foot, a horse's stride for the mounted, an arrow for those who shoot. */
export function drawCounterSymbol(g: Phaser.GameObjects.Graphics, type: UnitType, fx: number, fy: number, fw: number, fh: number): void {
  g.lineStyle(2, INK, 1);
  const [mx, my] = [fx + fw / 2, fy + fh / 2];
  if (can(type, 'sails')) {
    // a hull and a mast
    g.beginPath().moveTo(fx + 3, my + 1).lineTo(fx + 6, fy + fh - 2).lineTo(fx + fw - 6, fy + fh - 2).lineTo(fx + fw - 3, my + 1).closePath().strokePath();
    g.lineBetween(mx, my + 1, mx, fy + 2);
  } else if (type === 'elephant') g.fillStyle(INK, 1).fillEllipse(mx - 1, my, 12, 8).fillRect(mx + 4, my - 1, 3, 7);
  else if (type === 'engine') g.fillStyle(INK, 1).fillCircle(mx, my, 3.5);
  else if (type === 'chariot' || type === 'bowchariot') g.lineBetween(fx, fy + fh, fx + fw, fy).strokeCircle(fx + 6, fy + 4, 2.5).strokeCircle(fx + fw - 6, fy + fh - 4, 2.5);
  else if (can(type, 'horses')) g.lineBetween(fx, fy + fh, fx + fw, fy);
  else if (type === 'archer' || type === 'javelin' || type === 'slinger') {
    g.lineBetween(fx + 3, fy + fh / 2, fx + fw - 3, fy + fh / 2);
    g.lineBetween(fx + fw - 3, fy + fh / 2, fx + fw - 8, fy + fh / 2 - 4);
    g.lineBetween(fx + fw - 3, fy + fh / 2, fx + fw - 8, fy + fh / 2 + 4);
  } else {
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx, fy + fh, fx + fw, fy);
  }
}

/** Draws a kind's figure by hand, facing right, and says how large it is to be shown: a man with a shield and a spear, on a horse if his kind has one. */
export function drawStandIn(g: Phaser.GameObjects.Graphics, type: UnitType, side: Side): number {
  const pal = UNIFORMS[side];
  const mounted = can(type, 'horses') || type === 'elephant';
  if (mounted) {
    g.fillStyle(type === 'elephant' ? 0x8a8f98 : 0x7a4f2c, 1).fillRoundedRect(-13, 0, 26, 10, 4);
    g.fillRect(-11, 9, 3, 7).fillRect(8, 9, 3, 7).fillRect(11, -5, 5, 8);
  }
  const y = mounted ? -12 : 0;
  g.fillStyle(pal.coat, 1).fillRect(-4, y - 4, 8, 12);
  g.fillStyle(0xe8b88a, 1).fillCircle(0, y - 9, 5);
  g.fillStyle(pal.cap, 1).fillRect(-5, y - 15, 10, 4);
  if (!mounted) g.fillStyle(pal.trousers, 1).fillRect(-4, 8, 3, 7).fillRect(1, 8, 3, 7);
  g.lineStyle(2, 0x5a3e24, 1).lineBetween(7, y - 18, 7, y + 12);
  g.fillStyle(0xc9a13a, 1).fillCircle(-4, y + 2, 4);
  return mounted ? 0.85 : 1.03;
}
