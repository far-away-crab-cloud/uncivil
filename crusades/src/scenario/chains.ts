// Who commanded whom at each battle (src/war/command.ts has what a command is). arsuf.ts says where it is from.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
  'arsuf-1191': [
    army('Army of the Crusade', 'King Richard', 'c_richard', [
      corps('The Van', 'Robert de Sablé', 'c_templars c_templefoot c_vancross c_turcopoles c_bretons c_angevinfoot'),
      corps('The Poitevins', 'King Guy', 'c_poitevins c_poitoucross c_poitoufoot'),
      corps('The Guard of the Standard', 'Robert of Leicester', 'c_standard c_normans c_englishfoot c_englishbow'),
      corps('The French', 'Hugh of Burgundy', 'c_burgundy c_desbarres c_flemings c_unhorsed'),
      corps('The Landward Side', 'Henry of Champagne', 'c_champagnefoot c_champagnecross'),
      corps('The Rear', 'Garnier de Nablus', 'c_hospital c_hospital2 c_hospfoot c_rearcross c_rearfoot c_rearbow'),
    ]),
    army('Army of Saladin', 'Saladin', 's_guard s_halqa s_drums', [
      corps('The Right Wing', 'Taqi al-Din', 's_turk1 s_turk2 s_nubian1 s_taqi s_hama s_kurds s_rightfoot'),
      corps('The Center', 'Al-Afdal', 's_turk3 s_turk4 s_nubian2 s_qaimaz s_afdal s_centercross s_centerfoot s_centerfoot2'),
      corps('The Left Wing', 'Al-Adil', 's_turk5 s_turk6 s_nubian3 s_adil s_egypt s_mosul s_bedouin s_leftfoot'),
    ]),
  ],
};
