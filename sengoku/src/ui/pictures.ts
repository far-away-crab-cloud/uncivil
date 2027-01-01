// These wars' pictures, for the screens of src/ui (src/ui/warPictures.ts says what each is). sengoku/src/assets/CREDITS.md says
// where each came from. The sheets that every era has one of are joined by game/art/join.py.
export const MOMENTS: Record<string, string> = {
  'unifier-victory': new URL('../assets/scenes/oda-victory.png', import.meta.url).href,
  'warlord-victory': new URL('../assets/scenes/imagawa-victory.png', import.meta.url).href,
  'tokugawa-victory': new URL('../assets/scenes/tokugawa-victory.png', import.meta.url).href,
  'hashiba-victory': new URL('../assets/scenes/hashiba-victory.png', import.meta.url).href,
  'ikeda-victory': new URL('../assets/scenes/ikeda-victory.png', import.meta.url).href,
  'ishida-victory': new URL('../assets/scenes/ishida-victory.png', import.meta.url).href,
  'akechi-victory': new URL('../assets/scenes/akechi-victory.png', import.meta.url).href,
  'takeda-victory': new URL('../assets/scenes/takeda-victory.png', import.meta.url).href,
};
export const MEDAL_ORDER = ['okehazama-1560', 'mikatagahara-1573', 'nagashino-1575', 'yamazaki-1582', 'nagakute-1584', 'sekigahara-1600'];
export const CAMPAIGN_MEDAL_ORDER = ['cuckoo', 'in-the-way'];

/** The sheets of the big heads, by what tells them from those of the other eras (`of` in ui/armySets.ts). */
export const SET_PICTURES: Record<string, string> = {
  'sengoku-': new URL('../assets/units/sets/giants.png', import.meta.url).href,
  'sengoku-later-': new URL('../assets/units/sets/giants-later.png', import.meta.url).href,
};

const PLACES = import.meta.glob<string>('../assets/places/*.png', { eager: true, query: '?url', import: 'default' });
/** The picture of a place of the Places screen, by its id, if it has one. */
export const placePicture = (id: string): string | undefined => PLACES[`../assets/places/${id}.png`];

/** The backdrops of the moving pictures before the campaigns. */
const STORY = import.meta.glob<string>('../assets/scenes/story-*.png', { query: '?url', import: 'default', eager: true });
export const scenePicture = (name: string): string | undefined => STORY[`../assets/scenes/${name}.png`];
