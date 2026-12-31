// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1177, when Saladin first met the army of Jerusalem in the field, and lost. */
export const YEAR_ONE = 1177;

const ENDING =
  'However your battle went, this is how the real war ended. Richard took Jaffa, marched on Jerusalem twice, and turned back twice. In the summer of 1192 Saladin nearly had Jaffa back, and Richard waded ashore from his ship and took it from him again. By then both of them were ill. In September they made a truce for three years: the coast from Tyre to Jaffa for the Crusaders, Jerusalem for Saladin, and the road open to every pilgrim. The two never met. Richard was taken prisoner on the way home, and it cost England a fortune to get him back. Saladin died six months after the truce, and had given away so much that there was not enough money left for his grave.';

const BATTLES = ['montgisard-1177', 'hattin-1187', 'jerusalem-1187', 'arsuf-1191'];

export const PLANS: Plan[] = [
  {
    id: 'lionheart',
    name: 'The Lionheart',
    army: 'The Kingdom and the Third Crusade',
    of: 'crusades',
    numeral: '',
    side: 'crusader',
    battles: BATTLES,
    map: 'kingdom',
    about: 'Defend the Kingdom of Jerusalem against Saladin. At Montgisard, 1177, its king is sixteen, and has 375 knights and one good moment. Hattin is a larger army, a worse king and no water. Jerusalem has a wall, and bakers on it. Then Richard comes, and wins at Arsuf. More battles are on their way.',
    ending: ENDING,
  },
  {
    id: 'saladin',
    name: 'Horns of a Dilemma',
    army: 'The army of Saladin',
    of: 'crusades',
    numeral: '',
    side: 'ayyubid',
    battles: BATTLES,
    map: 'kingdom',
    about: 'Lead Saladin, Sultan of Egypt and Syria. At Montgisard, 1177, he is a little too sure of himself. At Hattin he has thirsty knights in front of him, and the Horns that this campaign is named for. Then there is the wall of Jerusalem, and at Arsuf there is Richard. More battles are on their way.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { crusader: ['lionheart'], ayyubid: ['saladin'] };
