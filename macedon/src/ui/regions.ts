// The maps of the campaign screen, drawn by macedon/art/build_art.py, which prints these edges: change them there.

/** The maps, and what part of the world each shows, in degrees. */
const ASSYRIA = { west: 37.5, east: 49.5, south: 32.27, north: 37.73, url: new URL('../assets/campaign/map-assyria.png', import.meta.url).href };

export const REGIONS = {
  // the engine asks for a map of the whole war by this name: with one battle fought, it is the same country
  war: ASSYRIA,
  assyria: ASSYRIA,
};
export type RegionId = keyof typeof REGIONS;

/** The small map in the corner: from Greece to India. */
export const COUNTRY = { west: 16, east: 76, south: 18, north: 46, url: new URL('../assets/campaign/country.png', import.meta.url).href };
