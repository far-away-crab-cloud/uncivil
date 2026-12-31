// What the plain pages of the site say about these wars (src/war/siteShape.ts), for the page of a battle or a side. The pages about all eras
// are in game/src/site.ts. Wording: STYLE.md and SEO.md.
import { sideIn } from '@core/engine/sides';
import type { WarOnSite } from '@core/war/siteShape';

const NAME = '(Un)Civilization';
const MADE_UP = 'Nobody painted these people while they lived, so the portraits are made up, after the few words the chronicles have about them.';

export const WAR_ON_SITE: WarOnSite = {
  heading: 'The Crusades',
  tree: 'crusades',
  year: /\d{4}$/,
  as: (b, side) => sideIn(b, side).they,
  sides: {
    crusader: {
      folder: 'crusader',
      short: 'Crusaders',
      heading: 'Crusader commanders',
      label: 'Crusader',
      page: (n, few) => ({
        title: `Richard the Lionheart and his knights: ${n} portraits and stories | ${NAME}`,
        description: `The ${n} commanders of the Third Crusade in ${NAME}, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people of the Crusader army in the battles of ${NAME}. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. ${MADE_UP}`,
      }),
    },
    ayyubid: {
      folder: 'saladin',
      short: 'Saladin',
      heading: 'Saladin and his commanders',
      label: 'Ayyubid',
      page: (n, few) => ({
        title: `Saladin and his emirs: ${n} portraits and stories | ${NAME}`,
        description: `Saladin and the commanders of his army in ${NAME}, ${n} people, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people of Saladin's army in the battles of ${NAME}. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. ${MADE_UP}`,
      }),
    },
  },
  unitRows: 6,
  players: {},
  battle: {
    onMap: () => 'Crusader and Ayyubid units',
    units: 'No list of either army is left. The order of the Crusader column is from a chronicle, and the names of the emirs from another; how many units each has is an estimate.',
    afterward: 'In the game the battle may end differently, and a chronicle reports your result afterward.',
  },
};
