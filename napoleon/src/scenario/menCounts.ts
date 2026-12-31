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

// Regiments and brigades by Wikipedia's order of battle. The gunners are this game's estimate.
const MARENGO: Record<string, number> = {
  f_44th: 2250, f_101st: 930, f_43rd: 2330, f_96th: 2070, f_24th: 2170, f_guns1: 200, f_kellermann: 570, f_6th: 1410, f_40th: 2140, f_22nd: 1530, f_28th: 1580, f_champeaux: 400, f_duvignau: 840,
  f_guardfoot: 870, f_guardhorse: 360, f_19th: 670, f_70th: 1410, f_72nd: 1900, f_9th: 1830, f_30th: 1200, f_59th: 1820, f_guns2: 420,
  a_frimont: 1290, a_julien: 2210, a_bellegarde: 1470, a_pilati: 1360, a_guns1: 200, a_oreilly: 2230, a_nauendorf: 770, a_debriey: 1640, a_knesevich: 3300, a_guns2: 400, a_gottesheim: 810, a_retz: 2000, a_sticker: 2600,
  a_guns3: 250, a_guns4: 350, a_guns5: 250, a_lattermann: 2120, a_weidenfeld: 2240, a_nobili: 1870, a_vogelsang: 2190,
};

// The page counts battalions and squadrons only: these are this game's estimates, at some 600 men to a battalion and 130 to a squadron.
const FRIEDLAND: Record<string, number> = {
  f_ruffin: 2600, f_conroux: 2600, f_albert: 2400, f_skirmish: 1800, f_milet: 850, f_carrie: 850, f_besser: 1000, f_guns1: 500, f_nansouty: 2400, f_dupas: 5200, f_guns2: 400, f_vedel: 2700, f_harispe: 2700, f_poles: 3900,
  f_marchand: 3600, f_marcognet: 4200, f_bisson1: 2800, f_bisson2: 5000, f_latour: 2400, f_colbert: 1200, f_dupont1: 3500, f_dupont2: 3600, f_senarmont: 700, f_lahoussaye: 1700,
  a_baggovut: 4200, a_raevsky: 2500, a_raevsky2: 2500, a_markov: 2400, a_markov2: 2400, a_guns1: 800, a_grodno: 2300, a_engelhardt: 3400, a_essen: 2200, a_essen2: 2200, a_guns3: 900, a_uvarov: 3000, a_cossacks: 1500, a_lvov: 2250, a_lvov2: 2250, a_ostermann: 2100, a_sukin: 2100, a_titov: 2800, a_titov2: 2800, a_horse: 2500,
  a_guard: 2500, a_guard2: 2500, a_guns2: 500, a_kologrivov: 2200,
};

// Neither page counts the single divisions: these are this game's estimates, fitted to the totals of those who fought.
const BORODINO: Record<string, number> = {
  f_delzons: 5500, f_ornano: 2000, f_guns1: 2600, f_broussier: 4800, f_morand: 6500, f_gerard: 5500, f_grouchy: 3500, f_guns2: 2200, f_guns3: 3000, f_guns5: 1500, f_guns4: 1800, f_compans: 5500, f_compans2: 5500, f_dessaix: 4800, f_friant: 7000,
  f_ledru: 3800, f_razout: 3300, f_marchand: 3000, f_nansouty: 4500, f_montbrun: 4000, f_latour: 3500, f_krasinski: 4300, f_zajaczek: 4300, f_polehorse: 1700, f_junot: 4600, f_tharreau: 4200,
  a_jagers: 1700, a_eugen: 5200, a_olsufiev: 5000, a_tolstoy: 9500, a_korff: 4200, a_guns1: 3500, a_uvarov: 2500, a_platov: 5000, a_paskevich: 5400, a_vasilchikov: 5400, a_guns2: 3000, a_likhachev: 4900, a_kaptsevich: 5000,
  a_vorontsov: 4100, a_neverovsky: 4000, a_mecklenburg: 4500, a_guns3: 3000, a_sievers: 3500, a_duka: 2400, a_strogonov: 4300, a_konovnitsyn: 4000, a_karpov: 1500, a_guard: 11500, a_horseguard: 2400, a_guns4: 2000,
};

// Divisions and brigades by the order of battle, the smaller ones put together; the gunners, and some of the horse, are this game's estimates.
const WATERLOO: Record<string, number> = {
  f_jerome: 4000, f_soye: 3900, f_foy: 2450, f_foy2: 2400, f_bachelu: 4180, f_pire: 1840, f_guns1: 900, f_quiot: 2100, f_quiot2: 2080, f_donzelot: 2700, f_donzelot2: 2620, f_marcognet: 4080, f_durutte: 4030, f_jacquinot: 1740, f_guns2: 1000, f_guns3: 1000, f_guns5: 900,
  f_milhaud: 2980, f_kellermann: 3700, f_lefebvre: 2560, f_guyot: 1720, f_simmer: 4000, f_jeanin: 3100, f_domon: 2200, f_young: 4280, f_grenadiers: 4060, f_chasseurs: 4600, f_guns4: 1200,
  a_macdonell: 1500, a_baring: 400, a_nassau: 4300, a_byng: 1900, a_maitland: 2000, a_halkett: 2250, a_kielmansegge: 3200, a_ompteda: 1500, a_guns1: 900, a_kempt: 2470, a_bylandt: 3200, a_pack: 2170, a_vincke: 5000,
  a_guns2: 1000, a_vivian: 2300, a_somerset: 1320, a_ponsonby: 1330, a_trip: 3400, a_grant: 2900, a_lambert: 2570, a_adam: 2620, a_plat: 4300, a_brunswick: 5900, a_dutch: 6700, a_guns3: 1200,
  p_losthin: 6900, p_hiller: 6200, p_horse: 2700, p_guns: 1100, p_hacke: 6400, p_ryssel: 6900, p_tippelskirch: 5500, p_krafft: 5400, p_steinmetz: 5000, p_roder: 1700,
};

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(
  Object.entries({ 'rivoli-1797': RIVOLI, 'pyramids-1798': PYRAMIDS, 'marengo-1800': MARENGO, 'austerlitz-1805': AUSTERLITZ, 'friedland-1807': FRIEDLAND, 'borodino-1812': BORODINO, 'waterloo-1815': WATERLOO }).map(([battle, men]) => [battle, new Map(Object.entries(men).map(([id, n]) => [id, rough(n)]))]),
);

const TOTALS: Record<string, Record<Side, [number, number]>> = {
  'rivoli-1797': { france: [19000, 23000], allies: [27000, 29000] },
  'pyramids-1798': { france: [20000, 25000], allies: [21000, 25000] },
  'marengo-1800': { france: [28000, 30000], allies: [28000, 30400] },
  'austerlitz-1805': { france: [65000, 75000], allies: [73000, 95000] },
  'friedland-1807': { france: [56000, 65000], allies: [46000, 60000] },
  'borodino-1812': { france: [103000, 135000], allies: [103800, 138000] },
  'waterloo-1815': { france: [71000, 77000], allies: [110000, 124000] },
};
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
