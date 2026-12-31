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

const HATTIN: Record<string, number> = {
  c_raymond: 200, c_tripolifoot: 2600, c_tripolibow: 1100, c_king: 150, c_cross: 200, c_aimery: 100, c_raynald: 150, c_royalfoot: 2600, c_royalfoot2: 2600, c_royalbow: 1100, c_templars: 230, c_hospital: 230,
  c_balian: 100, c_sidon: 60, c_rearfoot: 2600, c_rearfoot2: 2600, c_rearbow: 1100, c_turcopoles: 1500,
  s_taqi: 1200, s_hama: 1200, s_turk1: 1500, s_turk2: 1500, s_northfoot: 1500, s_northbow: 1000, s_guard: 1000, s_drums: 300, s_halqa: 1500, s_afdal: 1200, s_centerfoot: 1500, s_centerbow: 1000, s_turk3: 1500,
  s_turk4: 1500, s_gokbori: 1500, s_turk5: 1500, s_leftfoot: 1500, s_volunteers: 1000, s_tiberias: 1500, s_tiberiasbow: 1000, s_west1: 1500, s_west2: 1200,
};

const JERUSALEM: Record<string, number> = {
  c_wall1: 600, c_wall2: 600, c_wall3: 600, c_wall4: 600, c_wall5: 500, c_balian: 14, c_squires: 60, c_crossbows1: 300, c_sergeants: 300, c_townsmen1: 1000, c_townsmen2: 1000,
  c_heraclius: 200, c_mangonel: 100,
  s_mangonel1: 300, s_mangonel2: 300, s_mangonel3: 300, s_miners1: 500, s_miners2: 500, s_bow1: 1000, s_bow2: 1000, s_bow3: 1000, s_bow4: 1000, s_foot1: 2000, s_foot2: 2000, s_foot3: 2000, s_foot4: 2000,
  s_mamluks1: 1500, s_afdal: 1500, s_volunteers: 2000, s_guard: 1000, s_drums: 200, s_adil: 1500, s_foot5: 2000, s_foot6: 1500,
};

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(
  Object.entries({ 'montgisard-1177': MONTGISARD, 'hattin-1187': HATTIN, 'jerusalem-1187': JERUSALEM, 'arsuf-1191': ARSUF }).map(([battle, men]) => [battle, new Map(Object.entries(men).map(([id, n]) => [id, rough(n)]))]),
);

const TOTALS: Record<string, Record<Side, [number, number]>> = {
  'montgisard-1177': { crusader: [2900, 4500], ayyubid: [15000, 26000] },
  'hattin-1187': { crusader: [16000, 20000], ayyubid: [20000, 40000] },
  'jerusalem-1187': { crusader: [3000, 8000], ayyubid: [18000, 25000] },
  'arsuf-1191': { crusader: [11000, 25000], ayyubid: [25000, 35000] },
};
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: string): [number, number] | undefined => TOTALS[battle]?.[side as Side];
