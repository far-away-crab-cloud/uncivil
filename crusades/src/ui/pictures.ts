// These wars' pictures, for the screens of src/ui (src/ui/warPictures.ts says what each is). crusades/src/assets/CREDITS.md says
// where each came from. The sheets that every era has one of are joined by game/art/join.py.
export const MOMENTS: Record<string, string> = {
  'crusader-victory': new URL('../assets/scenes/crusader-victory.png', import.meta.url).href,
  'kingdom-victory': new URL('../assets/scenes/kingdom-victory.png', import.meta.url).href,
  'ayyubid-victory': new URL('../assets/scenes/ayyubid-victory.png', import.meta.url).href,
};
export const MEDAL_ORDER = ['montgisard-1177', 'hattin-1187', 'jerusalem-1187', 'acre-1189', 'arsuf-1191', 'jaffa-1192'];
export const CAMPAIGN_MEDAL_ORDER = ['lionheart', 'saladin'];

/** The sheet of the big heads, and what tells it from those of the other eras (`of` in ui/armySets.ts). */
export const SET_OF = 'crusades-';
export const SET_PICTURE = new URL('../assets/units/sets/giants.png', import.meta.url).href;

const PLACES = import.meta.glob<string>('../assets/places/*.png', { eager: true, query: '?url', import: 'default' });
/** The picture of a place of the Places screen, by its id, if it has one. */
export const placePicture = (id: string): string | undefined => PLACES[`../assets/places/${id}.png`];

/** The backdrops of the moving pictures before the campaigns. */
const STORY = import.meta.glob<string>('../assets/scenes/story-*.png', { query: '?url', import: 'default', eager: true });
export const scenePicture = (name: string): string | undefined => STORY[`../assets/scenes/${name}.png`];
