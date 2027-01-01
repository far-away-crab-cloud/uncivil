// The moving pictures that open the campaigns (src/ui/interlude.ts): what has happened, and who is on the road.
//
// Sources: William of Tyre 21.1 (the king's hand, and how he rode) and 21.20 to 21.23 (Montgisard); Baha ad-Din and Ibn al-Athir for how Saladin went to Egypt.

import { line, mixed, ride, type Shot } from '@core/ui/storyShots';

export const OPENINGS: Record<string, Shot[]> = {
  lionheart: [
    { place: 'jerusalem', text: 'In 1099 the knights of the First Crusade took Jerusalem, and killed a great many of the people in it. Their grandchildren have been holding on to it ever since.', columns: [line(1, 7, 'kingdom/spearman')] },
    { place: 'jerusalem', text: 'It is 1177 now. King Baldwin is sixteen, and has leprosy. There is no feeling in his right hand, and he is one of the best riders in the kingdom.', columns: [ride(1, 4, 'kingdom/knight')] },
    { place: 'holy-coast', text: 'Saladin is coming up the coast from Egypt with a great army. Most of the king\'s knights are far away in the north, besieging somebody else.', columns: [ride(1, 5, 'ayyubid/mamluk')] },
  ],
  saladin: [
    { place: 'holy-coast', text: 'Saladin came to Egypt with his uncle\'s army nine years ago, and said afterward that he had not wanted to go. He rules it now.', columns: [ride(1, 5, 'ayyubid/mamluk')] },
    { place: 'jerusalem', text: 'He rules most of Syria too. Between the two lies the Kingdom of Jerusalem, with all its castles and knights, right across the road.', columns: [ride(-1, 4, 'kingdom/knight')] },
    { place: 'holy-coast', text: 'In November 1177 its best knights are away in the north, and its king is sixteen and ill. The army marches past Gaza. It does not look difficult.', columns: [mixed(1, ['ayyubid/mountedbow', 1], null, ['ayyubid/mountedbow', 1], null, ['ayyubid/bowman', 5])] },
  ],
};
