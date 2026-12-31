// Who commanded whom at each battle (src/war/command.ts has what a command is). austerlitz.ts says where it is from.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
  'rivoli-1797': [
    army('Army of Italy', 'Bonaparte', 'f_guns2', [
      corps("Joubert's Division", 'Joubert', 'f_4th f_17th f_33rd f_14th f_85th f_29th f_39th f_guns1'),
      corps("Masséna's Division", 'Masséna', 'f_32nd f_18th f_75th f_25th f_leclerc f_lasalle', [], { at: { x: 14, y: 14 } }),
      corps("Rey's Division", 'Rey', 'f_59th f_59th2 f_12th', [], { at: { x: 5, y: 14 } }),
    ]),
    army('Army of Alvinczi', 'Alvinczi', '', [
      corps('First Column', 'Lusignan', 'a_lus1 a_lus2 a_lus3', [], { at: { x: 0, y: 12 } }),
      corps('Second Column', 'Liptay', 'a_liptay1 a_liptay2 a_liptay3'),
      corps('Third Column', 'Koblos', 'a_koblos1 a_koblos2 a_koblos3'),
      corps('Fourth Column', 'Ocskay', 'a_ocskay1 a_ocskay2'),
      corps('Fifth Column', 'Quosdanovich', 'a_reuss1 a_reuss2 a_reuss3 a_horse a_guns'),
      corps('Sixth Column', 'Vukassovich', 'a_vuk1 a_vuk2'),
    ], { at: ['a_koblos1'] }),
  ],
  'pyramids-1798': [
    army('Army of the Orient', 'Bonaparte', '', [
      corps("Desaix's Division", 'Desaix', 'f_desaix1 f_desaix2 f_guns1'),
      corps("Reynier's Division", 'Reynier', 'f_reynier1 f_reynier2 f_guns2'),
      corps("Dugua's Division", 'Dugua', 'f_dugua1 f_dugua2 f_guns3'),
      corps("Vial's Division", 'Vial', 'f_vial1 f_vial2'),
      corps("Bon's Division", 'Bon', 'f_bon f_rampon f_guns4'),
    ], { at: ['f_dugua1'] }),
    army('Army of the Beys', 'Murad Bey', 'a_murad a_guard', [
      corps('Horse of the Beys', 'Ayyub Bey', 'a_ayyub a_elders a_young1 a_young2 a_young3 a_bedouin1 a_bedouin2'),
      corps('Garrison of Embabeh', 'Janissaries', 'a_janissaries a_albanians a_villagers1 a_villagers2 a_guns1 a_guns2 a_guns3'),
    ]),
  ],
  'austerlitz-1805': [
    army('Grande Armée', 'Napoleon', '', [
      corps('Imperial Guard', 'Bessières', 'f_guard f_guardhorse f_guardguns'),
      corps('Fourth Corps', 'Soult', 'f_morand f_thiebault f_vare f_schiner f_ferey f_candras f_guns4 f_levasseur f_merle f_fery f_margaron'),
      corps('Fifth Corps', 'Lannes', 'f_claparede f_santon f_beker f_valhubert f_demont f_debilly'),
      corps('First Corps', 'Bernadotte', 'f_rivaud f_drouet'),
      corps('Third Corps', 'Davout', 'f_heudelet f_lochet f_kister f_bourcier', [], { at: { x: 0, y: 12 } }),
      corps('Cavalry Reserve', 'Murat', 'f_kellermann f_nansouty f_hautpoul f_walther'),
      corps('Grenadier Division', 'Oudinot', 'f_oudinot'),
    ], { at: ['f_guard', 'f_oudinot'] }),
    army('Army of the Two Emperors', 'Kutuzov', '', [
      corps('Left Wing', 'Buxhöwden', 'a_lowis a_urusov a_kiev a_guns1 a_olsufiev a_skamensky a_jagers a_wimpfen a_muller a_guns3 a_hussars a_szeklers'),
      corps('Fourth Column', 'Kollowrat', 'a_repninsky a_berg a_rottermund a_jurczek a_guns4'),
      corps('Fifth Column', 'Liechtenstein', 'a_hohenlohe a_uhlans a_uvarov'),
      corps('Right Wing', 'Bagration', 'a_engelhardt a_nkamensky a_dolgorukov a_wittgenstein a_voropaitsky a_cossacks a_guns5'),
      corps('Russian Imperial Guard', 'Constantine', 'a_preobrazhensky a_semenovsky a_horseguards a_guardhussars a_guardguns'),
    ], { at: ['a_repninsky', 'a_berg'] }),
  ],
};
