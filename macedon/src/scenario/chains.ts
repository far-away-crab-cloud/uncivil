// Who commanded whom at each battle (src/war/command.ts has what a command is). At Gaugamela: Arrian 3.11 to 3.12.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
  // the ride of four days before the battle: Arrian 3.7 to 3.8
  'scouts-331bc': [army('Army of Macedon', 'Alexander', 'm_royal m_paeonians m_coenus m_agrianians'), army("The Great King's Army", 'Mazaeus', 'p_scouts p_picket')],
  // Diodorus 16.86.1 for the two wings; who led the brigades is not recorded
  'chaeronea-338bc': [
    army('Army of Macedon', 'Philip', 'm_guards m_guards2 m_javelins m_archers', [
      corps('Left Wing', 'Alexander', 'm_companions m_companions2'),
      corps('Phalanx', 'Officers of King Philip', 'm_elimiotis m_orestis m_lyncestis m_tymphaea m_lower'),
    ]),
    army('Army of the Greeks', 'Theagenes', 'p_reserve', [
      corps('Thebans and Boeotians', 'Theagenes', 'p_sacred p_thebans1 p_thebans2 p_boeotians'),
      corps('Allies', 'Officers of the allies', 'p_achaeans p_corinthians p_euboeans'),
      corps('Athenians', 'Chares', 'p_athens1 p_athens2 p_athens3 p_light'),
    ]),
  ],
  // Arrian 1.14.1 to 1.14.3 for the Macedonians. The satraps had no one commander (1.12.8): Arsites, whose province it was, stands for them.
  'granicus-334bc': [
    army('Army of Macedon', 'Alexander', 'm_royal', [
      corps('Right Wing', 'Alexander', 'm_companions m_socrates m_prodromoi m_archers m_agrianians m_hypaspists'),
      corps('Phalanx', 'Craterus', 'm_perdiccas m_coenus m_amyntas m_philip m_meleager m_craterus'),
      corps('Left Wing', 'Parmenion', 'm_thessalians m_allied m_thracians'),
    ]),
    army('Army of the Satraps', 'Arsites', 'p_paphlagonians p_niphates p_petines', [
      corps('Left Wing', 'Memnon', 'p_memnon p_cilicians p_hyrcanians p_nobles'),
      corps('Right Wing', 'Rheomithres', 'p_medes p_rheomithres p_bactrians'),
      corps('Hired Greeks', 'Omares', 'p_greeks1 p_greeks2 p_greeks3 p_greeks4'),
    ]),
  ],
  // Polybius 3.72 and Livy 21.55
  'trebia-218bc': [
    army('Roman Army', 'Sempronius', 'm_sempronius m_velites1 m_velites2 m_horse1 m_horse2 m_cenomani m_allies1 m_allies2 m_allies3 m_allies4', [
      corps('The Legions', 'Centurion', 'm_hastati1 m_hastati2 m_hastati3 m_principes1 m_principes2 m_triarii'),
    ]),
    army('Army of Hannibal', 'Hannibal', 'p_hannibal p_slingers1 p_spaniards1 p_horse1 p_horse2 p_numidians1 p_numidians2 p_elephants1 p_elephants2', [
      corps('Celts', 'Celtic chief', 'p_celts1 p_celts2 p_celts3'),
      corps('Libyans', 'Libyan captain', 'p_libyans1 p_libyans2'),
      corps("Mago's Ambush", 'Mago', 'p_mago p_magofoot'),
    ]),
  ],
  // Polybius 3.83 and Livy 22.4 to 22.6
  'trasimene-217bc': [
    army('Roman Army', 'Flaminius', 'm_flaminius m_velites m_horse m_van1 m_van2 m_allies1 m_allies2 m_allies3', [
      corps('The Legions', 'Centurion', 'm_hastati1 m_hastati2 m_principes1 m_principes2 m_triarii'),
    ]),
    army('Army of Hannibal', 'Hannibal', 'p_hannibal p_slingers1 p_javelins p_spaniards1 p_spaniards2', [
      corps('Libyans', 'Libyan captain', 'p_libyans1 p_libyans2'),
      corps('Celts', 'Celtic chief', 'p_celts1 p_celts2 p_celts3 p_insubres'),
      corps('Horse', 'Maharbal', 'p_maharbal p_numidians'),
    ]),
  ],
  // Polybius 3.113 to 3.116; Maharbal is Livy's (22.46)
  'cannae-216bc': [
    army('Roman Army', 'Varro', 'm_allied1 m_allied2', [
      corps('The Legions', 'Servilius', 'm_hastati1 m_hastati2 m_hastati3 m_principes1 m_principes2 m_principes3 m_triarii1 m_triarii2 m_velites1 m_velites2 m_allies1 m_allies2'),
      corps('Roman Horse', 'Paullus', 'm_paullus m_horse'),
    ]),
    army('Army of Hannibal', 'Hannibal', 'p_hannibal p_slingers1 p_slingers2', [
      corps('Celts', 'Celtic chief', 'p_celts1 p_celts2 p_celts3'),
      corps('Spaniards', 'Mago', 'p_spaniards1 p_spaniards2'),
      corps('Libyans', 'Libyan captain', 'p_libyans1 p_libyans2 p_libyans3 p_libyans4'),
      corps('Heavy Horse', 'Captain of horse', 'p_horse1 p_horse2 p_horse3 p_horse4'),
      corps('Numidians', 'Maharbal', 'p_numidians1 p_numidians2'),
    ]),
  ],
  // Polybius 11.20 to 11.24, and Livy 28.13 to 28.15 for Silanus and the slingers
  // Polybius 8.3 and Livy 24.33
  'syracuse-213bc': [
    army('Roman Army in Sicily', 'Marcellus', 'm_landing1 m_landing2 m_landing3 m_harps1 m_harps2 m_fleet1 m_fleet2', [
      corps('At the Gate', 'Appius Claudius', 'm_engines m_velites m_appius1 m_appius2 m_appius3'),
    ]),
    army('Syracuse', 'Epicydes', 'p_epicydes p_hired p_citizens1 p_citizens2 p_gate1 p_gate2 p_sea1 p_sea2', [
      corps('The Engines', 'Archimedes', 'p_engines1 p_engines2'),
    ]),
  ],
  // Livy 27.48
  'metaurus-207bc': [
    army('Army of the Two Consuls', 'Livius', 'm_horse m_livius1 m_livius2 m_livius3 m_livius4', [
      corps('The Middle', 'Porcius Licinus', 'm_velites m_porcius1 m_porcius2'),
      corps('The Men from the South', 'Nero', 'm_nero m_nero1 m_nero2 m_nerohorse'),
    ]),
    army('Army of Hasdrubal', 'Hasdrubal', 'p_hasdrubal p_horse p_spaniards1 p_spaniards2 p_spaniards3 p_libyans p_elephants1 p_elephants2 p_ligurians1 p_ligurians2 p_ligurians3 p_slingers p_sleepers', [
      corps('Gauls', 'Celtic chief', 'p_gauls1 p_gauls2'),
    ]),
  ],
  'ilipa-206bc': [
    army('Roman Army in Spain', 'Scipio', 'm_scipio', [
      corps('Right Wing', 'Scipio', 'm_hastati2 m_allies2 m_principes2 m_triarii2 m_velites2 m_horse2'),
      corps('Left Wing', 'Marcius', 'm_hastati1 m_allies1 m_principes1 m_triarii1 m_velites1 m_horse1'),
      corps('Spanish Allies', 'Spanish chief', 'm_spaniards1 m_spaniards2 m_spaniards3'),
    ]),
    army('Army of Carthage in Spain', 'Hasdrubal son of Gesco', 'p_hasdrubal', [
      corps('Libyans', 'Libyan captain', 'p_libyans1 p_libyans2 p_libyans3 p_libyans4'),
      corps('Right Wing', 'Mago', 'p_mago p_elephants1 p_slingers1 p_spanish1 p_spanish2 p_levy1'),
      corps('Left Wing', 'Masinissa', 'p_masinissa p_numidians p_elephants2 p_slingers2 p_spanish3 p_spanish4 p_levy2'),
    ]),
  ],
  // Polybius 15.9 to 15.11. He names nobody below the generals but the leaders of the horse
  'zama-202bc': [
    army('Roman Army in Africa', 'Scipio', 'm_scipio', [
      corps('Hastati', 'Officers of General Scipio', 'm_hastati1 m_hastati2 m_hastati3 m_hastati4 m_velites1 m_velites2 m_velites3'),
      corps('Principes', 'Officers of General Scipio', 'm_principes1 m_principes2 m_principes3 m_principes4'),
      corps('Triarii', 'Officers of General Scipio', 'm_triarii1 m_triarii2'),
      corps('Italian Horse', 'Laelius', 'm_laelius m_allies m_italians'),
      corps('Numidians', 'Masinissa', 'm_masinissa m_numidians2 m_numidians m_numidianFoot'),
    ]),
    army('Army of Carthage', 'Hannibal', 'p_elephants1 p_elephants2 p_elephants3 p_elephants4 p_horse p_numidians', [
      corps('Hired Men', 'Officers of the hired men', 'p_ligurians p_celts1 p_celts2 p_moors p_slingers1 p_slingers2'),
      corps('Libyans and Citizens', 'Officers of Carthage', 'p_libyans1 p_libyans2 p_citizens1 p_citizens2'),
      corps('Army of Italy', 'Hannibal', 'p_hannibal p_veterans1 p_veterans2 p_veterans3 p_bruttians'),
    ]),
  ],
  // Arrian 5.12.2, 5.13.4, 5.16.3 and 5.11.3
  'hydaspes-326bc': [
    army('Army of Macedon', 'Alexander', 'm_royal', [
      corps('Cavalry of the Right', 'Alexander', 'm_hephaestion m_perdiccas m_bactrians m_dahae'),
      corps('Cavalry of the Left', 'Coenus', 'm_coenus m_demetrius'),
      corps('Foot', 'Seleucus', 'm_hypaspists m_cleitus m_antigenes m_archers m_agrianians'),
      corps('From the Camp', 'Craterus', 'm_craterus m_alcetas m_polyperchon m_taxila'),
    ]),
    army('Army of King Porus', 'Porus', 'p_porus p_elephants1 p_elephants2 p_elephants3 p_bank p_foot1 p_foot2 p_foot3 p_foot4 p_bows1 p_bows2 p_bows3 p_chariots1 p_chariots2 p_horse1 p_horse2 p_horse3 p_horse4'),
  ],
  // Arrian 3.18.4 to 3.18.9
  'gates-330bc': [
    army('Army of Macedon', 'Alexander', 'm_royal m_troop m_hypaspists m_perdiccas m_agrianians m_archers m_ptolemy', [
      corps('In Front of the Wall', 'Craterus', 'm_craterus m_meleager m_campArchers m_campHorse'),
    ]),
    army('Army of Persis', 'Ariobarzanes', 'p_horse p_camp1 p_camp2 p_camp3 p_camp4 p_outpost p_wall1 p_wall2 p_wall3 p_north1 p_north2 p_south1 p_south2'),
  ],
  // Arrian 2.8 to 2.9 for the Macedonians; Curtius 3.9 for who commanded what under the Great King
  'issus-333bc': [
    army('Army of Macedon', 'Alexander', 'm_royal m_mercs', [
      corps('Right Wing', 'Alexander', 'm_companions m_hypaspists m_archers m_prodromoi m_agrianians'),
      corps('Phalanx', 'Craterus', 'm_craterus m_meleager m_ptolemy m_amyntas m_perdiccas m_coenus'),
      corps('Left Wing', 'Parmenion', 'm_thessalians m_pharsalus m_allied m_cretans m_thracians'),
    ]),
    army("The Great King's Army", 'Darius', 'p_kinsmen p_apple p_oxathres p_cardaces1 p_cardaces2 p_cardaces3 p_hill1 p_hill2', [
      corps('Cavalry by the Sea', 'Nabarzanes', 'p_nabarzanes p_persians p_armoured p_medes p_archers1'),
      corps('Hired Greeks', 'Thymondas', 'p_greeks1 p_greeks2 p_greeks3 p_greeks4'),
      corps('Left Wing', 'Aristomedes', 'p_archers2 p_aristomedes p_hyrcanians'),
    ]),
  ],
  // Arrian 2.23.2 for the ships with gangways, 2.20.1 to 2.20.3 and 2.24.1 for the fleets; who had the mole is Curtius 4.3.1, of an earlier day
  'tyre-332bc': [
    army('Army of Macedon', 'Alexander', '', [
      corps('The Assault', 'Alexander', 'm_royal m_admetus m_coenus m_rams1 m_rams2'),
      corps('On the Mole', 'Craterus', 'm_craterus m_archers m_engines'),
      corps('Phoenician Fleet', 'Gerostratus', 'm_aradus m_sidon m_marines_s'),
      corps('Fleet of Cyprus', 'Pnytagoras', 'm_cyprus1 m_cyprus2 m_marines_n'),
    ]),
    army('City of Tyre', 'Azemilcus', 'p_temple p_agenor p_citizens1', [
      corps('On the Wall', 'Officers of the Tyrians', 'p_wall_s1 p_wall_s2 p_wall_e1 p_wall_e2 p_wall_n1 p_wall_n2 p_wall_w'),
      corps('In the Harbors', 'Officers of the Tyrian fleet', 'p_galley1 p_galley2 p_galley3 p_galley4'),
    ]),
  ],
  'gaugamela-331bc': [
    army('Army of Macedon', 'Alexander', 'm_royal m_league1 m_league2 m_campguard', [
      corps('Right Wing', 'Alexander', 'm_companions m_hypaspists m_balacrus m_archers m_agrianians m_prodromoi m_menidas m_cleander'),
      corps('Phalanx', 'Craterus', 'm_coenus m_perdiccas m_meleager m_polyperchon m_simmias m_craterus'),
      corps('Left Wing', 'Parmenion', 'm_thessalians m_allied m_thracians m_agathon'),
    ]),
    army("The Great King's Army", 'Darius', 'p_kinsmen p_apple p_greeks1 p_greeks2 p_carians p_mardians p_indians p_elephants p_chariots3 p_babylonians p_uxians p_redsea', [
      corps('Left Wing', 'Bessus', 'p_bactrians p_vanguard p_scythians p_dahae p_arachosians p_persians p_cadusians p_chariots1 p_chariots2'),
      corps('Right Wing', 'Mazaeus', 'p_syrians p_medes p_armenians p_cappadocians p_parthians p_hyrcanians p_albanians p_chariots4'),
    ]),
  ],
  // Caesar 1.24 to 1.26 for the lines, and 1.25 for the Boii and Tulingi. Who had which legion he does not say: Labienus had two of them, and the
  // hill above the enemy, on a march some days before (1.21)
  'bibracte-58bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_cretans m_slingers', [
      corps('Left of the Line', 'Officers of Caesar', 'm_seventh1 m_seventh2 m_seventh3 m_eighth1 m_eighth2 m_eighth3'),
      corps('Right of the Line', 'Labienus', 'm_ninth1 m_ninth2 m_ninth3 m_tenth1 m_tenth2 m_tenth3'),
      corps('On the Hilltop', 'Sextius Baculus', 'm_eleventh1 m_eleventh2 m_twelfth1 m_twelfth2'),
      corps('Horse of the Gauls', 'Diviciacus', 'm_aedui m_gauls'),
    ]),
    army('Army of the Helvetii', 'Divico', 'p_divico p_nobles p_horse1 p_horse2 p_javelins', [
      corps('The Helvetii', 'Divico', 'p_helvetii1 p_helvetii2 p_helvetii3 p_helvetii4 p_helvetii5 p_helvetii6 p_helvetii7 p_helvetii8'),
      corps('At the Wagons', 'Horn blower', 'p_wagons1 p_wagons2 p_wagons3'),
      corps('Boii and Tulingi', 'Chief of the Boii', 'p_boii1 p_boii2 p_tulingi p_boiilight'),
    ]),
  ],
  // Caesar 1.51 and 1.52: a legate over each legion, whom he doesn't name, himself on the right, and Crassus with the horse, who sent in the third line
  'vosges-58bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_ninth1 m_ninth2 m_tenth1 m_tenth2', [
      corps('Left of the Line', 'Officers of Caesar', 'm_eleventh1 m_eleventh2 m_seventh1 m_seventh2 m_eighth1 m_eighth2 m_twelfth1 m_twelfth2'),
      corps('Horse and Third Line', 'Publius Crassus', 'm_crassus m_horse m_third1 m_third2 m_third3 m_third4'),
      corps('At the Small Camp', 'Officers of Caesar', 'm_allies1 m_allies2 m_allies3 m_guard'),
    ]),
    army('Army of the Germans', 'Ariovistus', 'p_ariovistus', [
      corps('The Suebi', 'Ariovistus', 'p_suebi1 p_suebi2 p_suebi3 p_suebi4 p_suebi5'),
      corps('The Other Peoples', 'Ariovistus', 'p_sedusii p_nemetes p_vangiones1 p_vangiones2 p_triboci p_marcomanni1 p_marcomanni2 p_harudes1 p_harudes2'),
      corps('Horsemen and Runners', 'Officers of Ariovistus', 'p_riders1 p_runners1 p_riders2 p_runners2'),
      corps('At the Wagons', 'Officers of Ariovistus', 'p_wagons'),
    ]),
  ],
  // Caesar 2.23 for who stood where, 2.25 for Baculus, and 2.19 and 2.26 for the two legions with the baggage. Labienus took the camp over the river with the Tenth (2.26)
  'sabis-57bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_seventh1 m_seventh2 m_horse1 m_horse2 m_slingers m_numidians', [
      corps('Left Wing', 'Labienus', 'm_ninth1 m_ninth2 m_tenth1 m_tenth2'),
      corps('Center', 'Officers of Caesar', 'm_eighth1 m_eighth2 m_eleventh1 m_eleventh2'),
      corps('Twelfth Legion', 'Sextius Baculus', 'm_twelfth1 m_twelfth2'),
      corps('Behind the Baggage', 'Officers of Caesar', 'm_thirteenth1 m_thirteenth2 m_fourteenth1 m_fourteenth2'),
      corps('In the Camp', 'Camp servant', 'm_servants'),
    ]),
    army('Army of the Belgae', 'Boduognatus', 'p_boduognatus p_horse', [
      corps('The Nervii', 'Boduognatus', 'p_nervii1 p_nervii2 p_nervii3 p_nervii4 p_nervii5 p_nervii6 p_nervii7 p_nervii8 p_nervii9'),
      corps('Young Men of the Nervii', 'Hedge layer', 'p_young'),
      corps('The Allies', 'Officers of Boduognatus', 'p_atrebates1 p_atrebates2 p_atrebates3 p_viromandui1 p_viromandui2 p_young2'),
    ]),
  ],
  // Caesar 5.38 to 5.44 for the camp, and 5.46 to 5.49 for the two legions that came
  'wintercamp-54bc': [
    army("Cicero's Legion", 'Quintus Cicero', 'm_quintus m_second m_fourth m_fifth m_sixth m_seventh m_eighth m_ninth m_tenth', [
      corps('At the Gate', 'Titus Pullo', 'm_pullo'),
      corps('Beside Him', 'Lucius Vorenus', 'm_vorenus'),
      corps('Third Cohort', 'Officers of Quintus Cicero', 'm_third'),
      corps("Caesar's Relief", 'Caesar', 'm_caesar m_relief1 m_relief2 m_relief3 m_horse', [corps('Legion of Fabius', 'Gaius Fabius', 'm_fabius1 m_fabius2 m_fabius3')]),
    ]),
    army('Army of the Belgae', 'Ambiorix', 'p_ambiorix p_eburones1 p_eburones2 p_horse', [
      corps('The Nervii', 'Chiefs of the Nervii', 'p_nervii1 p_nervii2 p_nervii3 p_nervii4 p_nervii5 p_nervii6 p_sling1 p_sling2 p_young'),
      corps('The Aduatuci', 'Chiefs of the Nervii', 'p_aduatuci1 p_aduatuci2'),
      corps('Peoples under the Nervii', 'Chiefs of the Nervii', 'p_centrones p_levaci p_geidumni'),
    ]),
  ],
  // Caesar 7.45 for the legion in the woods, 7.47 for the Tenth, which was with him, 7.49 and 7.51 for Sextius and the Thirteenth, and 7.50 for the two centurions
  'gergovia-52bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_tenth1 m_tenth2 m_archers', [
      corps('Eighth Legion', 'Lucius Fabius', 'm_eighth1 m_eighth2'),
      corps('Up the Mountain', 'Officers of Caesar', 'm_sixth1 m_sixth2 m_eleventh1 m_eleventh2'),
      corps('The Small Camp', 'Titus Sextius', 'm_thirteenth1 m_thirteenth2'),
      corps('In the Woods', 'Officers of Caesar', 'm_fifth1 m_fifth2 m_horse'),
      corps('The Mules', 'Mule driver', 'm_mules1 m_mules2'),
      corps('The Aedui', 'Officers of Caesar', 'm_aedui1 m_aedui2 m_aedui3'),
    ]),
    army('Army of the Gauls', 'Vercingetorix', 'g_vercingetorix g_arverni1 g_arverni2 g_arverni3 g_arverni4 g_arverni5 g_horse1', [
      corps('The Allies', 'Officers of Vercingetorix', 'g_cadurci1 g_cadurci2 g_lemovices1 g_lemovices2 g_pictones g_turones g_andi g_aulerci g_carnutes g_horse2 g_javelins'),
      corps('The Nitiobriges', 'Teutomatus', 'g_nitiobriges'),
      corps('In the Town', 'Woman of Gergovia', 'g_town1 g_town2 g_archers'),
    ]),
  ],
  // Caesar 7.81 for Antony and Trebonius, 7.83 for the two legions in the camp, 7.86 and 7.87 for those whom he sent there, 7.76 for the four leaders outside, and 7.88 for Sedulius
  'alesia-52bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_tenth1 m_tenth2 m_archers m_slingers', [
      corps('The Camp under the Hill', 'Antistius Reginus', 'm_reginus1 m_reginus2 m_rebilus1 m_rebilus2'),
      corps('Sent to the Camp', 'Labienus', 'm_labienus m_forty'),
      corps('Inner Line', 'Decimus Brutus', 'm_brutus m_fabius'),
      corps('Works in the Plain', 'Mark Antony', 'm_antony1 m_antony2 m_treb1 m_treb2'),
      corps('In the Forts', 'Officers of Caesar', 'm_fort1 m_fort2'),
      corps('Horsemen', 'Officers of Caesar', 'm_germans1 m_germans2 m_horse'),
    ]),
    army('Army of the Gauls', 'Vercingetorix', 'g_vercingetorix g_arverni1 g_arverni2 g_arverni3 g_arverni4', [
      corps('In Alesia', 'Officers of Vercingetorix', 'g_cadurci g_parisii g_senones g_aulerci g_archers g_javelins'),
      corps('Relief Army', 'Commius', 'p_commius p_atrebates p_aedui1 p_aedui2 p_sequani p_santones p_bituriges p_armorica p_horse1 p_horse2 p_archers'),
      corps('Behind the Hill', 'Vercassivellaunus', 'p_cousin p_pick1 p_pick2 p_lemovices p_ruteni p_pictones p_carnutes p_slingers'),
    ]),
  ],
  // Caesar 3.62 for Marcellinus and the Ninth, 3.65 for Antony, 3.67 for his own two wings and for Pulcio, and 3.69 for the Fifth
  'dyrrhachium-48bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_relief1 m_relief2 m_relief3 m_relief4 m_relief5 m_relief6 m_horse', [
      corps('At the Sea', 'Marcellinus', 'm_ninth1 m_ninth2 m_ninth3 m_ninth4 m_outer m_slingers'),
      corps('From the Next Fort', 'Mark Antony', 'm_antony1 m_antony2 m_antony3'),
    ]),
    army("Pompey's Army", 'Pompey', 'p_pompey p_fifth1 p_fifth2', [
      corps('Sixty Cohorts', 'Officers of Pompey', 'p_first1 p_first2 p_third1 p_third2 p_lentulus1 p_lentulus2 p_cilicia1 p_cilicia2 p_archers1 p_archers2'),
      corps('In the Boats', 'Officers of Pompey', 'p_boats1 p_boats2'),
      corps('Horsemen', 'Labienus', 'p_labienus p_horse'),
      corps('In the Old Camp', 'Titus Pullo', 'p_pullo p_camp'),
    ]),
  ],
  // Caesar 3.88 and 3.89, and Plutarch for Pompey's left wing under Domitius (Caesar 44)
  'pharsalus-48bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_fourth1 m_fourth2 m_horse m_runners', [
      corps('Left Wing', 'Mark Antony', 'm_ninth m_eighth m_third1'),
      corps('Center', 'Domitius Calvinus', 'm_seventh m_eleventh m_twelfth m_third2 m_third3'),
      corps('Right Wing', 'Publius Sulla', 'm_thirteenth m_tenth1 m_third4 m_third5', [corps('The Volunteers', 'Crastinus', 'm_tenth2')]),
      corps('In the Camp', 'Officers of Caesar', 'm_camp'),
    ]),
    army("Pompey's Army", 'Pompey', 'p_pompey', [
      corps('Right Wing', 'Lentulus', 'p_cilicia1 p_spain1 p_spain2'),
      corps('Center', 'Metellus Scipio', 'p_lentulus1 p_lentulus2 p_syria1 p_syria2 p_crete p_recruits1 p_recruits2 p_recruits3'),
      corps('Left Wing', 'Domitius', 'p_third1 p_first1 p_first2'),
      corps('The Horse', 'Labienus', 'p_horse1 p_horse2 p_horse3 p_horse4 p_horse5 p_archers p_slingers'),
      corps('In the Camp', 'Officers of Pompey', 'p_camp p_thracians'),
    ]),
  ],
  // African War 80 and 81; who led the two wings of Caesar's army is not told
  'thapsus-46bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_tenth m_seventh', [
      corps('The Rest of the Line', 'Officers of Caesar', 'm_new1 m_new2 m_new3 m_new4 m_eighth m_ninth m_slingers1 m_slingers2 m_archers m_horse1 m_horse2'),
      corps('Against the Elephants', 'Soldier of the Fifth', 'm_fifth1 m_fifth2'),
      corps('Before the Town', 'Asprenas', 'm_siege m_camp'),
    ]),
    army("Scipio's Army", 'Metellus Scipio', 'p_scipio p_legion1 p_legion2 p_legion3 p_legion4 p_legion5 p_legion6 p_legion7 p_legion8 p_elephants1 p_elephants2 p_elephants3 p_elephants4 p_moors1 p_moors2 p_javelins p_spades1 p_spades2', [
      corps('In Thapsus', 'Vergilius', 'p_vergilius1 p_vergilius2'),
      corps('The King', 'King Juba', 'p_juba p_jubas_horse p_jubas_foot'),
      corps('The Other Camp', 'Afranius', 'p_afranius'),
    ]),
  ],
  // Spanish War 30 and 31, and Dio 43.36 for King Bogud; where Varus and Labienus stood is a guess
  'munda-45bc': [
    army("Caesar's Army", 'Caesar', 'm_caesar m_second1 m_second2 m_second3', [
      corps('The Line', 'Officers of Caesar', 'm_third m_fifth m_sixth m_seventh m_twentyfirst m_thirtieth m_archers m_horse1 m_horse2 m_horse3 m_camp'),
      corps('Right Wing', 'Soldier of the Tenth', 'm_tenth1 m_tenth2'),
      corps('On Their Own', 'King Bogud', 'm_bogud m_moors1 m_moors2'),
    ]),
    army("Gnaeus Pompey's Army", 'Gnaeus Pompey', 'p_gnaeus p_new3 p_new4 p_native p_new5 p_new6 p_new8 p_slingers', [
      corps('Right Wing', 'Attius Varus', 'p_new1 p_new2 p_second p_new7 p_horse p_javelins2'),
      corps('Left Wing', 'Labienus', 'p_labienus p_facitas p_afranius p_new9 p_javelins1 p_camp p_camp2'),
    ]),
  ],
};
