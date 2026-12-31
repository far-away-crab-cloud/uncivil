// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1177, when Saladin first met the army of Jerusalem in the field, and lost. */
export const YEAR_ONE = 1177;

const ENDING =
  'However your battle went, this is how the real war ended. Richard took Jaffa, marched on Jerusalem twice, and turned back twice. In the summer of 1192 Saladin nearly had Jaffa back, and Richard waded ashore from his ship and took it from him again. By then both of them were ill. In September they made a truce for three years: the coast from Tyre to Jaffa for the Crusaders, Jerusalem for Saladin, and the road open to every pilgrim. The two never met. Richard was taken prisoner on the way home, and it cost England a fortune to get him back. Saladin died six months after the truce, and had given away so much that there was not enough money left for his grave.';

const BATTLES = ['arsuf-1191'];

export const PLANS: Plan[] = [
  {
    id: 'lionheart',
    name: 'The Lionheart',
    army: 'The Third Crusade',
    of: 'crusades',
    numeral: '',
    side: 'crusader',
    battles: BATTLES,
    map: 'kingdom',
    about: 'Lead the army of the Third Crusade. It begins with Richard the Lionheart at Arsuf, September 1191, who has to get a column of knights past Saladin without letting them off the leash. More battles are on their way.',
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
    about: 'Lead the army of Saladin, Sultan of Egypt and Syria. It begins at Arsuf, September 1191, with the fastest bowmen in the world and an enemy who will not come out and be shot at properly. More battles are on their way, among them Hattin, at the Horns that this campaign is named for.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { crusader: ['lionheart'], ayyubid: ['saladin'] };
