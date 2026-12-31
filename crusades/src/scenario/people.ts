// Everyone on the People screen: the commanders of the battles, with their years and a page to read more.
import { whoIsWho } from '@core/war/whoIsWho';
import { BATTLES } from './index';
import { STORIES } from './stories';

export type { Person, Tab } from '@core/war/whoIsWho';

/** Wikipedia page and years, by character id. The sergeant, the drummer and the like are nobody in particular. */
const LIVES: Record<string, [page: string, years: string]> = {
  richard: ['Richard_I_of_England', '1157–1199'],
  baldwin: ['Baldwin_IV_of_Jerusalem', '1161–1185'],
  raynald: ['Raynald_of_Châtillon', 'c. 1125–1187'],
  odo: ['Odo_of_St_Amand', 'died 1179'],
  'baldwin-ramla': ['Baldwin_of_Ibelin', 'died about 1187'],
  balian: ['Balian_of_Ibelin', 'c. 1143–1193'],
  reginald: ['Reginald_of_Sidon', 'died about 1202'],
  joscelin: ['Joscelin_III_of_Edessa', 'died after 1190'],
  raymond: ['Raymond_III_of_Tripoli', '1140–1187'],
  gerard: ['Gerard_of_Ridefort', 'died 1189'],
  aimery: ['Aimery_of_Cyprus', 'before 1155–1205'],
  albert: ['Battle_of_Montgisard', 'active 1177'],
  burgundy: ['Hugh_III,_Duke_of_Burgundy', '1142–1192'],
  guy: ['Guy_of_Lusignan', 'c. 1150–1194'],
  garnier: ['Garnier_de_Nablus', '1147–1192'],
  sable: ['Robert_IV_of_Sablé', 'died 1193'],
  champagne: ['Henry_II,_Count_of_Champagne', '1166–1197'],
  avesnes: ['James_of_Avesnes', 'died 1191'],
  'des-barres': ['William_II_des_Barres', 'died 1234'],
  leicester: ['Robert_de_Beaumont,_4th_Earl_of_Leicester', 'died 1204'],
  dreux: ['Robert_II,_Count_of_Dreux', '1154–1218'],
  beauvais: ['Philip_of_Dreux', '1158–1217'],
  carew: ['Battle_of_Arsuf', 'active 1191'],
  humphrey: ['Humphrey_IV_of_Toron', 'c. 1166–1198'],
  ambroise: ['Ambroise', 'active about 1190'],
  saladin: ['Saladin', '1137–1193'],
  'al-adil': ['Al-Adil_I', '1145–1218'],
  'taqi-al-din': ['Al-Muzaffar_Umar', 'died 1191'],
  'al-afdal': ['Al-Afdal_ibn_Salah_ad-Din', 'c. 1169–1225'],
  'ala-al-din': ['Battle_of_Arsuf', 'active 1191'],
  musek: ['Battle_of_Arsuf', 'died 1191'],
  qaimaz: ['Battle_of_Arsuf', 'active 1191'],
  ahmad: ['Battle_of_Montgisard', 'died 1177'],
  isa: ['Battle_of_Montgisard', 'died 1189'],
  gokbori: ['Gökböri', '1154–1233'],
  imad: ['Imad_al-Din_al-Isfahani', '1125–1201'],
  heraclius: ['Heraclius_of_Jerusalem', 'c. 1128–1190 or 1191'],
  'maria-comnena': ['Maria_Komnene,_Queen_of_Jerusalem', 'c. 1154–1217'],
  conrad: ['Conrad_of_Montferrat', 'c. 1146–1192'],
  geoffrey: ['Geoffrey_of_Lusignan', 'c. 1150–1216'],
  louis: ['Louis_III,_Landgrave_of_Thuringia', '1151 or 1152–1190'],
  andrew: ['André_of_Brienne', 'c. 1135–1189'],
  mashtub: ['Siege_of_Acre_(1189–1191)', 'died 1192'],
  qaraqush: ['Baha_al-Din_Qaraqush', 'died 1201'],
  'abu-al-haija': ['Siege_of_Acre_(1189–1191)', 'active 1175–1196'],
  mauleon: ['Battle_of_Jaffa_(1192)', 'died about 1200'],
  'henry-tyois': ['Battle_of_Jaffa_(1192)', 'active 1192'],
  'al-zahir': ['Al-Zahir_Ghazi', '1172–1216'],
  'al-janah': ['Battle_of_Jaffa_(1192)', 'active 1192'],
  ivelin: ['Battle_of_Montgisard', 'active 1177'],
  'baha-al-din': ['Baha_ad-Din_ibn_Shaddad', '1145–1234'],
};

/** A name as it is sorted and matched: the whole of it, for "of Burgundy" alone is half of France. The last é is in `after`: a pattern does not take it for a letter. */
const surname = (name: string): string => name.replace(/^King /, '').replace(/é$/, '');

export const { everyone, personNamed, personOf, namedIn } = whoIsWho({
  battles: () => BATTLES,
  lives: LIVES,
  stories: STORIES,
  surname,
  titles: 'King|Sultan|Duke|Count|Earl|Bishop|Emir',
  after: '(?:é)?',
});
