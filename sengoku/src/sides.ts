// The two sides of Japan's Warring States: the three men who put the country together one after the other, Oda Nobunaga, Toyotomi Hideyoshi and
// Tokugawa Ieyasu, and the lords who stood in their way. Each battle says what its own two are called (`sides`). The engine and its screens
// (src/) know a side by its word here and by nothing else.

import type { SideFacts } from '@core/engine/sideFacts';

/** The word for each side, as the battles, the save files and the replays have it. */
export type Side = 'unifier' | 'warlord';

/** Both, in the order of every list and table. The first is the one the score of a battle is counted for, and the one a new player leads. */
export const SIDES: readonly [Side, Side] = ['unifier', 'warlord'];

export type { SideFacts };

export const SIDE: Record<Side, SideFacts> = {
  unifier: { name: 'Unifier', they: 'the Unifiers', many: true, theirs: "the Unifiers'", heads: 'Unifiers', cause: "Unifiers' army", brief: 'Unif.', letter: 'U', square: true, look: 'red', facesLeft: false, home: 'In Kiyosu', pale: 0xffe9d6, ink: '#a32a1c', inkOnDark: '#ffc2b8', inkOnBar: '#ffb3a6', onMap: 0x9a2f22, inkOnMap: '#8e2323' },
  warlord: { name: 'Warlord', they: 'the Warlords', many: true, theirs: "the Warlords'", heads: 'Warlords', cause: "Warlords' army", brief: 'Warl.', letter: 'W', square: false, look: 'blue', facesLeft: true, home: 'In Sunpu', pale: 0xdceaff, ink: '#1d4aa8', inkOnDark: '#bcd3ff', inkOnBar: '#a9c8ff', onMap: 0x2f4e8c, inkOnMap: '#1f3f7d' },
};

/** Its colors on the board and the screens. Nobody had uniforms yet, but some lords gave all their men armor of one color. */
export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  unifier: { main: 0xb53a30, dark: 0x6f1c18, light: 0xf3c9b8, css: '#a32a20', name: 'Unifier', trim: 0xf0c43c },
  warlord: { main: 0x2a59b8, dark: 0x153373, light: 0xa9c8ff, css: '#1d4aa8', name: 'Warlord', trim: 0xe6ecf4 },
};

/** The colors of a soldier drawn by hand (ui/unitPictures.ts), where there is no picture of him. */
export const UNIFORMS: Record<Side, { coat: number; coatShade: number; trousers: number; cap: number; blanket: number }> = {
  unifier: { coat: 0x9c2c28, coatShade: 0x6c1d1b, trousers: 0x5c4030, cap: 0x26262c, blanket: 0xe8b830 },
  warlord: { coat: 0x2b5698, coatShade: 0x1d3b6c, trousers: 0x565a66, cap: 0x8a9098, blanket: 0x23509a },
};

/** The coat of a portrait drawn by hand (src/ui/portraits.ts). */
export const COATS: Record<Side | 'neutral', { coat: number; shade: number; collar: number }> = {
  unifier: { coat: 0x8c2824, shade: 0x621a18, collar: 0xe0b040 },
  warlord: { coat: 0x2a4a80, shade: 0x1c3360, collar: 0xe6ecf4 },
  neutral: { coat: 0x6e5238, shade: 0x523b27, collar: 0x523b27 },
};
