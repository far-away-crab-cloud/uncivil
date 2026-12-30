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

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = { 'austerlitz-1805': new Map(Object.entries(AUSTERLITZ).map(([id, n]) => [id, rough(n)])) };

const TOTALS: Record<string, Record<Side, [number, number]>> = { 'austerlitz-1805': { france: [65000, 75000], allies: [73000, 95000] } };
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
