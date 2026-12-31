// What the plain pages of the site say about these wars (src/war/siteShape.ts), for the page of a battle or a side. The pages about all eras
// are in game/src/site.ts. Wording: STYLE.md and SEO.md.
import { sideIn } from '@core/engine/sides';
import type { WarOnSite } from '@core/war/siteShape';

const NAME = '(Un)Civilization';

export const WAR_ON_SITE: WarOnSite = {
  heading: "Napoleon's wars",
  tree: 'napoleon',
  year: /\d{4}$/,
  as: (b, side) => sideIn(b, side).they,
  sides: {
    france: {
      folder: 'french',
      short: 'French',
      heading: 'French commanders',
      label: 'French',
      page: (n, few) => ({
        title: `Napoleon and his marshals: ${n} portraits and stories | ${NAME}`,
        description: `The ${n} French commanders of Napoleon's wars in ${NAME}, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people of Napoleon's army in the battles of ${NAME}. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. The portraits are new ones, made after what the paintings of the time show.`,
      }),
    },
    allies: {
      folder: 'against-napoleon',
      short: 'Against Napoleon',
      heading: 'Commanders against Napoleon',
      page: (n, few) => ({
        title: `Wellington, Blücher and Kutuzov: ${n} portraits and stories | ${NAME}`,
        description: `The ${n} commanders who fought Napoleon in ${NAME}, from Austria, Egypt, Russia, Britain and Prussia, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} Austrians, Mamluks, Russians, British and Prussians who fought Napoleon in the battles of ${NAME}. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. The portraits are new ones, made after what the paintings of the time show.`,
      }),
    },
  },
  unitRows: 8,
  players: {},
  battle: {
    onMap: () => 'French and Allied units',
    units: 'Each unit stands for a brigade or a small division of the real army, or for the guns of a corps, with the officer who led it and the commander it was under.',
    afterward: 'In the game the battle may end differently, and a bulletin reports your result afterward.',
  },
};
