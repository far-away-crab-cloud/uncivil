// What the plain pages of the site say about these wars (src/war/siteShape.ts), for the page of a battle or a side. The pages about all eras
// are in game/src/site.ts. Wording: STYLE.md and SEO.md.
import { sideIn } from '@core/engine/sides';
import type { WarOnSite } from '@core/war/siteShape';

const NAME = '(Un)Civilization';
const NEW = 'The portraits are new ones, made up after what is told of each.';

export const WAR_ON_SITE: WarOnSite = {
  heading: "Japan's Warring States",
  tree: 'sengoku',
  year: /\d{4}$/,
  as: (b, side) => sideIn(b, side).they,
  sides: {
    unifier: {
      folder: 'nobunaga',
      short: 'Nobunaga',
      heading: 'Oda Nobunaga, Tokugawa Ieyasu and their men',
      label: 'Oda',
      page: (n, few) => ({
        title: `Oda Nobunaga, Tokugawa Ieyasu: ${n} samurai portraits | ${NAME}`,
        description: `Oda Nobunaga, Tokugawa Ieyasu and their samurai in ${NAME}, ${n} people, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people of the armies of Oda Nobunaga and Tokugawa Ieyasu in the battles of ${NAME}. Each has a portrait in the game, and speaks before and during the battles. ${NEW}`,
      }),
    },
    warlord: {
      folder: 'against-nobunaga',
      short: 'Against Nobunaga',
      heading: 'The lords against Nobunaga',
      page: (n, few) => ({
        title: `Takeda Shingen, Imagawa Yoshimoto: ${n} portraits | ${NAME}`,
        description: `The ${n} samurai lords who fought Nobunaga and Ieyasu in ${NAME}, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people who fought against Oda Nobunaga and Tokugawa Ieyasu in the battles of ${NAME}. Each has a portrait in the game, and speaks before and during the battles. ${NEW}`,
      }),
    },
  },
  unitRows: 4,
  players: { own: 'Koto, bamboo flute and drums.' },
  battle: {
    onMap: (b) => `${sideIn(b, 'unifier').name} and ${sideIn(b, 'warlord').name} units`,
    units: 'No list of either army is left. The lords were there, and how many men each of them had is an estimate.',
    afterward: "In the game the battle may end differently, and a runner's news reports your result afterward.",
  },
};
