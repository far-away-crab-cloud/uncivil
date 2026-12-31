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
  joubert: ['Barthélemy_Catherine_Joubert', '1769-1799'],
  massena: ['André_Masséna', '1758-1817'],
  leclerc: ['Charles_Leclerc_(general,_born_1772)', '1772-1802'],
  lasalle: ['Antoine_Charles_Louis_de_Lasalle', '1775-1809'],
  rey: ['Gabriel_Venance_Rey', '1763-1836'],
  alvinczi: ['József_Alvinczi', '1735-1810'],
  koblos: ['Samuel_Köblös', '1754-1804'],
  liptay: ['Anton_Lipthay_de_Kisfalud', '1745-1800'],
  ocskay: ['Joseph_Ocskay_von_Ocsko', '1740-1805'],
  quosdanovich: ['Peter_Vitus_von_Quosdanovich', '1738-1802'],
  lusignan: ['Franz_Joseph,_Marquis_de_Lusignan', '1753-1832'],
  vukassovich: ['Josef_Philipp_Vukassovich', '1755-1809'],
  desaix: ['Louis_Desaix', '1768-1800'],
  reynier: ['Jean_Reynier', '1771-1814'],
  dugua: ['Battle_of_the_Pyramids', '1744-1802'],
  bon: ['Louis_André_Bon', '1758-1799'],
  rampon: ['Antoine-Guillaume_Rampon', '1759-1842'],
  murad: ['Murad_Bey', 'c. 1750-1801'],
  ibrahim: ['Ibrahim_Bey_(Mamluk)', '1735-1817'],
  ayyub: ['Battle_of_the_Pyramids', 'died 1798'],
  jabarti: ['Abd_al-Rahman_al-Jabarti', '1753-1825'],
  victor: ['Claude-Victor_Perrin', '1764-1841'],
  kellermann: ['François_Étienne_de_Kellermann', '1770-1835'],
  marmont: ['Auguste_de_Marmont', '1774-1852'],
  melas: ['Michael_von_Melas', '1729-1806'],
  zach: ['Anton_von_Zach', '1747-1826'],
  hadik: ['Karl_Joseph_Hadik_von_Futak', '1756-1800'],
  kaim: ['Konrad_Valentin_von_Kaim', '1737-1801'],
  ott: ['Peter_Karl_Ott_von_Bátorkéz', '1738-1809'],
  ney: ['Michel_Ney', '1769-1815'],
  mortier: ['Édouard_Mortier,_Duke_of_Treviso', '1768-1835'],
  grouchy: ['Emmanuel_de_Grouchy,_marquis_de_Grouchy', '1766-1847'],
  bennigsen: ['Levin_August_von_Bennigsen', '1745-1826'],
  gorchakov: ['Andrei_Ivanovich_Gorchakov', '1779-1855'],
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
