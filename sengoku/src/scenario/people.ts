// Everyone on the People screen: the commanders of the battles, with their years and a page to read more.
import { whoIsWho } from '@core/war/whoIsWho';
import { BATTLES } from './index';
import { STORIES } from './stories';

export type { Person, Tab } from '@core/war/whoIsWho';

const OKEHAZAMA = 'Battle_of_Okehazama';
/** Wikipedia page and years, by character id. The old spearman and the palanquin bearer are nobody in particular. */
const LIVES: Record<string, [page: string, years: string]> = {
  nobunaga: ['Oda_Nobunaga', '1534–1582'],
  'mori-yoshinari': ['Mori_Yoshinari', '1523–1570'],
  'ikeda-tsuneoki': ['Ikeda_Tsuneoki', '1536–1584'],
  'hayashi-hidesada': ['Hayashi_Hidesada', '1513–1580'],
  'sassa-narimasa': ['Sassa_Narimasa', '1536–1588'],
  'maeda-toshiie': ['Maeda_Toshiie', '1538–1599'],
  'hattori-koheita': ['Hattori_Kazutada', 'died 1595'],
  'mori-shinsuke': [OKEHAZAMA, 'died 1582'],
  yoshimoto: ['Imagawa_Yoshimoto', '1519–1560'],
  ieyasu: ['Tokugawa_Ieyasu', '1543–1616'],
  'okabe-motonobu': ['Okabe_Motonobu', 'died 1581'],
  'sakai-tadatsugu': ['Sakai_Tadatsugu', '1527–1596'],
  'ishikawa-kazumasa': ['Ishikawa_Kazumasa', '1534–1592'],
  'honda-tadakatsu': ['Honda_Tadakatsu', '1548–1610'],
  'okubo-tadayo': ['Ōkubo_Tadayo', '1532–1594'],
  'natsume-yoshinobu': ['Natsume_Yoshinobu', '1517–1573'],
  'sakuma-nobumori': ['Sakuma_Nobumori', '1528–1582'],
  'hirate-hirohide': ['Hirate_Hirohide', '1553–1573'],
  shingen: ['Takeda_Shingen', '1521–1573'],
  katsuyori: ['Takeda_Katsuyori', '1546–1582'],
  'yamagata-masakage': ['Yamagata_Masakage', '1524–1575'],
  'baba-nobuharu': ['Baba_Nobuharu', '1514 or 1515–1575'],
  'naito-masatoyo': ['Naitō_Masatoyo', '1522–1575'],
  'oyamada-nobushige': ['Oyamada_Nobushige', '1545–1582'],
  hideyoshi: ['Toyotomi_Hideyoshi', '1537–1598'],
  'okudaira-sadamasa': ['Okudaira_Nobumasa', '1555–1615'],
  'torii-suneemon': ['Torii_Suneemon', 'died 1575'],
  'kuroda-kanbei': ['Kuroda_Yoshitaka', '1546–1604'],
  'takayama-ukon': ['Takayama_Ukon', '1552–1615'],
  'nakagawa-kiyohide': ['Nakagawa_Kiyohide', '1542–1583'],
  'hori-hidemasa': ['Hori_Hidemasa', '1553–1590'],
  'akechi-mitsuhide': ['Akechi_Mitsuhide', 'about 1528–1582'],
  'saito-toshimitsu': ['Saitō_Toshimitsu', '1534–1582'],
  'mimaki-kaneaki': ['Battle_of_Yamazaki', 'died 1582'],
  'mori-nagayoshi': ['Mori_Nagayoshi', '1558–1584'],
  hidetsugu: ['Toyotomi_Hidetsugu', '1568–1595'],
  'ii-naomasa': ['Ii_Naomasa', '1561–1602'],
  'sakakibara-yasumasa': ['Sakakibara_Yasumasa', '1548–1606'],
  'niwa-ujishige': ['Battle_of_Komaki_and_Nagakute', '1569–1584'],
  'oda-nobukatsu': ['Oda_Nobukatsu', '1558–1630'],
  'fukushima-masanori': ['Fukushima_Masanori', '1561–1624'],
  'kuroda-nagamasa': ['Kuroda_Nagamasa', '1568–1623'],
  'hosokawa-tadaoki': ['Hosokawa_Tadaoki', '1563–1646'],
  'todo-takatora': ['Tōdō_Takatora', '1556–1630'],
  'ishida-mitsunari': ['Ishida_Mitsunari', '1559 or 1560–1600'],
  'shima-sakon': ['Shima_Sakon', '1540–1600'],
  'shimazu-yoshihiro': ['Shimazu_Yoshihiro', '1535–1619'],
  'konishi-yukinaga': ['Konishi_Yukinaga', '1558–1600'],
  'ukita-hideie': ['Ukita_Hideie', '1572–1655'],
  'otani-yoshitsugu': ['Ōtani_Yoshitsugu', '1558 or 1565–1600'],
  'kobayakawa-hideaki': ['Kobayakawa_Hideaki', '1582–1602'],
  'kikkawa-hiroie': ['Kikkawa_Hiroie', '1561–1625'],
  'mori-hidemoto': ['Mōri_Hidemoto', '1579–1650'],
  'ii-naomori': ['Ii_Naomori', '1506 or 1526–1560'],
  'matsui-munenobu': [OKEHAZAMA, 'died 1560'],
  'asahina-yasutomo': [OKEHAZAMA, 'active 1560–1569'],
};

/** A name as it is sorted and matched: the given name, which stands last here. The family's name comes first, as in Japan, and there are two Moris. */
const surname = (name: string): string => name.split(' ').at(-1)!;

export const { everyone, personNamed, personOf, namedIn } = whoIsWho({
  battles: () => BATTLES,
  lives: LIVES,
  stories: STORIES,
  surname,
  // the name of the family belongs to the link
  titles: 'Oda|Mori|Ikeda|Hayashi|Sassa|Maeda|Hattori|Imagawa|Matsudaira|Tokugawa|Sakai|Ishikawa|Honda|Okubo|Natsume|Sakuma|Hirate|Takeda|Yamagata|Baba|Naito|Oyamada|Hashiba|Okudaira|Torii|Kuroda|Takayama|Nakagawa|Hori|Akechi|Saito|Mimaki|Sakakibara|Niwa|Fukushima|Hosokawa|Todo|Ishida|Shimazu|Shima|Konishi|Ukita|Otani|Kobayakawa|Kikkawa|Okabe|Ii|Matsui|Asahina',
});
