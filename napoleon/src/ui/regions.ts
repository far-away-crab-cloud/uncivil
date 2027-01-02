// The map of the campaign screen, drawn by game/art/maps/build_maps.py, which has these edges too: change them in both.

/** From Lisbon to Moscow, and south to Cairo: every battle of these wars that is built or planned. */
const EMPIRE = { west: -10.0, east: 46.0, south: 28.5, north: 59.0, url: new URL('../assets/campaign/map-empire.png', import.meta.url).href };

export const REGIONS = { empire: EMPIRE };
/** The small map in the corner. `wholes`: the maps that a click on it can open (src/ui/wholeMap.ts). */
export const COUNTRY = { wholes: ['empire'], west: -12, east: 48, south: 28, north: 62, url: new URL('../assets/campaign/country.png', import.meta.url).href };
