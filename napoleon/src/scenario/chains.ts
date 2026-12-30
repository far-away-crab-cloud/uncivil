// Who commanded whom at each battle (src/war/command.ts has what a command is). austerlitz.ts says where it is from.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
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
