// The two sides of this war. The engine and its screens (src/) know a side by its word here and by nothing else: they ask this
// file what it is called, how it is drawn and which of the two comes first. Another war has a file like this one, with its
// own two words.

import type { SideFacts } from '@core/engine/sideFacts';

/** The word for each side, as the battles, the save files and the replays have it. */
export type Side = 'union' | 'confederate';

/**
 * Both, in the order of every list and table. The first is the one the score of a battle is counted for (above zero: it is
 * ahead), the one a new player leads, and the one that stands in where no side is given.
 */
export const SIDES: readonly [Side, Side] = ['union', 'confederate'];
/** The pairs of sides that this game has, one for each era. */
export const PAIRS: readonly (readonly [Side, Side])[] = [SIDES];

export type { SideFacts };

export const SIDE: Record<Side, SideFacts> = {
  union: { name: 'Union', they: 'the Union', many: false, theirs: "the Union's", heads: 'The Union', cause: 'Union', brief: 'Union', letter: 'U', square: true, look: 'blue', facesLeft: true, home: 'In the North', pale: 0xdceaff, ink: '#1d4aa8', inkOnDark: '#bcd3ff', inkOnBar: '#a9c8ff', onMap: 0x2f4e8c, inkOnMap: '#1f3f7d' },
  confederate: { name: 'Confederate', they: 'the Confederates', many: true, theirs: "the Confederates'", heads: 'Confederates', cause: 'Confederacy', brief: 'Conf.', letter: 'C', square: false, look: 'red', facesLeft: false, home: 'In the South', pale: 0xffe9d6, ink: '#a32a1c', inkOnDark: '#ffc2b8', inkOnBar: '#ffb3a6', onMap: 0x9a2f22, inkOnMap: '#8e2323' },
};

/** Its colors on the board and the screens. */
export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  union: { main: 0x2358c4, dark: 0x12337d, light: 0xa9c8ff, css: '#1d4aa8', name: 'Union', trim: 0xf2dc9a },
  confederate: { main: 0xc23a2e, dark: 0x7c1d16, light: 0xf3c9b8, css: '#a32a20', name: 'Confederate', trim: 0xf2dc9a },
};

/** The colors of a soldier drawn by hand (ui/unitPictures.ts), where there is no picture of him. */
export const UNIFORMS: Record<Side, { coat: number; coatShade: number; trousers: number; cap: number; blanket: number }> = {
  union: { coat: 0x2554b8, coatShade: 0x183a86, trousers: 0x7fabef, cap: 0x1d4596, blanket: 0x2358c4 },
  confederate: { coat: 0xa3a8b2, coatShade: 0x7d838e, trousers: 0xb98a4c, cap: 0x8b919d, blanket: 0xc23a2e },
};

/** The coat of a portrait drawn by hand (src/ui/portraits.ts). A civilian's is brown. */
export const COATS: Record<Side | 'neutral', { coat: number; shade: number; collar: number }> = {
  union: { coat: 0x2c4780, shade: 0x1d3160, collar: 0x1d3160 },
  confederate: { coat: 0x9c978b, shade: 0x77726a, collar: 0xd8c48a },
  neutral: { coat: 0x6e5238, shade: 0x523b27, collar: 0x523b27 },
};
