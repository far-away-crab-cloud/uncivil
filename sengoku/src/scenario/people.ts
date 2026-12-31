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
  motoyasu: ['Tokugawa_Ieyasu', '1543–1616'],
  'okabe-motonobu': ['Okabe_Motonobu', 'died 1581'],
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
  titles: 'Oda|Mori|Ikeda|Hayashi|Sassa|Maeda|Hattori|Imagawa|Matsudaira|Okabe|Ii|Matsui|Asahina',
});
