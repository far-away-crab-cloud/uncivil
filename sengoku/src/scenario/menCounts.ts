// How many men each unit stood for, as far as anybody knows: of the single lords almost nothing is. The totals are from the notes at the top of
// each battle, and are shared out here by this game.
import type { Men } from '@core/war/men';
import type { Side } from '../sides';

const OKEHAZAMA: Record<string, number> = {
  o_nobunaga: 150, o_guard: 200, o_umbrella: 50, o_mori: 200, o_ikeda: 150, o_hayashi: 200, o_sassa: 200, o_maeda: 50, o_yari1: 300, o_yari2: 300, o_teppo: 100, o_yumi: 100, o_nakajima: 200, o_zenshoji: 300,
  i_ii: 300, i_iiyari: 400, i_vanyumi: 200, i_vanteppo: 150, i_kuno: 400, i_matsui: 200, i_matsuiyari: 300, i_yui: 350, i_yoshimoto: 300, i_standard: 100, i_sunpu1: 350, i_sunpu2: 350, i_campyari1: 400, i_campyumi: 200, i_kiba: 200, i_okabe: 300, i_okabeyumi: 200, i_asahina: 300, i_asahinayari: 500,
};

const MIKATAGAHARA: Record<string, number> = {
  t_ieyasu: 500, t_fan: 200, t_okubo: 400, t_yumi: 500, t_ishikawa: 700, t_ishikawayari: 900, t_sakakibara: 500, t_matsudaira: 800, t_ogasawara: 700, t_honda: 500, t_sakai: 700, t_sakaiyari: 900, t_natsume: 500, t_towers: 200, o_sakuma: 1500, o_takigawa: 600, o_hirate: 900,
  k_stones: 600, k_oyamada: 1000, k_oyamadayari: 1500, k_naito: 1500, k_naitokiba: 700, k_yamagata: 1500, k_yamagatafoot: 3000, k_katsuyori: 1200, k_katsuyoriyari: 2000, k_obata: 1000, k_baba: 1500, k_babayari: 2500, k_teppo: 600, k_shingen: 1500, k_standard: 400, k_kaiyari: 2500, k_anayama: 1500, k_anayamayari: 2500,
};

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(
  Object.entries({ 'okehazama-1560': OKEHAZAMA, 'mikatagahara-1573': MIKATAGAHARA }).map(([battle, men]) => [battle, new Map(Object.entries(men).map(([id, n]) => [id, rough(n)]))]),
);

const TOTALS: Record<string, Record<Side, [number, number]>> = {
  'okehazama-1560': { unifier: [2000, 3000], warlord: [5000, 7000] },
  'mikatagahara-1573': { unifier: [11000, 28000], warlord: [27000, 43000] },
};
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
