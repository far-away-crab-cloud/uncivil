// The pictures of the two sides' trains, for src/ui/train.ts.

import type { Side } from '../sides';

/** The Union's faces west and the Confederates' east. Phaser misplaces a flipped picture that is cropped, so neither is turned around here. */
export const TRAIN_PICTURES: Record<Side, string> = {
  union: new URL('../assets/units/union-train.png', import.meta.url).href,
  confederate: new URL('../assets/units/confederate-train.png', import.meta.url).href,
};
