// The small pictures the narrator speaks through, in the order of NOTICES in napoleon/art/build_art.py.
export const PAPER = {
  drummer: 0, line: 1, guard: 2, cuirassier: 3, gun: 4, eagle: 5, wounded: 6, tent: 7,
  russian: 8, cossack: 9, russianGun: 10, russianColors: 11, austrian: 12, austrianColors: 13, hussar: 14, austrianDrummer: 15, mamluk: 16, bedouin: 17, camel: 18, janissary: 19, crescent: 20, boat: 21, redcoat: 22, footGuard: 23, scotsGrey: 24, britishColors: 25, prussian: 26, prussianColors: 27,
};

/** The pictures of each battle, one a turn, round and round. */
export const FRONT_PAGES: Record<string, (keyof typeof PAPER)[]> = {
  'rivoli-1797': ['tent', 'line', 'austrian', 'gun', 'drummer', 'hussar', 'austrianColors', 'line', 'austrianDrummer', 'wounded', 'gun', 'drummer'],
  'pyramids-1798': ['tent', 'mamluk', 'line', 'camel', 'boat', 'gun', 'janissary', 'crescent', 'drummer', 'bedouin', 'line', 'wounded'],
  'marengo-1800': ['drummer', 'austrian', 'gun', 'line', 'austrianColors', 'hussar', 'guard', 'wounded', 'cuirassier', 'austrianDrummer', 'line', 'tent'],
  'friedland-1807': ['drummer', 'russian', 'line', 'cossack', 'cuirassier', 'russianGun', 'tent', 'eagle', 'gun', 'russianColors', 'wounded'],
  'borodino-1812': ['drummer', 'russian', 'gun', 'cuirassier', 'russianGun', 'line', 'cossack', 'wounded', 'russianColors', 'eagle', 'tent', 'hussar'],
  'waterloo-1815': ['drummer', 'redcoat', 'gun', 'line', 'scotsGrey', 'cuirassier', 'footGuard', 'prussian', 'britishColors', 'prussianColors', 'guard', 'eagle', 'wounded'],
  'austerlitz-1805': ['drummer', 'tent', 'austrian', 'russian', 'line', 'gun', 'cossack', 'cuirassier', 'russianGun', 'hussar', 'guard', 'eagle', 'russianColors', 'wounded'],
};
export const FRONT_ANY: (keyof typeof PAPER)[] = ['drummer'];
