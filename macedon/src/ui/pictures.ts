// This war's pictures and sounds, for the screens of src/ui (src/ui/warPictures.ts says what each is). macedon/src/assets/CREDITS.md
// says where each came from.

import type { WarPictures } from '@core/ui/warPictures';
import type { ArmySet } from './armySets';

const DEFEAT = new URL('../assets/scenes/defeat.png', import.meta.url).href;

export const PICTURES: WarPictures = {
  menu: {
    backdrop: new URL('../assets/menu/backdrop.png', import.meta.url).href,
    stripes: new URL('../assets/menu/stripes.png', import.meta.url).href,
    generals: new URL('../assets/menu/generals.png', import.meta.url).href,
    logo: new URL('../assets/menu/logo.png', import.meta.url).href,
  },
  flags: new URL('../assets/flags/flags.png', import.meta.url).href,
  standards: new URL('../assets/flags/standards.png', import.meta.url).href,
  medals: new URL('../assets/medals/medals.png', import.meta.url).href,
  honors: new URL('../assets/medals/honors.png', import.meta.url).href,
  campaignMedals: new URL('../assets/medals/campaigns.png', import.meta.url).href,
  narrator: new URL('../assets/portraits/notices.png', import.meta.url).href,
  balloon: null,
  moments: {
    'macedon-victory': new URL('../assets/scenes/macedon-victory.png', import.meta.url).href,
    'persia-victory': new URL('../assets/scenes/persia-victory.png', import.meta.url).href,
    'rome-victory': new URL('../assets/scenes/rome-victory.png', import.meta.url).href,
    'carthage-victory': new URL('../assets/scenes/carthage-victory.png', import.meta.url).href,
    'caesar-victory': new URL('../assets/scenes/caesar-victory.png', import.meta.url).href,
    'gaul-victory': new URL('../assets/scenes/gaul-victory.png', import.meta.url).href,
    'pompey-victory': new URL('../assets/scenes/pompey-victory.png', import.meta.url).href,
    defeat: DEFEAT,
    // no war ends here yet
    surrender: DEFEAT,
  },
  medalOrder: ['scouts-331bc', 'granicus-334bc', 'issus-333bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc', 'chaeronea-338bc', 'tyre-332bc', 'zama-202bc', 'ilipa-206bc', 'cannae-216bc', 'trebia-218bc', 'trasimene-217bc', 'metaurus-207bc', 'syracuse-213bc', 'bibracte-58bc', 'sabis-57bc', 'gergovia-52bc', 'alesia-52bc', 'wintercamp-54bc', 'vosges-58bc', 'dyrrhachium-48bc', 'pharsalus-48bc', 'thapsus-46bc', 'munda-45bc'],
  campaignMedalOrder: ['alexander', 'darius', 'war:macedon', 'war:persia', 'rome', 'carthage', 'caesar', 'gaul', 'die', 'best-men'],
};

/** The sheet of one Army style. */
export const setPicture = (set: ArmySet, _of?: string): string => new URL(`../assets/units/sets/${set}.png`, import.meta.url).href;

const PLACES = import.meta.glob<string>('../assets/places/*.png', { eager: true, query: '?url', import: 'default' });
/** The picture of a place of the Places screen, by its id, if it has one. */
export const placePicture = (id: string): string | undefined => PLACES[`../assets/places/${id}.png`];

/** No scenes open a campaign of this war yet (macedon/src/scenario/openings.ts). */
/** The backdrops of the moving pictures before the campaigns. */
const STORY = import.meta.glob<string>('../assets/scenes/story-*.png', { query: '?url', import: 'default', eager: true });
export const scenePicture = (name: string): string | undefined => STORY[`../assets/scenes/${name}.png`];
export const WALKS: Record<string, string> = {};

/** The recorded sound effects, by path: `name-1.mp3` and `name-2.mp3` are takes of one sound (src/audio/clips.ts). None yet: the engine makes each sound itself. */
export const SOUND_FILES = import.meta.glob<string>('../assets/sounds/*.mp3', { query: '?url', import: 'default', eager: true });
