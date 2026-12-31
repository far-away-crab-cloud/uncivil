import * as ancient from '../../../macedon/src/ui/frontPictures';
import * as crusades from '../../../crusades/src/ui/frontPictures';
import * as sengoku from '../../../sengoku/src/ui/frontPictures';
import * as napoleon from '../../../napoleon/src/ui/frontPictures';
import * as civil from '../../../uncivil/src/ui/frontPictures';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';

// the pictures of the ancients come first on the sheet, then those of the Crusades, of Japan's and of Napoleon's wars: game/art/join.py
const KNIGHTS = 28 + Object.keys(crusades.PAPER).length;
const SAMURAI = KNIGHTS + Object.keys(sengoku.PAPER).length;
const AFTER = { crusades: 28, sengoku: KNIGHTS, napoleon: SAMURAI, civil: SAMURAI + Object.keys(napoleon.PAPER).length };
type Its = { PAPER: Record<string, number>; FRONT_PAGES: Record<string, string[]>; FRONT_ANY: string[] };

/** The pictures of one era under names that tell them from those of another. */
const under = (name: keyof typeof AFTER, its: Its): Its => ({
  PAPER: Object.fromEntries(Object.entries(its.PAPER).map(([p, at]) => [`${name}-${p}`, at + AFTER[name]])),
  FRONT_PAGES: Object.fromEntries(Object.entries(its.FRONT_PAGES).map(([b, pages]) => [b, pages.map((p) => `${name}-${p}`)])),
  FRONT_ANY: its.FRONT_ANY.map((p) => `${name}-${p}`),
});
const K = under('crusades', crusades);
const J = under('sengoku', sengoku);
const N = under('napoleon', napoleon);
const C = under('civil', civil);

export const PAPER: Record<string, number> = { ...ancient.PAPER, ...K.PAPER, ...J.PAPER, ...N.PAPER, ...C.PAPER };
export const FRONT_PAGES: Record<string, string[]> = { ...ancient.FRONT_PAGES, ...K.FRONT_PAGES, ...J.FRONT_PAGES, ...N.FRONT_PAGES, ...C.FRONT_PAGES };
export let FRONT_ANY: string[] = ofEra(ancient.FRONT_ANY, K.FRONT_ANY, J.FRONT_ANY, N.FRONT_ANY, C.FRONT_ANY);
onEra(() => (FRONT_ANY = ofEra(ancient.FRONT_ANY, K.FRONT_ANY, J.FRONT_ANY, N.FRONT_ANY, C.FRONT_ANY)));
