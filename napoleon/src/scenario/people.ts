// Everyone on the People screen: the commanders of the battles, with their years and a page to read more.
import { whoIsWho } from '@core/war/whoIsWho';
import { BATTLES } from './index';
import { STORIES } from './stories';

export type { Person, Tab } from '@core/war/whoIsWho';

/** Wikipedia page and years, by character id. The sergeant, the drummer and the like are nobody in particular. */
const LIVES: Record<string, [page: string, years: string]> = {
  napoleon: ['Napoleon', '1769-1821'],
  berthier: ['Louis-Alexandre_Berthier', '1753-1815'],
  soult: ['Jean-de-Dieu_Soult', '1769-1851'],
  'saint-hilaire': ['Louis-Vincent-Joseph_Le_Blond_de_Saint-Hilaire', '1766-1809'],
  vandamme: ['Dominique_Vandamme', '1770-1830'],
  legrand: ['Claude_Juste_Alexandre_Legrand', '1762-1815'],
  davout: ['Louis-Nicolas_Davout', '1770-1823'],
  friant: ['Louis_Friant', '1758-1829'],
  lannes: ['Jean_Lannes', '1769-1809'],
  murat: ['Joachim_Murat', '1767-1815'],
  bernadotte: ['Charles_XIV_John', '1763-1844'],
  bessieres: ['Jean-Baptiste_Bessières', '1768-1813'],
  rapp: ['Jean_Rapp', '1771-1821'],
  oudinot: ['Nicolas_Oudinot', '1767-1847'],
  tsar: ['Alexander_I_of_Russia', '1777-1825'],
  kutuzov: ['Mikhail_Kutuzov', '1745-1813'],
  francis: ['Francis_II,_Holy_Roman_Emperor', '1768-1835'],
  weyrother: ['Franz_von_Weyrother', '1755-1806'],
  miloradovich: ['Mikhail_Miloradovich', '1771-1825'],
  kollowrat: ['Johann_Kollowrat', '1748-1816'],
  buxhowden: ['Friedrich_Wilhelm_von_Buxhoeveden', '1750-1811'],
  dokhturov: ['Dmitry_Dokhturov', '1756-1816'],
  langeron: ['Louis_Alexandre_Andrault_de_Langeron', '1763-1831'],
  przhebishevsky: ['Ignacy_Przybyszewski', 'born 1755'],
  kienmayer: ['Michael_von_Kienmayer', '1756-1828'],
  liechtenstein: ['Johann_I_Joseph,_Prince_of_Liechtenstein', '1760-1836'],
  bagration: ['Pyotr_Bagration', '1765-1812'],
  constantine: ['Grand_Duke_Konstantin_Pavlovich_of_Russia', '1779-1831'],
};

/** The name to look for in a unit's leader and in a text: the last word of it. */
const surname = (name: string): string => name.split(' ').at(-1) ?? name;

export const { everyone, personNamed, personOf, namedIn } = whoIsWho({
  battles: () => BATTLES,
  lives: LIVES,
  stories: STORIES,
  surname,
  titles: 'Emperor|Tsar|Marshal|General|Grand Duke|Prince|Lieutenant General',
});
