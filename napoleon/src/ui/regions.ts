// The map of the campaign screen, drawn by napoleon/art/build_art.py, which prints these edges: change them there.

/** From Madrid to Moscow: every battle of these wars that is built or planned in Europe. */
const EMPIRE = { west: -5.0, east: 40.0, south: 38.0, north: 57.0, url: new URL('../assets/campaign/map-empire.png', import.meta.url).href };

export const REGIONS = { empire: EMPIRE };
/** The small map in the corner. */
export const COUNTRY = { west: -12, east: 48, south: 28, north: 62, url: new URL('../assets/campaign/country.png', import.meta.url).href };
