// The Army styles of this war: the big heads. The sheets are made by sengoku/art/build_art.py.
import type { UnitType } from '../units';
import type { SetSheet } from '@core/ui/setSheet';

/** Whose soldiers the first sheet has, a row for each, from the top: the Oda; Nobunaga himself, on his black horse; the Imagawa; Yoshimoto himself, on a white one; and the Ikeda, who are the Imagawa under another flag. */
const FIRST: readonly string[] = ['unifier', 'nobunaga', 'warlord', 'yoshimoto', 'ikeda'];
/**
 * And the second, which has the lords of the later battles: the Tokugawa; Ieyasu himself, on his brown horse, and Honda Tadakatsu with his antlers among his samurai; the Takeda; and
 * Shingen himself, with the red armor of Yamagata Masakage among his samurai and horsemen, and the stone throwers among his archers;
 * Hideyoshi, who is the household guard of his own men, and his golden gourd; Akechi Mitsuhide, on his white horse; and for Sekigahara Ishida Mitsunari, with Otani Yoshitsugu on his litter among his
 * samurai and the gunners of the Shimazu, and the red armor again as Ii Naomasa's men wore it.
 */
const LATER: readonly string[] = ['tokugawa', 'ieyasu', 'takeda', 'shingen', 'hashiba', 'akechi', 'ishida', 'ii'];
export const PEOPLES: readonly string[] = [...FIRST, ...LATER];

/** The columns of the sheet, as KINDS in sengoku/art/build_art.py: every kind, then the man with the colors. */
const KINDS: readonly (UnitType | 'colors')[] = ['yari', 'yumi', 'teppo', 'samurai', 'kiba', 'hatamoto', 'umajirushi', 'colors'];

/** One unit of spearmen in five is shown by its colors. */
const setColumn = (type: UnitType, pick = 1): number => KINDS.indexOf(type === 'yari' && pick % 5 === 0 ? 'colors' : type);

/** Two, because a phone cannot take one so tall. The `of` of each is in SET_PICTURES (ui/pictures.ts). */
export const SET_SHEETS: readonly SetSheet[] = [
  { of: 'sengoku-', sets: ['giants'], others: ['traditional'], peoples: FIRST, left: ['warlord', 'yoshimoto', 'ikeda'], columns: KINDS.length, column: setColumn },
  { of: 'sengoku-later-', sets: ['giants'], others: ['traditional'], peoples: LATER, left: ['takeda', 'shingen', 'akechi', 'ishida'], columns: KINDS.length, column: setColumn },
];
