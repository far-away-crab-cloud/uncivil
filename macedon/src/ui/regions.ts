// The maps of the campaign screen, drawn by game/art/maps/build_maps.py, which has these edges too: change them in both.

/** The maps, and what part of the world each shows, in degrees. */
const ASSYRIA = { west: 37.5, east: 49.5, south: 32.27, north: 37.73, url: new URL('../assets/campaign/map-assyria.png', import.meta.url).href };

/** From Greece to the Punjab: the campaigns so far. */
const ASIA = { west: 20.0, east: 76.0, south: 20.5, north: 45.98, url: new URL('../assets/campaign/map-asia.png', import.meta.url).href };

/** The western Mediterranean, for the war with Hannibal. */
const WEST = { west: -8.0, east: 20.5, south: 34.2, north: 46.4, url: new URL('../assets/campaign/map-west.png', import.meta.url).href };

/** Gaul, from the ocean to the Alps, for Caesar. */
const GAUL = { west: -8.0, east: 12.5, south: 43.2, north: 51.0, url: new URL('../assets/campaign/map-gaul.png', import.meta.url).href };

/** From Spain to Greece, with Africa: Caesar against Pompey and his friends. */
const INNER_SEA = { west: -8.0, east: 26.0, south: 33.2, north: 47.75, url: new URL('../assets/campaign/map-innersea.png', import.meta.url).href };

export const REGIONS = {
  asia: ASIA,
  west: WEST,
  gaul: GAUL,
  innersea: INNER_SEA,
  assyria: ASSYRIA,
};
export type RegionId = keyof typeof REGIONS;

/** The small map in the corner: from Spain to India. `wholes`: the maps that a click on it can open (src/ui/wholeMap.ts). */
export const COUNTRY = { wholes: ['asia', 'innersea', 'gaul'], west: -10, east: 76, south: 10, north: 50, url: new URL('../assets/campaign/country.png', import.meta.url).href };

/** Every such map of the game: one for each era. */
export const COUNTRIES = [COUNTRY];
