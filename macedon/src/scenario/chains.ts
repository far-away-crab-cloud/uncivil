// Who commanded whom at each battle (src/war/command.ts has what a command is). At Gaugamela: Arrian 3.11 to 3.12.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
  // the ride of four days before the battle: Arrian 3.7 to 3.8
  'scouts-331bc': [army('Army of Macedon', 'Alexander', 'm_royal m_paeonians m_coenus m_agrianians'), army("The Great King's Army", 'Mazaeus', 'p_scouts p_picket')],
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
};
