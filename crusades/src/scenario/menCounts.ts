// How many men each unit really had, about (src/war/men.ts says how they are told). No list of either army is left. The totals are those of modern
// writers, and how they were shared out is this game's estimate: every figure is marked as one.
import type { Men } from '@core/war/men';
import type { Side } from '../sides';

const ARSUF: Record<string, number> = {
  c_templars: 180, c_templefoot: 900, c_vancross: 700, c_turcopoles: 500, c_bretons: 130, c_angevinfoot: 1300, c_poitevins: 130, c_poitoucross: 700, c_poitoufoot: 1300,
  c_standard: 300, c_normans: 180, c_englishfoot: 1400, c_englishbow: 700, c_richard: 100, c_desbarres: 150, c_burgundy: 130, c_champagnefoot: 1300, c_champagnecross: 800,
  c_flemings: 100, c_unhorsed: 100, c_hospital: 180, c_hospital2: 80, c_hospfoot: 900, c_rearcross: 800, c_rearfoot: 1300, c_rearbow: 600,
  s_turk1: 1500, s_turk2: 1500, s_nubian1: 900, s_taqi: 700, s_hama: 800, s_kurds: 900, s_rightfoot: 1200, s_turk3: 1500, s_turk4: 1500, s_nubian2: 900, s_qaimaz: 700, s_afdal: 800,
  s_centercross: 700, s_centerfoot: 1200, s_centerfoot2: 1200, s_guard: 500, s_drums: 300, s_halqa: 1000, s_turk5: 1500, s_turk6: 1500, s_nubian3: 900, s_adil: 900, s_egypt: 1000, s_mosul: 800, s_bedouin: 900, s_leftfoot: 1200,
};

const MONTGISARD: Record<string, number> = {
  c_templars: 84, c_raynald: 60, c_ramla: 50, c_balian: 40, c_sidon: 50, c_joscelin: 45, c_king: 46, c_cross: 100, c_ascalon: 700, c_jerusalem: 700, c_gaza: 300, c_crossbows: 400, c_crossbows2: 400, c_turcopoles: 300,
  s_guard: 500, s_saffron: 500, s_drums: 200, s_archers: 800, s_kurds: 800, s_taqi: 1000, s_ahmad: 800, s_plain1: 1000, s_plain2: 1000, s_plain3: 1000, s_plain4: 1000, s_turks: 1000, s_baggage: 500, s_baggage2: 500,
  s_ivelin: 800, s_ramlaturks: 1000, s_lydda: 1000, s_lyddaturks: 1000, s_calcalia: 900, s_bedouin: 700,
};

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(
  Object.entries({ 'montgisard-1177': MONTGISARD, 'arsuf-1191': ARSUF }).map(([battle, men]) => [battle, new Map(Object.entries(men).map(([id, n]) => [id, rough(n)]))]),
);

const TOTALS: Record<string, Record<Side, [number, number]>> = {
  'montgisard-1177': { crusader: [2900, 4500], ayyubid: [15000, 26000] },
  'arsuf-1191': { crusader: [11000, 25000], ayyubid: [25000, 35000] },
};
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
