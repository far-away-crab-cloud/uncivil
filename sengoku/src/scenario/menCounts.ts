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

const NAGASHINO: Record<string, number> = {
  o_nobunaga: 1500, o_umbrella: 500, o_nobutada: 5000, o_sakuma: 4000, o_hashiba: 3500, o_sassa: 400, o_takigawa: 3500, o_maeda: 400, o_nonomura: 400, o_niwa: 4000, o_shibata: 4300, t_ieyasu: 800, t_fan: 200, t_okubo: 700, t_ishikawa: 1700, t_honda: 1000,
  t_sakai: 1000, t_sakaiyari: 1200, t_matsudaira: 800, o_kanamori: 1000, t_okudaira: 300, t_castleguns: 200,
  k_katsuyori: 1000, k_standard: 200, k_baba: 600, k_babayari: 700, k_sanada: 900, k_tsuchiya: 700, k_anayama: 900, k_naito: 1000, k_hara: 900, k_teppo: 600, k_nobukado: 1000, k_obata: 900, k_yamagata: 600, k_yamagatafoot: 1000, k_yumi: 500, k_kosaka: 1100, k_muroga: 900, k_kawakubo: 400, k_saegusa: 400, k_fort: 200,
};

const YAMAZAKI: Record<string, number> = {
  h_takayama: 800, h_takayamayari: 1200, h_nakagawa: 1500, h_nakagawateppo: 1000, h_kuroda: 2000, h_hidenaga: 3000, h_mikoda: 1000, h_ikeda: 2000, h_motosuke: 1000, h_kato: 2000, h_hideyoshi: 3500, h_gourd: 500, h_hachisuka: 4000, h_nakamura: 3000, h_hori: 3000, h_niwa: 3000, h_nobutaka: 4000,
  a_mitsuhide: 1000, a_banner: 300, a_guard: 1200, a_teppo: 800, a_rider: 1000, a_saito: 900, a_saitoyari: 1100, a_ajiki: 2500, a_ise: 900, a_mimaki: 600, a_yumi: 700, a_matsuda: 900, a_namikawa: 700, a_matsudateppo: 400, a_tsuda: 1200, a_tsudayumi: 800, a_shoryuji: 1000,
};

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(
  Object.entries({ 'okehazama-1560': OKEHAZAMA, 'mikatagahara-1573': MIKATAGAHARA, 'nagashino-1575': NAGASHINO, 'yamazaki-1582': YAMAZAKI }).map(([battle, men]) => [battle, new Map(Object.entries(men).map(([id, n]) => [id, rough(n)]))]),
);

const TOTALS: Record<string, Record<Side, [number, number]>> = {
  'okehazama-1560': { unifier: [2000, 3000], warlord: [5000, 7000] },
  'mikatagahara-1573': { unifier: [11000, 28000], warlord: [27000, 43000] },
  'nagashino-1575': { unifier: [38000, 72000], warlord: [15000, 20000] },
  'yamazaki-1582': { unifier: [20000, 40000], warlord: [10000, 16000] },
};
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
