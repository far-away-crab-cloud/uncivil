// These wars' pictures, for the screens of src/ui (src/ui/warPictures.ts says what each is). napoleon/src/assets/CREDITS.md says
// where each came from. The sheets that every era has one of are joined by game/art/join.py.
export const MOMENTS: Record<string, string> = {
  'france-victory': new URL('../assets/scenes/france-victory.png', import.meta.url).href,
  'allies-victory': new URL('../assets/scenes/allies-victory.png', import.meta.url).href,
};
export const MEDAL_ORDER = ['rivoli-1797', 'pyramids-1798', 'marengo-1800', 'austerlitz-1805', 'friedland-1807', 'borodino-1812', 'waterloo-1815'];
export const CAMPAIGN_MEDAL_ORDER = ['napoleon', 'coalition'];

/** The sheet of the big heads, and what tells it from those of the other eras (`of` in ui/armySets.ts). */
export const SET_OF = 'napoleon-';
export const SET_PICTURE = new URL('../assets/units/sets/giants.png', import.meta.url).href;

const PLACES = import.meta.glob<string>('../assets/places/*.png', { eager: true, query: '?url', import: 'default' });
/** The picture of a place of the Places screen, by its id, if it has one. */
export const placePicture = (id: string): string | undefined => PLACES[`../assets/places/${id}.png`];

/** The backdrops of the moving pictures before the campaigns. */
const STORY = import.meta.glob<string>('../assets/scenes/story-*.png', { query: '?url', import: 'default', eager: true });
export const scenePicture = (name: string): string | undefined => STORY[`../assets/scenes/${name}.png`];
