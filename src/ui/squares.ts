// The squares of the map by name, as on a chess board: letters from the left, numbers from the foot of the map. C10 is the third from the left, the tenth up.

import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../engine/types';
import { lettering, MAP_X, MAP_Y, TILE } from './theme';

/** A to Z, and no map is wider. */
export const letterOf = (x: number): string => String.fromCharCode(65 + x);
export const squareOf = ({ x, y }: Point, height: number): string => `${letterOf(x)}${height - y}`;

/** The names along the edge, each in the lower left corner of its square: letters in the bottom row, numbers in the first column, and both where they meet. */
export const edgeNames = (width: number, height: number): { x: number; y: number; says: string }[] => [
  ...Array.from({ length: height - 1 }, (_, y) => ({ x: 0, y, says: `${height - y}` })),
  ...Array.from({ length: width }, (_, x) => ({ x, y: height - 1, says: x ? letterOf(x) : squareOf({ x, y: height - 1 }, height) })),
];

/** Faint, over the ground and under the units. */
export function drawSquares(scene: Scene, width: number, height: number): GameObjects.Container {
  const all = edgeNames(width, height).map(({ x, y, says }) =>
    scene.add.text(MAP_X + x * TILE + 3, MAP_Y + (y + 1) * TILE - 1, says, { ...lettering(13, 'bold'), color: '#fffdf0' }).setStroke('#101c44', 3).setOrigin(0, 1));
  return scene.add.container(0, 0, all).setDepth(4).setAlpha(0.45).setName('squares');
}
