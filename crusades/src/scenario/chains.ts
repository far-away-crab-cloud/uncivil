// Who commanded whom at each battle (src/war/command.ts has what a command is). The notes at the top of each battle say where it is from. Montgisard's wings are this game's guess.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
  'montgisard-1177': [
    army('Army of the Kingdom', 'King Baldwin', 'c_king c_cross', [
      corps('The Temple', 'Odo of Saint-Amand', 'c_templars c_gaza'),
      corps('The Barons', 'Raynald of Châtillon', 'c_raynald c_ramla c_balian c_sidon'),
      corps('The Men of the Towns', 'Count Joscelin', 'c_joscelin c_ascalon c_jerusalem c_crossbows c_crossbows2 c_turcopoles'),
    ]),
    army('Army of Saladin', 'Saladin', 's_guard s_saffron s_drums s_archers', [
      corps('The Wings', 'Taqi al-Din', 's_taqi s_ahmad s_plain1 s_plain2 s_plain3 s_plain4 s_turks'),
      corps('The Baggage', 'Isa al-Hakkari', 's_kurds s_baggage s_baggage2'),
      corps('The Raiders', 'Ivelin the Armenian', 's_ivelin s_ramlaturks s_lydda s_lyddaturks s_calcalia s_bedouin'),
    ]),
  ],
  'hattin-1187': [
    army('Army of the Kingdom', 'King Guy', 'c_king c_cross', [
      corps('The Front', 'Raymond of Tripoli', 'c_raymond c_tripolifoot c_tripolibow'),
      corps('The Middle', 'Aimery of Lusignan', 'c_aimery c_raynald c_royalfoot c_royalfoot2 c_royalbow'),
      corps('The Rear', 'Gerard de Ridefort', 'c_templars c_hospital c_balian c_sidon c_rearfoot c_rearfoot2 c_rearbow c_turcopoles'),
    ]),
    army('Army of Saladin', 'Saladin', 's_guard s_halqa s_drums', [
      corps('The Right Wing', 'Taqi al-Din', 's_taqi s_hama s_turk1 s_turk2 s_northfoot s_northbow'),
      corps('The Center', 'Al-Afdal', 's_afdal s_centerfoot s_centerbow s_turk3 s_turk4 s_tiberias s_tiberiasbow'),
      corps('The Left Wing', 'Gokbori', 's_gokbori s_turk5 s_leftfoot s_volunteers s_west1 s_west2'),
    ]),
  ],
  'jerusalem-1187': [
    army('The Defenders of Jerusalem', 'Balian of Ibelin', 'c_balian c_heraclius', [
      corps('On the Wall', 'A master smith', 'c_wall1 c_wall2 c_wall3 c_wall4 c_wall5 c_mangonel'),
      corps('Behind It', 'Balian of Ibelin', 'c_squires c_crossbows1 c_sergeants c_townsmen1 c_townsmen2'),
    ]),
    army('Army of Saladin', 'Saladin', 's_guard s_drums s_mamluks1', [
      corps('At the North Wall', 'An emir of the foot', 's_mangonel1 s_mangonel2 s_miners1 s_bow1 s_bow2 s_bow3 s_foot1 s_foot2 s_foot3 s_foot6 s_volunteers'),
      corps('The Men from Egypt', 'Al-Adil', 's_adil s_foot5'),
      corps('On the Mount of Olives', 'Al-Afdal', 's_afdal s_mangonel3 s_miners2 s_bow4 s_foot4'),
    ]),
  ],
  'acre-1189': [
    army('Army before Acre', 'King Guy', 'c_king c_gospels', [
      corps('The Left', 'Landgrave Louis', 'c_templars c_landgrave c_germans c_pisans'),
      corps('The Middle', 'Conrad of Montferrat', 'c_conrad c_andrew c_foot1 c_foot2 c_bows1'),
      corps('The Right', 'James of Avesnes', 'c_hospital c_avesnes c_danes c_bows2'),
      corps('The Camp', 'Geoffrey of Lusignan', 'c_geoffrey c_pilgrims'),
    ]),
    army('Army of Saladin', 'Saladin', 's_guard s_drums s_bow1 s_servants', [
      corps('The Right Wing', 'Taqi al-Din', 's_taqi s_qaimaz s_turk1 s_nablus s_diyarbakr'),
      corps('The Center', 'Al-Afdal', 's_mosul s_afdal s_isa'),
      corps('The Left Wing', 'Gokbori', 's_mashtub s_sinjar s_gokbori s_turk2 s_asadiya'),
      corps('The Garrison of Acre', 'Qaraqush', 's_wall1 s_qaraqush s_haija s_garrison'),
    ]),
  ],
  'jaffa-1192': [
    army('Army at Jaffa', 'King Richard', 'c_king c_banner', [
      corps('The Line', 'Count Henry of Champagne', 'c_line1 c_henry c_line2 c_leicester c_line3'),
      corps('The Crossbows', 'A captain from Genoa', 'c_bows1 c_bows2 c_bows3 c_sailors1'),
      corps('The Town', 'Whoever was still in the castle', 'c_town c_sailors2'),
    ]),
    army('Army of Saladin', 'Saladin', 's_guard s_drums s_mamluks1', [
      corps('Against the Camp', 'Al-Janah', 's_janah s_mamluks2 s_mamluks3 s_turk1 s_turk2 s_turk3 s_kurds1 s_kurds2'),
      corps('Against the Town', 'Al-Zahir', 's_zahir s_aleppo s_raiders s_turk4'),
    ]),
  ],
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
