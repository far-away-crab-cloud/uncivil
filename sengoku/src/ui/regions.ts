// The map of the campaign screen, drawn by game/art/maps/build_maps.py, which has these edges too: change them in both.

/** From Osaka to Mount Fuji, and from the Sea of Japan to the Pacific: every battle of these wars that is built or planned. */
const TOKAI = { west: 134.9, east: 138.9, south: 34.15, north: 35.98, url: new URL('../assets/campaign/map-tokai.png', import.meta.url).href };

export const REGIONS = { tokai: TOKAI };
/** The small map in the corner. `wholes`: the maps that a click on it can open (src/ui/wholeMap.ts). */
export const COUNTRY = { wholes: ['tokai'], west: 122, east: 151, south: 30.5, north: 45.7, url: new URL('../assets/campaign/country.png', import.meta.url).href };
