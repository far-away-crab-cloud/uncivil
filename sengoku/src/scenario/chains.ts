// Who commanded whom at each battle (src/war/command.ts has what a command is). The notes at the top of each battle say where it is from. Who
// was with whom at Okehazama is this game's guess.
import { army, corps, type Command } from '@core/war/commandShape';

export const COMMANDS: Record<string, Command[]> = {
  'okehazama-1560': [
    army('Army of Oda Nobunaga', 'Oda Nobunaga', 'o_nobunaga o_guard o_umbrella', [
      corps('The First Up the Hill', 'Mori Yoshinari', 'o_mori o_maeda o_sassa o_yari1'),
      corps('The Second', 'Ikeda Tsuneoki', 'o_ikeda o_yari2'),
      corps('The Third', 'Hayashi Hidesada', 'o_hayashi o_teppo o_yumi'),
      corps('The Forts', 'Sakuma Nobumori', 'o_nakajima o_zenshoji'),
    ]),
    army('Army of Imagawa Yoshimoto', 'Imagawa Yoshimoto', 'i_yoshimoto i_standard', [
      corps('The Van', 'Ii Naomori', 'i_ii i_iiyari i_vanyumi i_vanteppo i_kuno'),
      corps('On the Road', 'Matsui Munenobu', 'i_matsui i_matsuiyari i_yui'),
      corps('The Camp', 'Imagawa Yoshimoto', 'i_sunpu1 i_sunpu2 i_campyari1 i_campyumi i_kiba'),
      corps('Narumi Castle', 'Okabe Motonobu', 'i_okabe i_okabeyumi'),
      corps('Back from Washizu', 'Asahina Yasutomo', 'i_asahina i_asahinayari'),
    ]),
  ],
};
