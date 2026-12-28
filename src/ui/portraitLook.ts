// How a portrait drawn in code can look (src/ui/portraits.ts draws it). A war lists its people's looks with this, in <war>/src/ui/portraitLooks.ts.

export interface Look {
  face?: 'oval' | 'round' | 'gaunt';
  hair: number;
  style?: 'short' | 'wavy' | 'receding' | 'bald';
  beard?: 'full' | 'long' | 'short' | 'goatee' | 'sideburns' | 'whiskers';
  moustache?: 'thick' | 'droop' | 'curled';
  hat?: 'kepi' | 'slouch' | 'plumed';
  brow?: 'stern' | 'calm' | 'worried';
  skin?: 'brown';
  glasses?: boolean;
  /** Forehead and cheek lines. */
  lined?: boolean;
}

export const BLACK_HAIR = 0x2c2420;
export const DARK = 0x46301f;
export const BROWN = 0x6b4527;
export const AUBURN = 0x9c4a22;
export const GREY = 0x8d8880;
export const WHITE = 0xd9d4c8;
