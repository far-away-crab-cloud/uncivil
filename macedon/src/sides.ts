// The two sides of this war: Alexander's army and the Great King's. The engine and its screens (src/) know a side by its word
// here and by nothing else.

import type { SideFacts } from '@core/engine/sideFacts';

/** The word for each side, as the battles, the save files and the replays have it. */
export type Side = 'macedon' | 'persia';

/** Both, in the order of every list and table. The first is the one the score of a battle is counted for, and the one a new player leads. */
export const SIDES: readonly [Side, Side] = ['macedon', 'persia'];
/** The pairs of sides that this game has, one for each era. */
export const PAIRS: readonly (readonly [Side, Side])[] = [SIDES];

export type { SideFacts };

export const SIDE: Record<Side, SideFacts> = {
  macedon: { name: 'Macedonian', tab: 'Macedon, Rome', they: 'the Macedonians', many: true, theirs: "the Macedonians'", heads: 'Macedonians', cause: 'Macedonian army', brief: 'Maced.', letter: 'M', square: true, look: 'red', facesLeft: false, home: 'In Pella', pale: 0xffe9d6, ink: '#a32a1c', inkOnDark: '#ffc2b8', inkOnBar: '#ffb3a6', onMap: 0x9a2f22, inkOnMap: '#8e2323' },
  persia: { name: 'Persian', tab: 'Persia, Carthage', they: 'the Persians', many: true, theirs: "the Persians'", heads: 'Persians', cause: 'Persian army', brief: 'Persia', letter: 'P', square: false, look: 'blue', facesLeft: true, home: 'In Babylon', pale: 0xdceaff, ink: '#1d4aa8', inkOnDark: '#bcd3ff', inkOnBar: '#a9c8ff', onMap: 0x2f4e8c, inkOnMap: '#1f3f7d' },
};

/** Its colors on the board and the screens: crimson for Macedon, the blue of the Great King's guard for Persia. */
export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  macedon: { main: 0xc23a2e, dark: 0x7c1d16, light: 0xf3c9b8, css: '#a32a20', name: 'Macedonian', trim: 0xf2dc9a },
  persia: { main: 0x2358c4, dark: 0x12337d, light: 0xa9c8ff, css: '#1d4aa8', name: 'Persian', trim: 0xf2dc9a },
};

/** The colors of a soldier drawn by hand (ui/unitPictures.ts), where there is no picture of him. */
export const UNIFORMS: Record<Side, { coat: number; coatShade: number; trousers: number; cap: number; blanket: number }> = {
  macedon: { coat: 0xb8322a, coatShade: 0x86211b, trousers: 0xe3b78f, cap: 0xc9a227, blanket: 0xc23a2e },
  persia: { coat: 0x2554b8, coatShade: 0x183a86, trousers: 0xd9b84a, cap: 0xe8d9a0, blanket: 0x2358c4 },
};

/** The coat of a portrait drawn by hand (src/ui/portraits.ts). */
export const COATS: Record<Side | 'neutral', { coat: number; shade: number; collar: number }> = {
  macedon: { coat: 0x8a2a24, shade: 0x661d19, collar: 0xc9a227 },
  persia: { coat: 0x2c4780, shade: 0x1d3160, collar: 0xd9b84a },
  neutral: { coat: 0x6e5238, shade: 0x523b27, collar: 0x523b27 },
};
