// The small pictures the narrator speaks through, in the order of NOTICES in sengoku/art/build_art.py.
export const PAPER = {
  runner: 0, spear: 1, bow: 2, gun: 3, samurai: 4, rider: 5, cloak: 6, umbrella: 7,
  conch: 8, drum: 9, fan: 10, curtain: 11, packhorse: 12, hurt: 13, fool: 14, hornedspear: 15,
  whitehorse: 16, palanquin: 17, feathers: 18, gold: 19, ox: 20, sake: 21, archer: 22, sitting: 23,
};

/** The pictures of each battle, one a turn, round and round. */
export const FRONT_PAGES: Record<string, (keyof typeof PAPER)[]> = {
  'okehazama-1560': ['fool', 'palanquin', 'umbrella', 'sake', 'spear', 'curtain', 'whitehorse', 'cloak', 'runner', 'gold', 'conch', 'ox', 'hurt'],
};
export const FRONT_ANY: (keyof typeof PAPER)[] = ['runner'];
