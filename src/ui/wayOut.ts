// The way out of a screen that was reached from one of the main menu's second columns (Play game, Archives): Back first,
// to where the player came from, and Main menu after it. A screen reached from the main menu itself has Main menu alone.

import type * as Phaser from 'phaser';
import { doAction } from './controls';
import { GAME_H } from './theme';
import { makeButton } from './widgets';

/** The second columns of the main menu, as the title screen names them. */
export type Column = 'play' | 'intel';

/** Back to the main menu with one of its columns open. */
export const toColumn = (scene: Phaser.Scene, column: Column) => scene.scene.start('title', { menu: column });

const BACK_W = 110;
/** Where the next button of the row may begin, after these two. */
export const AFTER_WAY_OUT = BACK_W + 10 + 160 + 12;

/**
 * Back and Main menu, at the bottom left. Back does what Esc does: a step back within the screen while there is one, and
 * then to where the screen was opened from. So the screen's own 'back' action has to end there (`toColumn`).
 */
export function wayOut(scene: Phaser.Scene, x = 30, back = 'Back'): void {
  makeButton(scene, x, GAME_H - 64, BACK_W, 46, back, () => doAction(scene.game, 'back'));
  makeButton(scene, x + BACK_W + 10, GAME_H - 64, 160, 46, 'Main menu', () => scene.scene.start('title'));
}
