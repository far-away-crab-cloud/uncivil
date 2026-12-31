// The small pictures the narrator speaks through, in the order of NOTICES in sengoku/art/build_art.py.
export const PAPER = {
  runner: 0, spear: 1, bow: 2, gun: 3, samurai: 4, rider: 5, cloak: 6, umbrella: 7,
  conch: 8, drum: 9, fan: 10, curtain: 11, packhorse: 12, hurt: 13, fool: 14, hornedspear: 15,
  whitehorse: 16, palanquin: 17, feathers: 18, gold: 19, ox: 20, sake: 21, archer: 22, sitting: 23,
  shingen: 24, takeda: 25, redfoot: 26, redhorse: 27, ieyasu: 28, goldfan: 29, white: 30, antlers: 31, stones: 32,
  hideyoshi: 33, gourd: 34, mitsuhide: 35, bluebanner: 36, ishida: 37, otani: 38, green: 39,
};

/** The pictures of each battle, one a turn, round and round. */
export const FRONT_PAGES: Record<string, (keyof typeof PAPER)[]> = {
  'okehazama-1560': ['fool', 'palanquin', 'umbrella', 'sake', 'spear', 'curtain', 'whitehorse', 'cloak', 'runner', 'gold', 'conch', 'ox', 'hurt'],
  'mikatagahara-1573': ['ieyasu', 'shingen', 'stones', 'goldfan', 'redhorse', 'antlers', 'takeda', 'redfoot', 'gun', 'white', 'sitting', 'drum'],
  'nagashino-1575': ['gun', 'redhorse', 'cloak', 'umbrella', 'redfoot', 'goldfan', 'takeda', 'samurai', 'antlers', 'spear', 'conch', 'hurt'],
  'sekigahara-1600': ['ishida', 'goldfan', 'otani', 'redhorse', 'green', 'ieyasu', 'gun', 'antlers', 'sitting', 'conch', 'samurai', 'redfoot', 'runner', 'hurt'],
  'nagakute-1584': ['ieyasu', 'packhorse', 'redhorse', 'goldfan', 'runner', 'gun', 'redfoot', 'drum', 'samurai', 'white', 'sitting', 'hurt'],
  'yamazaki-1582': ['hideyoshi', 'mitsuhide', 'gourd', 'bluebanner', 'samurai', 'gun', 'sitting', 'archer', 'packhorse', 'rider', 'white', 'hurt'],
};
export const FRONT_ANY: (keyof typeof PAPER)[] = ['runner'];
