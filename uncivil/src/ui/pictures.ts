// This war's pictures and sounds, for the screens of src/ui (src/ui/warPictures.ts says what each is).

import type { WarPictures } from '@core/ui/warPictures';
import type { ArmySet } from './armySets';
import { TUTORIAL } from '../scenario';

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
  narrator: new URL('../assets/portraits/newspapers.png', import.meta.url).href,
  balloon: new URL('../assets/scenes/balloon.png', import.meta.url).href,
  moments: {
    'union-victory': new URL('../assets/scenes/union-victory.png', import.meta.url).href,
    'confederate-victory': new URL('../assets/scenes/confederate-victory.png', import.meta.url).href,
    defeat: new URL('../assets/scenes/defeat.png', import.meta.url).href,
    surrender: new URL('../assets/scenes/surrender.png', import.meta.url).href,
  },
  // a battle added later goes at the end, whatever its date, as in EXTRA in uncivil/art/pixellab/build_medals.py
  medalOrder: [
  TUTORIAL.id, 'bull-run-1861', 'wilsons-creek-1861', 'fort-donelson-1862', 'shiloh-1862', 'gaines-mill-1862', 'second-bull-run-1862', 'antietam-1862',
  'perryville-1862', 'fredericksburg-1862', 'stones-river-1862', 'chancellorsville-1863', 'champion-hill-1863', 'brandy-station-1863', 'gettysburg-1863',
  'chickamauga-1863', 'chattanooga-1863', 'wilderness-1864', 'spotsylvania-1864', 'cold-harbor-1864', 'atlanta-1864', 'cedar-creek-1864', 'franklin-1864',
  'nashville-1864', 'five-forks-1865', 'galveston-1863', 'mobile-bay-1864', 'hampton-roads-1862', 'memphis-1862', 'crater-1864', 'new-orleans-1862', 'port-hudson-1863', 'island-10-1862', 'corinth-1862', 'seven-pines-1862', 'pea-ridge-1862', 'iuka-1862', 'olustee-1864', 'chantilly-1862', 'malvern-hill-1862', 'sailors-creek-1865', 'bentonville-1865', 'fort-sumter-1861', 'fort-henry-1862', 'plum-point-1862', 'vicksburg-1863', 'kennesaw-1864', 'glorieta-1862', 'fort-wagner-1863', 'fort-sanders-1863', 'new-market-1864', 'monocacy-1864', 'winchester-1862', 'appomattox-1865', 'jonesborough-1864', 'resaca-1864', 'petersburg-1864', 'third-winchester-1864', 'westport-1864', 'prairie-grove-1862', 'fort-fisher-1865', 'williamsport-1863',
  ],
  // as CAMPAIGNS in uncivil/art/pixellab/build_medals.py
  campaignMedalOrder: [
  'potomac-1', 'tennessee-1', 'potomac-2', 'tennessee-2', 'cumberland', 'sherman', 'potomac-3', 'valley', 'navy', 'far-west', 'virginia-1', 'confederate-tennessee-1',
  'mississippi-1', 'virginia-2', 'mississippi-2', 'confederate-tennessee-2', 'confederate-tennessee-3', 'virginia-3', 'confederate-valley', 'confederate-coast', 'confederate-far-west', 'war:union', 'war:confederate',
  ],
};

/** The sheet of one Army style. */
export const setPicture = (set: ArmySet, _of?: string): string => new URL(`../assets/units/sets/${set}.png`, import.meta.url).href;

const PLACES = import.meta.glob<string>('../assets/places/*.png', { eager: true, query: '?url', import: 'default' });
/** The picture of a place of the Places screen, by its id, if it has one. */
export const placePicture = (id: string): string | undefined => PLACES[`../assets/places/${id}.png`];

const SCENES = import.meta.glob<string>('../assets/scenes/{story-*,*-march,*-colors,intro-*}.png', { eager: true, query: '?url', import: 'default' });
/** A picture of the scenes that open a campaign, by its file's name without .png: `story-<place>`, `<side>-march`, `<side>-colors`, `intro-<what>`. */
export const scenePicture = (name: string): string | undefined => SCENES[`../assets/scenes/${name}.png`];
/** Those that walk or ride across a scene, by name. */
export const WALKS: Record<string, string> = Object.fromEntries(Object.entries(SCENES).flatMap(([path, url]) => (/\/story-/.test(path) ? [] : [[path, url]])));

/** The recorded sound effects, by path: `name-1.mp3` and `name-2.mp3` are takes of one sound (src/audio/clips.ts). */
export const SOUND_FILES = import.meta.glob<string>('../assets/sounds/*.mp3', { query: '?url', import: 'default', eager: true });
