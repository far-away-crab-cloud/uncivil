// The bank of earth in front of a unit that stands in rifle pits. The pits themselves are painted into the map (mapart.ts), along the
// near edge of their tile, where a figure and the heads of the row below hide them. So whoever stands in pits has this drawn over
// its feet: the pits are seen while they are in use, which is when it matters.

import * as Phaser from 'phaser';
import { getTerrainStyle } from './settings';
import { toneOf } from './terrainStyles';
import { TILE } from './theme';

/** `x` and `y` are the middle of the tile. It is drawn a hair lower than the unit, so that it sorts in front of it and behind the row below. */
export function pitBank(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y: y + 0.5 }).setName('pit bank');
  const style = getTerrainStyle();
  const u = TILE / 16;
  /** A rectangle in sixteenths of a tile, from the tile's middle. */
  const px = (a: number, b: number, w: number, h: number, color: string) => g.fillStyle(Phaser.Display.Color.HexStringToColor(toneOf(style, color)).color, 1).fillRect(a * u, b * u, w * u, h * u);
  // two heaps on top, so that it is earth and not a plank
  px(-5.5, 1.5, 3.5, 1, '#2a1d14');
  px(1, 1.5, 4, 1, '#2a1d14');
  px(-6.5, 2.5, 13, 0.5, '#2a1d14');
  px(-5, 2, 2.5, 1, '#9b6d42');
  px(1.5, 2, 3, 1, '#9b6d42');
  px(-7, 3, 14, 3, '#2a1d14');
  px(-6.5, 3, 13, 2.5, '#9b6d42');
  px(-5.5, 3, 4, 0.5, '#c39a66');
  px(0.5, 3, 4.5, 0.5, '#c39a66');
  for (const a of [-4, -0.5, 3.5]) px(a, 4.5, 1.5, 0.5, '#7a5534');
  return g;
}
