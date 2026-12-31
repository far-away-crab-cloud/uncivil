// Who commanded whom at each battle (src/war/command.ts has what a command is). The notes at the top of each battle say where it is from. Who
// was with whom at Okehazama is this game's guess, and so are the wings at Mikatagahara.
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
  'mikatagahara-1573': [
    army('Army of Tokugawa Ieyasu', 'Tokugawa Ieyasu', 't_ieyasu t_fan', [
      corps('Center', 'Okubo Tadayo', 't_okubo t_yumi'),
      corps('Left Wing', 'Ishikawa Kazumasa', 't_ishikawa t_ishikawayari t_sakakibara t_matsudaira t_ogasawara'),
      corps('Right Wing', 'Sakai Tadatsugu', 't_sakai t_sakaiyari t_honda'),
      corps('Help from the Oda', 'Sakuma Nobumori', 'o_sakuma o_takigawa o_hirate'),
      corps('Hamamatsu Castle', 'Natsume Yoshinobu', 't_natsume t_towers'),
    ]),
    army('Army of Takeda Shingen', 'Takeda Shingen', 'k_shingen k_standard k_teppo k_kaiyari', [
      corps('The Van', 'Oyamada Nobushige', 'k_oyamada k_oyamadayari k_stones'),
      corps('Second Line, Left', 'Naito Masatoyo', 'k_naito k_naitokiba'),
      corps('Second Line, the Red Armor', 'Yamagata Masakage', 'k_yamagata k_yamagatafoot'),
      corps('Third Line', 'Takeda Katsuyori', 'k_katsuyori k_katsuyoriyari k_obata'),
      corps('Fourth Line', 'Baba Nobuharu', 'k_baba k_babayari'),
      corps('Back up the Slope', 'Anayama Nobutada', 'k_anayama k_anayamayari'),
    ]),
  ],
  'nagashino-1575': [
    army('Army of Oda Nobunaga', 'Oda Nobunaga', 'o_nobunaga o_umbrella o_nobutada', [
      corps('The Fence, North', 'Hashiba Hideyoshi', 'o_hashiba o_sakuma'),
      corps('The Fence, Middle', 'Niwa Nagahide', 'o_takigawa o_niwa o_shibata'),
      corps('The Gunners', 'Sassa Narimasa', 'o_sassa o_maeda o_nonomura'),
    ]),
    army('Army of Tokugawa Ieyasu', 'Tokugawa Ieyasu', 't_ieyasu t_fan', [
      corps('The Fence, South', 'Ishikawa Kazumasa', 't_ishikawa t_okubo t_honda'),
      corps('Over the Mountains', 'Sakai Tadatsugu', 't_sakai t_sakaiyari t_matsudaira o_kanamori'),
      corps('Nagashino Castle', 'Okudaira Sadamasa', 't_okudaira t_castleguns'),
    ]),
    army('Army of Takeda Katsuyori', 'Takeda Katsuyori', 'k_katsuyori k_standard', [
      corps('Right Wing', 'Baba Nobuharu', 'k_baba k_babayari k_sanada k_tsuchiya k_anayama'),
      corps('Center', 'Naito Masatoyo', 'k_naito k_hara k_teppo k_nobukado k_obata'),
      corps('Left Wing', 'Yamagata Masakage', 'k_yamagata k_yamagatafoot k_yumi'),
      corps('At the Castle', 'Kosaka Masazumi', 'k_kosaka k_muroga'),
      corps('The Forts of Tobigasu', 'Kawakubo Nobuzane', 'k_kawakubo k_saegusa k_fort'),
    ]),
  ],
  'yamazaki-1582': [
    army('Army of Hashiba Hideyoshi', 'Hashiba Hideyoshi', 'h_hideyoshi h_gourd', [
      corps('The Van', 'Takayama Ukon', 'h_takayama h_takayamayari h_nakagawa h_nakagawateppo'),
      corps('Left Wing, at the Mountain', 'Kuroda Kanbei', 'h_kuroda h_hidenaga h_mikoda'),
      corps('Right Wing, along the River', 'Ikeda Tsuneoki', 'h_ikeda h_motosuke h_kato'),
      corps('Second Line', 'Hachisuka Masakatsu', 'h_hachisuka h_nakamura'),
      corps('Up the Road', 'Hori Hidemasa', 'h_hori h_niwa h_nobutaka'),
    ]),
    army('Army of Akechi Mitsuhide', 'Akechi Mitsuhide', 'a_mitsuhide a_banner a_guard a_teppo a_rider', [
      corps('Center', 'Saito Toshimitsu', 'a_saito a_saitoyari a_ajiki'),
      corps('Men of the Last Shogun', 'Ise Sadaoki', 'a_ise a_mimaki a_yumi'),
      corps('Right Wing, at the Mountain', 'Matsuda Masachika', 'a_matsuda a_namikawa a_matsudateppo'),
      corps('Left Wing, by the River', 'Tsuda Nobuharu', 'a_tsuda a_tsudayumi'),
      corps('Shoryuji Castle', 'Miyake Tsunatomo', 'a_shoryuji'),
    ]),
  ],
  'nagakute-1584': [
    army('Army of Tokugawa Ieyasu', 'Tokugawa Ieyasu', 't_ieyasu t_fan t_guard t_ando t_mikawa', [
      corps('Those Who Went Ahead', 'Sakakibara Yasumasa', 't_sakakibara t_mizuno t_osuga t_niwa'),
      corps('Left Wing, the Red Men', 'Ii Naomasa', 't_ii t_iifoot t_iiteppo'),
      corps('The Oda', 'Oda Nobukatsu', 'o_nobukatsu o_nobukatsuyari'),
      corps('Iwasaki Castle', 'Niwa Ujishige', 't_iwasaki'),
    ]),
    army('Column of Ikeda Tsuneoki', 'Ikeda Tsuneoki', 'h_ikeda h_ikedateppo h_motosuke h_terumasa h_iga', [
      corps('Second in the Column', 'Mori Nagayoshi', 'h_mori h_morikiba h_moriyari'),
      corps('Third in the Column', 'Hori Hidemasa', 'h_hori h_horiteppo h_horiyari'),
      corps('Last in the Column', 'Hashiba Hidetsugu', 'h_hidetsugu h_kinoshita h_hasegawa h_tanaka'),
    ]),
  ],
  'sekigahara-1600': [
    army('Army of the East', 'Tokugawa Ieyasu', 't_ieyasu t_fan t_guard t_yari t_teppo', [
      corps('Right, toward Mount Sasao', 'Kuroda Nagamasa', 'f_kuroda f_kurodateppo f_hosokawa f_kato'),
      corps('The Tokugawa in Front', 'Ii Naomasa', 't_ii t_tadayoshi t_honda'),
      corps('Left, on the Kyoto Road', 'Fukushima Masanori', 'f_masanori f_fukushimayari f_todo f_kyogoku'),
      corps('Rear, before Mount Nangu', 'Ikeda Terumasa', 't_ikeda'),
    ]),
    army('Army of the West', 'Ishida Mitsunari', 'i_ishida i_banner i_sakon i_gamo i_teppo', [
      corps('The Shimazu', 'Shimazu Yoshihiro', 's_yoshihiro s_teppo'),
      corps('The Middle', 'Ukita Hideie', 'u_hideie u_akashi u_teppo u_yari y_konishi y_konishiteppo'),
      corps('On the Kyoto Road', 'Otani Yoshitsugu', 'o_otani o_toda'),
      corps('Beside Otani', 'Wakisaka Yasuharu', 'w_wakisaka w_ogawa'),
      corps('On Mount Matsuo', 'Kobayakawa Hideaki', 'k_hideaki k_kiba k_teppo k_yari'),
      corps('On Mount Nangu', 'Mori Hidemoto', 'm_hidemoto m_kikkawa m_ankokuji'),
    ]),
  ],
};
