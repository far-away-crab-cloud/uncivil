// The sign for how good a unit is for its kind (src/engine/veterans.ts): the same on its counter, in the panel and in the tree of units.

import type * as Phaser from 'phaser';

/** How wide and how high the sign of a unit's quality is. */
export const QUALITY_SIGN = { w: 17, h: 15 };
/** The sign of a veteran unit, a gold chevron with a + in it, or of a green one, a green chevron with a −, around (x, y). It always points up. Nothing for a regular unit. */
export function drawQuality(g: Phaser.GameObjects.Graphics, x: number, y: number, quality: number, scale = 1): void {
  if (!quality) return;
  const { w, h } = QUALITY_SIGN;
  const box = (dx: number, dy: number, bw: number, bh: number) => g.fillRect(x + dx * scale, y + dy * scale, bw * scale, bh * scale);
  g.fillStyle(0x1a1a1a, 0.92).fillRoundedRect(x - (w / 2) * scale, y - (h / 2) * scale, w * scale, h * scale, 2 * scale);
  g.fillStyle(quality > 0 ? 0xffd23c : 0x7fe36b, 1);
  for (let i = -6; i <= 6; i++) box(i - 0.5, Math.abs(i) - 5.5, 1, 3);
  box(-2.5, 1.5, 5, 1);
  if (quality > 0) box(-0.5, -0.5, 1, 5);
}
