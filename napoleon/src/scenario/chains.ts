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
  'marengo-1800': [
    army('Army of the Reserve', 'Bonaparte', 'f_guardfoot f_guardhorse', [
      corps("Victor's Divisions", 'Victor', 'f_44th f_101st f_43rd f_96th f_24th f_guns1'),
      corps("Lannes's Divisions", 'Lannes', 'f_6th f_40th f_22nd f_28th'),
      corps('Reserve Cavalry', 'Kellermann', 'f_kellermann f_champeaux f_duvignau'),
      corps("Monnier's Division", 'Monnier', 'f_19th f_70th f_72nd', [], { at: { x: 20, y: 8 } }),
      corps("Desaix's Division", 'Desaix', 'f_9th f_30th f_59th f_guns2', [], { at: { x: 21, y: 7 } }),
    ], { at: { x: 21, y: 7 } }),
    army('Army of Italy', 'Melas', '', [
      corps('Advance Guard and First Line', 'Hadik', 'a_frimont a_julien a_bellegarde a_pilati a_guns1'),
      corps('Right Wing', "O'Reilly", 'a_oreilly a_nauendorf'),
      corps('Second Line', 'Kaim', 'a_debriey a_knesevich a_guns2', [], { at: { x: 2, y: 7 } }),
      corps('Reserve', 'Morzin', 'a_lattermann a_weidenfeld a_nobili a_guns4 a_guns5', [], { at: { x: 2, y: 7 } }),
      corps('Left Wing', 'Ott', 'a_gottesheim a_retz a_sticker a_vogelsang a_guns3', [], { at: { x: 3, y: 4 } }),
    ], { at: ['a_pilati'] }),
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
  'friedland-1807': [
    army('Grande Armée', 'Napoleon', '', [
      corps('Reserve Corps', 'Lannes', 'f_ruffin f_conroux f_albert f_skirmish f_guns1 f_vedel f_harispe'),
      corps('Cavalry', 'Grouchy', 'f_milet f_carrie f_besser f_nansouty'),
      corps('Eighth Corps', 'Mortier', 'f_dupas f_poles f_guns2', [], { at: { x: 0, y: 3 } }),
      corps('Sixth Corps', 'Ney', 'f_marchand f_marcognet f_bisson1 f_bisson2 f_latour f_colbert', [], { at: { x: 1, y: 11 } }),
      corps('First Corps', 'Victor', 'f_dupont1 f_dupont2 f_senarmont f_lahoussaye', [], { at: { x: 1, y: 8 } }),
    ], { at: { x: 1, y: 10 } }),
    army('Russian Army', 'Bennigsen', '', [
      corps('Left Wing', 'Bagration', 'a_baggovut a_raevsky a_raevsky2 a_markov a_markov2 a_guns1 a_grodno a_lvov a_lvov2 a_ostermann a_sukin a_horse'),
      corps('Right Wing', 'Gorchakov', 'a_guns3 a_uvarov a_cossacks a_titov a_titov2 a_kologrivov', [
        corps('Center', 'Dokhturov', 'a_engelhardt a_essen a_essen2'),
      ]),
      corps('Reserve', 'Malutin', 'a_guard a_guard2 a_guns2', [], { at: { x: 18, y: 8 } }),
    ], { at: { x: 17, y: 8 } }),
  ],
  'borodino-1812': [
    army('Grande Armée', 'Napoleon', 'f_guns5', [
      corps('First Corps', 'Davout', 'f_compans f_compans2 f_dessaix f_friant f_guns3'),
      corps('Third Corps', 'Ney', 'f_ledru f_razout f_marchand f_guns2'),
      corps('Fourth Corps', 'Eugène', 'f_delzons f_ornano f_guns1 f_broussier f_morand f_gerard'),
      corps('Fifth Corps', 'Poniatowski', 'f_krasinski f_zajaczek f_polehorse'),
      corps('Eighth Corps', 'Junot', 'f_junot f_tharreau', [], { at: { x: 3, y: 9 } }),
      corps('Cavalry Reserve', 'Murat', 'f_nansouty f_montbrun f_latour f_grouchy f_guns4'),
    ], { at: { x: 5, y: 8 } }),
    army('Russian Army', 'Kutuzov', '', [
      corps('First Army', 'Barclay', 'a_jagers a_eugen a_olsufiev a_tolstoy a_korff a_guns1 a_uvarov a_platov', [
        corps('Sixth Corps', 'Dokhturov', 'a_likhachev a_kaptsevich a_guns2'),
      ]),
      corps('Second Army', 'Bagration', 'a_vorontsov a_neverovsky a_mecklenburg a_guns3 a_sievers a_duka', [
        corps('Seventh Corps', 'Raevsky', 'a_paskevich a_vasilchikov'),
      ]),
      corps('Third Corps', 'Tuchkov', 'a_strogonov a_konovnitsyn a_karpov'),
      corps('Reserve', 'Lavrov', 'a_guard a_horseguard a_guns4', [], { at: { x: 18, y: 6 } }),
    ], { at: { x: 16, y: 0 } }),
  ],
  'waterloo-1815': [
    army('Army of the North', 'Napoleon', '', [
      corps('First Corps', "d'Erlon", 'f_quiot f_quiot2 f_donzelot f_donzelot2 f_marcognet f_durutte f_jacquinot f_guns2 f_guns3'),
      corps('Second Corps', 'Reille', 'f_jerome f_soye f_foy f_foy2 f_bachelu f_pire f_guns1'),
      corps('Sixth Corps', 'Lobau', 'f_simmer f_jeanin f_domon'),
      corps('Cavalry Corps', 'Ney', 'f_milhaud f_kellermann f_guns5'),
      corps('Imperial Guard', 'Cambronne', 'f_young f_grenadiers f_chasseurs f_lefebvre f_guyot f_guns4'),
    ], { at: ['f_guns4'] }),
    army('Allied Army', 'Wellington', '', [
      corps('First Corps', 'Orange', 'a_macdonell a_byng a_maitland a_halkett a_kielmansegge a_ompteda a_baring a_nassau a_bylandt a_dutch a_guns1'),
      corps('Second Corps', 'Hill', 'a_adam a_plat'),
      corps('Reserve', 'Picton', 'a_kempt a_pack a_vincke a_lambert a_brunswick a_guns2'),
      corps('Cavalry', 'Uxbridge', 'a_somerset a_ponsonby a_trip a_grant a_vivian a_guns3'),
      army('Prussian Army', 'Blücher', '', [
        corps('Fourth Corps', 'Bülow', 'p_losthin p_hiller p_horse p_guns p_hacke p_ryssel', [], { at: { x: 21, y: 8 } }),
        corps('Second Corps', 'Pirch', 'p_tippelskirch p_krafft', [], { at: { x: 21, y: 11 } }),
        corps('First Corps', 'Zieten', 'p_steinmetz p_roder', [], { at: { x: 21, y: 4 } }),
      ], { at: { x: 21, y: 10 } }),
    ], { at: ['a_maitland'] }),
  ],
};
