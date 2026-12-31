// The two sides of the Crusades: the armies that came from Europe and those who lived in the kingdoms they had founded, and the armies of
// Saladin, whose family, the Ayyubids, ruled Egypt and Syria. The engine and its screens (src/) know a side by its word here and by nothing else.

import type { SideFacts } from '@core/engine/sideFacts';

/** The word for each side, as the battles, the save files and the replays have it. */
export type Side = 'crusader' | 'ayyubid';

/** Both, in the order of every list and table. The first is the one the score of a battle is counted for, and the one a new player leads. */
export const SIDES: readonly [Side, Side] = ['crusader', 'ayyubid'];

export type { SideFacts };

export const SIDE: Record<Side, SideFacts> = {
  crusader: { name: 'Crusader', they: 'the Crusaders', many: true, theirs: "the Crusaders'", heads: 'Crusaders', cause: 'Crusader army', brief: 'Crusad.', letter: 'C', square: true, look: 'red', facesLeft: false, home: 'In Acre', pale: 0xffe9d6, ink: '#a32a1c', inkOnDark: '#ffc2b8', inkOnBar: '#ffb3a6', onMap: 0x9a2f22, inkOnMap: '#8e2323' },
  ayyubid: { name: 'Ayyubid', they: 'the Ayyubids', many: true, theirs: "the Ayyubids'", heads: 'Ayyubids', cause: 'Ayyubid army', brief: 'Ayyub.', letter: 'A', square: false, look: 'blue', facesLeft: true, home: 'In Jerusalem', pale: 0xdceaff, ink: '#1d4aa8', inkOnDark: '#bcd3ff', inkOnBar: '#a9c8ff', onMap: 0x2f4e8c, inkOnMap: '#1f3f7d' },
};

/** Its colors on the board and the screens: the red of Richard's banner, and blue, which many of Saladin's men wear here. His banners stay yellow. */
export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  crusader: { main: 0xc23a2e, dark: 0x7c1d16, light: 0xf3c9b8, css: '#a32a20', name: 'Crusader', trim: 0xf2dc9a },
  ayyubid: { main: 0x2358c4, dark: 0x12337d, light: 0xa9c8ff, css: '#1d4aa8', name: 'Ayyubid', trim: 0xf0c43c },
};

/** The colors of a soldier drawn by hand (ui/unitPictures.ts), where there is no picture of him. */
export const UNIFORMS: Record<Side, { coat: number; coatShade: number; trousers: number; cap: number; blanket: number }> = {
  crusader: { coat: 0xb8322a, coatShade: 0x7f211b, trousers: 0x8f9298, cap: 0xa8adb4, blanket: 0xc23a2e },
  ayyubid: { coat: 0x2f58a8, coatShade: 0x1f3d78, trousers: 0xd8c9a0, cap: 0xf0ead8, blanket: 0xe0ac2c },
};

/** The coat of a portrait drawn by hand (src/ui/portraits.ts). */
export const COATS: Record<Side | 'neutral', { coat: number; shade: number; collar: number }> = {
  crusader: { coat: 0x9c2c24, shade: 0x6e1d18, collar: 0xd8b04a },
  ayyubid: { coat: 0x2c4780, shade: 0x1d3160, collar: 0xe0ac2c },
  neutral: { coat: 0x6e5238, shade: 0x523b27, collar: 0x523b27 },
};
