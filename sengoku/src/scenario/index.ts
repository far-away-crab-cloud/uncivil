// The battles of Japan's Warring States, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';
import { MIKATAGAHARA } from './mikatagahara';
import { OKEHAZAMA } from './okehazama';

export const BATTLES: Scenario[] = [OKEHAZAMA, MIKATAGAHARA].map(dressed);

export const findBattle = (id: string): Scenario | undefined => BATTLES.find((b) => b.id === id);

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [OKEHAZAMA.id]: {
    unifier:
      "Japan has an emperor, who has no money, and a shogun, who has no power. For almost a hundred years every lord has made war on his neighbors, and whoever had a castle has been a king. One of the smallest of them is Oda Nobunaga of Owari. He went about in his youth with his shirt off and gourds on his belt, eating melons in the street, and people called him the Fool. It took him eight years, and a brother, to get hold of his own province. Now the greatest lord on the East Sea road has crossed the border with 25,000 men. The advisers want to hold the castle of Kiyosu. Nobunaga has talked to them all evening about something else.",
    warlord:
      "Imagawa Yoshimoto is what a lord should be. He has three rich provinces, a palace in Sunpu that people compare with Kyoto, laws that others copy, and very good manners. He is related to the shogun. For years he has been taking Owari a castle at a time. Now he has come himself, with 25,000 men, to see to the rest of it. Whether he means to go on to Kyoto afterward he has not said. In front of him there is only the Fool of Owari, and a few forts of planks and mud. Young Motoyasu, who grew up in Sunpu as a hostage, has been sent ahead with the rice.",
  },
  [MIKATAGAHARA.id]: {
    unifier:
      "Twelve years have gone by. Oda Nobunaga has marched to Kyoto and made a shogun, and now they cannot stand each other. The shogun has written to every great lord in Japan and asked for help, and the greatest of them has answered. Takeda Shingen has come down out of his mountains. Between him and Nobunaga there is only Nobunaga's one reliable ally. The boy who brought the rice at Okehazama has changed his name to Tokugawa Ieyasu, and has two provinces, a castle at Hamamatsu, and a name for never doing anything in a hurry.",
    warlord:
      "Imagawa Yoshimoto's three provinces are gone. Takeda Shingen took one of them, and Tokugawa Ieyasu another. Nobunaga sits in Kyoto with a shogun who would like to be rid of him, and burned the temples of Mount Hiei in 1571. Everybody who hates him has agreed to rise at the same time, and Shingen is the one they are all waiting for. He has the best horsemen in Japan and generals who have been with him for thirty years. He is fifty-one, and has a cough that nobody is allowed to mention.",
  },
};
