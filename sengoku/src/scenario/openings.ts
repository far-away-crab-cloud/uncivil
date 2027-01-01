// The moving pictures that open the campaigns (src/ui/interlude.ts): what has happened, and who is on the road.
//
// The verse about the cuckoo is of a later time. That Hideyoshi carried Nobunaga's sandals is a story that is told of him. Ieyasu, then named Motoyasu, had been a hostage of the Imagawa, and fought for them at Okehazama.

import { line, ride, type Shot } from '@core/ui/storyShots';

export const OPENINGS: Record<string, Shot[]> = {
  cuckoo: [
    { place: 'tokaido', text: 'Japan, 1560. There is an emperor, there is a shogun, and there are a great many lords who do as they please. This has been going on for almost a hundred years.', columns: [line(1, 9, 'unifier/yari')] },
    { place: 'castle', text: 'There is a verse about the three men who will end it, and a cuckoo that will not sing. Nobunaga kills it. Hideyoshi talks it into singing. Ieyasu waits.', columns: [line(1, 6, 'unifier/samurai')] },
    { place: 'tokaido', text: 'For now, one of them is known as the Fool of Owari. One is said to carry the Fool\'s sandals. And one is marching with the army that is coming to get him.', columns: [line(-1, 9, 'warlord/yari')], with: ['night'] },
  ],
  'in-the-way': [
    { place: 'castle', text: 'Japan, 1560. Lord Imagawa Yoshimoto has three provinces, a fine old name and a taste for poetry. He travels by palanquin.', columns: [line(1, 7, 'warlord/samurai')] },
    { place: 'tokaido', text: 'He is on the road to the west with 25,000 men. The first province in his way belongs to a young man whom everybody calls a fool.', columns: [line(-1, 10, 'warlord/yari')] },
    { place: 'tokaido', text: 'The great lords have the land, the castles and the ancestors. They will be beaten one after the other, by a fool, a farmer\'s son and a hostage.', columns: [ride(1, 5, 'unifier/kiba')], with: ['rain'] },
  ],
};
