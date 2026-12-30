// The two sides of Napoleon's wars: the French, and whoever was allied against them, whose soldiers a battle tells apart
// unit by unit (PEOPLES in ui/armySets.ts). The engine and its screens (src/) know a side by its word here and by nothing else.

import type { SideFacts } from '@core/engine/sideFacts';

/** The word for each side, as the battles, the save files and the replays have it. */
export type Side = 'france' | 'allies';

/** Both, in the order of every list and table. The first is the one the score of a battle is counted for, and the one a new player leads. */
export const SIDES: readonly [Side, Side] = ['france', 'allies'];

export type { SideFacts };

export const SIDE: Record<Side, SideFacts> = {
  france: { name: 'French', they: 'the French', many: true, theirs: "the French army's", heads: 'French', cause: 'French army', brief: 'France', letter: 'F', square: true, look: 'blue', facesLeft: false, home: 'In Paris', pale: 0xdceaff, ink: '#1d4aa8', inkOnDark: '#bcd3ff', inkOnBar: '#a9c8ff', onMap: 0x2f4e8c, inkOnMap: '#1f3f7d' },
  allies: { name: 'Allied', they: 'the Allies', many: true, theirs: "the Allies'", heads: 'Allies', cause: 'Allied army', brief: 'Allies', letter: 'A', square: false, look: 'red', facesLeft: true, home: 'In Vienna and St. Petersburg', pale: 0xffe9d6, ink: '#a32a1c', inkOnDark: '#ffc2b8', inkOnBar: '#ffb3a6', onMap: 0x9a2f22, inkOnMap: '#8e2323' },
};

/** Its colors on the board and the screens: the blue of the French coats, and red, which neither ally wore much of and which is told from blue. */
export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  france: { main: 0x2358c4, dark: 0x12337d, light: 0xa9c8ff, css: '#1d4aa8', name: 'French', trim: 0xf2dc9a },
  allies: { main: 0xc23a2e, dark: 0x7c1d16, light: 0xf3c9b8, css: '#a32a20', name: 'Allied', trim: 0xf2dc9a },
};

/** The colors of a soldier drawn by hand (ui/unitPictures.ts), where there is no picture of him. */
export const UNIFORMS: Record<Side, { coat: number; coatShade: number; trousers: number; cap: number; blanket: number }> = {
  france: { coat: 0x2554b8, coatShade: 0x183a86, trousers: 0xe8e4da, cap: 0x1c1c22, blanket: 0x2358c4 },
  allies: { coat: 0x2f6b46, coatShade: 0x1f4a30, trousers: 0xe8e4da, cap: 0x1c1c22, blanket: 0xc23a2e },
};

/** The coat of a portrait drawn by hand (src/ui/portraits.ts). */
export const COATS: Record<Side | 'neutral', { coat: number; shade: number; collar: number }> = {
  france: { coat: 0x2c4780, shade: 0x1d3160, collar: 0xd8b04a },
  allies: { coat: 0x2f5a3c, shade: 0x1f3f2a, collar: 0xb8322a },
  neutral: { coat: 0x6e5238, shade: 0x523b27, collar: 0x523b27 },
};
