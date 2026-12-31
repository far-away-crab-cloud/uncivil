// The battles of Japan's Warring States, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';
import { MIKATAGAHARA } from './mikatagahara';
import { NAGASHINO } from './nagashino';
import { NAGAKUTE } from './nagakute';
import { OKEHAZAMA } from './okehazama';
import { SEKIGAHARA } from './sekigahara';
import { YAMAZAKI } from './yamazaki';

export const BATTLES: Scenario[] = [OKEHAZAMA, MIKATAGAHARA, NAGASHINO, YAMAZAKI, NAGAKUTE, SEKIGAHARA].map(dressed);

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
  [NAGASHINO.id]: {
    unifier:
      "Shingen is dead. It was supposed to be a secret, so everybody knew within a month. Nobunaga has used the time: he has sent the shogun away, and there will not be another for thirty years. He has dealt with most of his enemies one by one, and bought every matchlock he could find. Ieyasu has got back some of what he lost. One of the castles he got back is Nagashino, a small one in the hills. He has given it to a man of twenty who used to belong to the Takeda, and the Takeda want both of them back.",
    warlord:
      "Takeda Shingen is dead, and his son Katsuyori has the army. He has done well with it. Last year he took a castle that his father never could. His father's old generals congratulated him, and shook their heads. Now Tokugawa Ieyasu has given the castle of Nagashino to a boy named Okudaira, who had belonged to the Takeda and changed sides. Katsuyori has brought 15,000 men to talk to him about it. It is a small castle. It should not take long.",
  },
  [YAMAZAKI.id]: {
    unifier:
      "The Takeda are gone, and Oda Nobunaga has a third of Japan and most of its attention. He has sent his generals out in all directions to fetch the rest. Hashiba Hideyoshi, who once carried his sandals, is in the west, drowning a castle: he has dammed up a river around it. Akechi Mitsuhide is told to go and help him. On the night of June 20 he marches his 13,000 men out of his castle, and at the fork in the road he turns the other way, to Kyoto, where Nobunaga is staying in a temple with a few pages. By the morning there is nobody left who gives orders.",
    warlord:
      "You have served Oda Nobunaga for fourteen years. He has given you a castle and two provinces, and has shouted at you before guests. He is in Kyoto tonight, in a temple, with a hundred men. All his other generals are at the ends of the country, and you have 13,000 men on the road and orders to go west. There are some fifty theories about why Akechi Mitsuhide turned left at the fork instead. He gave no reason. In the morning Nobunaga is dead, and Mitsuhide sits down to write to everybody. He thinks that he has about two months.",
  },
  [NAGAKUTE.id]: {
    unifier:
      "Hashiba Hideyoshi has avenged Oda Nobunaga, and is now looking after his inheritance so thoroughly that Nobunaga's son Nobukatsu would like it back. Nobukatsu asks the one lord in Japan who has never been in a hurry. Tokugawa Ieyasu takes his side, and sits down with him on the hill of Komaki, north of Nagoya. Hideyoshi arrives with 100,000 men, looks at the hill, and sits down opposite. There they stay for weeks. Then some farmers come to Ieyasu in the evening, and say that a very long line of soldiers is walking past behind him.",
    warlord:
      "You are not one of those who stood in Hideyoshi's way. You are his, and so is this march. But Tokugawa Ieyasu is going to unify Japan too, later on, and today you stand in the way of that. Hideyoshi has sat in front of Ieyasu's hill for weeks, and everybody is bored. Ikeda Tsuneoki, who grew up with Nobunaga, has had an idea: to walk around the hill at night with 20,000 men, and burn Ieyasu's home while he is out. Hideyoshi thinks about it for a day, and lets him go. Tell nobody, he says. It is a line of men six miles long.",
  },
  [SEKIGAHARA.id]: {
    unifier:
      "Ieyasu bowed to Hideyoshi, and was given eight provinces in the east, far away from everything, with a fishing village called Edo to live in. He drained the marsh and waited. Hideyoshi united Japan, invaded Korea twice for nothing, and died in 1598. On his deathbed he made five great lords swear to look after his little son. Ieyasu was the first of them. He has been marrying his children to everybody else's ever since, which was forbidden. In the summer of 1600 he marches off to the north, slowly, looking over his shoulder, to see who will stand up behind him.",
    warlord:
      "Hideyoshi is dead, and has left a son of seven, five great lords who are to rule for him, and five officials who do the work. Ishida Mitsunari is one of the five who do the work. He has measured every rice field in Japan, supplied an army in Korea, and reported what its generals did wrong there, by name. Now he watches Tokugawa Ieyasu taking the country away from the boy, one wedding at a time. When Ieyasu marches off to the north, Mitsunari writes his letters. He is right about nearly everything, and seven generals have already tried to kill him.",
  },
};
