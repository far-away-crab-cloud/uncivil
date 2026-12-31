// How many men each unit really had, about (src/war/men.ts says how they are told). The corps are Wikipedia's totals, and the regiments of
// the third column those of the Russian inquiry of 1810 (Danilevsky); how a corps was shared out among its brigades is this game's
// estimate where no source has it. Every figure is marked as an estimate.
import type { Men } from '@core/war/men';
import type { Side } from '../sides';

const AUSTERLITZ: Record<string, number> = {
  // Morand, Thiébault and Varé: Thiébault's figures, through Sigler
  f_morand: 1500, f_thiebault: 3400, f_vare: 3500, f_schiner: 1300, f_ferey: 3000, f_candras: 3000, f_levasseur: 2600, f_merle: 3000, f_fery: 1600, f_margaron: 900, f_guns4: 800,
  f_claparede: 1700, f_santon: 400, f_beker: 2300, f_valhubert: 2300, f_demont: 2600, f_debilly: 2600,
  f_kellermann: 1300, f_nansouty: 1600, f_hautpoul: 1350, f_walther: 1400, f_rivaud: 5300, f_drouet: 5000, f_guard: 3700, f_guardhorse: 1300, f_guardguns: 500, f_oudinot: 5700,
  f_heudelet: 1100, f_lochet: 1200, f_kister: 1100, f_bourcier: 830,
  a_szeklers: 3400, a_hussars: 3400, a_lowis: 4300, a_urusov: 6500, a_kiev: 2000, a_guns1: 900, a_jagers: 1000, a_olsufiev: 5200, a_skamensky: 4000,
  a_muller: 4200, a_wimpfen: 3300, a_guns3: 500, a_repninsky: 2500, a_berg: 2500, a_rottermund: 4500, a_jurczek: 4600, a_guns4: 900,
  a_hohenlohe: 1100, a_uhlans: 1900, a_uvarov: 2300, a_dolgorukov: 2200, a_nkamensky: 2000, a_engelhardt: 4400, a_wittgenstein: 1800, a_voropaitsky: 1300, a_cossacks: 1400, a_guns5: 500,
  a_preobrazhensky: 2200, a_semenovsky: 4500, a_horseguards: 1700, a_guardhussars: 1000, a_guardguns: 500,
};

// The French regiments and the Austrian brigades are Wikipedia's figures; how a brigade was shared out among its units is this game's estimate.
const RIVOLI: Record<string, number> = {
  f_4th: 790, f_17th: 780, f_33rd: 1960, f_14th: 1360, f_85th: 1390, f_29th: 1260, f_39th: 980, f_guns1: 300, f_guns2: 350, f_leclerc: 420, f_lasalle: 200, f_32nd: 1850, f_18th: 1600, f_75th: 2370, f_25th: 1230, f_59th: 1410, f_59th2: 1400, f_12th: 530,
  a_liptay1: 2000, a_liptay2: 2000, a_liptay3: 1060, a_koblos1: 1500, a_koblos2: 1500, a_koblos3: 1130, a_ocskay1: 2000, a_ocskay2: 1520, a_reuss1: 1900, a_reuss2: 2500, a_reuss3: 2500, a_horse: 880, a_guns: 400,
  a_vuk1: 1400, a_vuk2: 1400, a_lus1: 1800, a_lus2: 1800, a_lus3: 950,
};

// Half of a division of 4,000 or 5,000 to each French unit. Of the Mamluks there were some 6,000. The men in Embabeh are Chandler's 15,000.
const PYRAMIDS: Record<string, number> = {
  f_desaix1: 2400, f_desaix2: 2400, f_reynier1: 1700, f_reynier2: 1700, f_dugua1: 2200, f_dugua2: 2200, f_vial1: 2000, f_vial2: 2000, f_bon: 2200, f_rampon: 2100, f_guns1: 250, f_guns2: 250, f_guns3: 250, f_guns4: 250,
  a_murad: 900, a_guard: 900, a_ayyub: 850, a_elders: 850, a_young1: 850, a_young2: 850, a_young3: 800, a_bedouin1: 1000, a_bedouin2: 1000, a_janissaries: 2500, a_albanians: 2000, a_villagers1: 5000, a_villagers2: 4500, a_guns1: 350, a_guns2: 350, a_guns3: 300,
};

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(
  Object.entries({ 'rivoli-1797': RIVOLI, 'pyramids-1798': PYRAMIDS, 'austerlitz-1805': AUSTERLITZ }).map(([battle, men]) => [battle, new Map(Object.entries(men).map(([id, n]) => [id, rough(n)]))]),
);

const TOTALS: Record<string, Record<Side, [number, number]>> = {
  'rivoli-1797': { france: [19000, 23000], allies: [27000, 29000] },
  'pyramids-1798': { france: [20000, 25000], allies: [21000, 25000] },
  'austerlitz-1805': { france: [65000, 75000], allies: [73000, 95000] },
};
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
