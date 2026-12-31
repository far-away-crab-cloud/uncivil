// The map of the campaign screen, drawn by crusades/art/build_art.py, which has these edges as KINGDOM and COUNTRY: change them there.

/** From Tripoli to Gaza, and from the sea to the desert: every battle of these wars that is built or planned. */
const KINGDOM = { west: 32.3, east: 38.27, south: 30.9, north: 34.23, url: new URL('../assets/campaign/map-kingdom.png', import.meta.url).href };

export const REGIONS = { kingdom: KINGDOM };
/** The small map in the corner. */
export const COUNTRY = { west: 10, east: 48, south: 24, north: 45.5, url: new URL('../assets/campaign/country.png', import.meta.url).href };
