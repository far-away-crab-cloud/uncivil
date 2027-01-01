import * as ancient from '../../../macedon/src/ui/pictures';
import * as crusades from '../../../crusades/src/ui/pictures';
import * as sengoku from '../../../sengoku/src/ui/pictures';
import * as napoleon from '../../../napoleon/src/ui/pictures';
import * as civil from '../../../uncivil/src/ui/pictures';
import type { WarPictures } from '@core/ui/warPictures';
import { ALL_SIDES } from '@core/engine/sides';
import type { ArmySet } from './armySets';

// The sheets of all eras joined, the oldest first: game/art/join.py.
export const PICTURES: WarPictures = {
  menu: { ...civil.PICTURES.menu, generals: undefined, logo: new URL('../assets/menu/logo.png', import.meta.url).href },
  // the leaders of all ages at supper: Napoleon's hat is the highest, Churchill's chin the lowest
  scene: { url: new URL('../assets/menu/supper.png', import.meta.url).href, top: 0.18, chins: 0.58 },
  flags: new URL('../assets/flags.png', import.meta.url).href,
  standards: new URL('../assets/standards.png', import.meta.url).href,
  medals: new URL('../assets/medals.png', import.meta.url).href,
  honors: new URL('../assets/honors.png', import.meta.url).href,
  campaignMedals: new URL('../assets/campaigns.png', import.meta.url).href,
  narrator: new URL('../assets/narrator.png', import.meta.url).href,
  balloon: civil.PICTURES.balloon,
  moments: { ...ancient.PICTURES.moments, ...crusades.MOMENTS, ...sengoku.MOMENTS, ...napoleon.MOMENTS, ...civil.PICTURES.moments },
  medalOrder: [...ancient.PICTURES.medalOrder, ...crusades.MEDAL_ORDER, ...sengoku.MEDAL_ORDER, ...napoleon.MEDAL_ORDER, ...civil.PICTURES.medalOrder],
  campaignMedalOrder: [...ancient.PICTURES.campaignMedalOrder, ...crusades.CAMPAIGN_MEDAL_ORDER, ...sengoku.CAMPAIGN_MEDAL_ORDER, ...napoleon.CAMPAIGN_MEDAL_ORDER, ...civil.PICTURES.campaignMedalOrder],
  // after the first two sides' medals, the wreath and the box
  warMedals: Object.fromEntries(ALL_SIDES.map((s, i) => [s, i < 2 ? i : i + 2])),
};

export const placePicture = (id: string): string | undefined => ancient.placePicture(id) ?? crusades.placePicture(id) ?? sengoku.placePicture(id) ?? napoleon.placePicture(id) ?? civil.placePicture(id);
export const scenePicture = (name: string): string | undefined => ancient.scenePicture(name) ?? crusades.scenePicture(name) ?? sengoku.scenePicture(name) ?? napoleon.scenePicture(name) ?? civil.scenePicture(name);
export const WALKS: Record<string, string> = { ...ancient.WALKS, ...civil.WALKS };
export const SOUND_FILES: Record<string, string> = { ...ancient.SOUND_FILES, ...civil.SOUND_FILES };
/** The sheet of one Army style, for the soldiers of an era (`of` in SET_SHEETS). */
export const setPicture = (set: ArmySet, of?: string): string => (of === crusades.SET_OF ? crusades.SET_PICTURE : of && of in sengoku.SET_PICTURES ? sengoku.SET_PICTURES[of] : of === napoleon.SET_OF ? napoleon.SET_PICTURE : of ? ancient.setPicture('giants') : civil.setPicture(set));
