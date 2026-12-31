// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import type { Place } from '../../../uncivil/src/scenario/places';
import { BATTLES } from './index';

const O = 'okehazama-1560';
const M = 'mikatagahara-1573';
const N = 'nagashino-1575';
const Y = 'yamazaki-1582';
const K = 'nagakute-1584';
const S = 'sekigahara-1600';
const PLACES: { id: string; name: string; labels?: string[]; where: string; about: string; page: string; own: boolean; on: string }[] = [
  { id: 'okehazama', name: 'Okehazama', labels: ["Yoshimoto's Camp"], where: 'South-east of Nagoya, where the city meets the town of Toyoake', on: O,
    about: "Low hills with wet hollows between them, and houses on nearly all of it now. The old chronicle says that Yoshimoto camped on the hill, and later books say in the hollow. So there are two parks, half a mile apart, in two towns, each with a monument, and each quite sure. Both hold a festival for the battle every year.", page: 'Battle_of_Okehazama', own: true },
  { id: 'nakajima', name: 'Nakajima Fort', where: 'Between two rivers, below Narumi Castle', on: O,
    about: "One of the small forts that Nobunaga had built around Narumi Castle to starve it out. It lay low, between two streams, and could be seen from every hill. When he said that he was going there, his officers took hold of his horse's bridle. It was the last place where anybody could have stopped him. A stone marks the spot, among houses.", page: 'Battle_of_Okehazama', own: false },
  { id: 'zenshoji', name: 'Zenshoji Fort', where: 'On a hill east of Narumi Castle', on: O,
    about: 'Another of the forts around Narumi, and the largest. Nobunaga came here at about ten in the morning, with 2,000 to 3,000 men who had caught up with him by then. From the hill he could see the smoke of the two forts that had already fallen. The hill is a park now, with a good view of an expressway.', page: 'Battle_of_Okehazama', own: false },
  { id: 'narumi', name: 'Narumi Castle', where: 'On a rise above the East Sea road, now a part of Nagoya', on: O,
    about: "It had belonged to the Oda, until its lord went over to the Imagawa and took it with him. Okabe Motonobu held it in 1560. When the battle was lost he went on holding it, and said that he would leave when he was given back the head of Yoshimoto. He got it. There is a small park with a shrine on the hill now, and nothing else is left.", page: 'Battle_of_Okehazama', own: false },
  { id: 'mikatagahara', name: 'Mikatagahara', labels: ['Hamamatsu Castle'], where: 'The plateau north of Hamamatsu, in Shizuoka', on: M,
    about: "A plain high above the rivers, eight miles long and very flat, which had nothing on it but grass, because there was no water. After 1868 some of the last shogun's soldiers were sent there to grow tea. Now it has an air base, a good deal of town, and famous potatoes. Four different places on it claim the battle. Hamamatsu Castle, at the southern end, was built anew in 1958, and Ieyasu stands beside it in bronze.", page: 'Battle_of_Mikatagahara', own: true },
  { id: 'hoda', name: 'Hoda Slope', where: 'At the northern edge of the plateau, by the road to Lake Hamana', on: M,
    about: 'The old road goes down from the plateau here in a deep cut between the trees, just wide enough for a cart, and has hardly changed. This is where Ieyasu meant to catch the Takeda, one behind the other and with their backs to him. They waited for him at the top. The stone that marks the battle stands close by, next to a parking lot.', page: 'Battle_of_Mikatagahara', own: false },
  { id: 'saigagake', name: 'Saigagake', where: 'A ravine, half a mile north of Hamamatsu Castle', on: M,
    about: "A crack in the plateau, some thirty feet deep. The Takeda camped beside it on the night after the battle, and were shot at out of the dark. A later story says that the Tokugawa stretched a white cloth across it to look like a bridge, and that many Takeda rode onto it. No old account knows of any cloth. The people of the town have danced there for the dead of both armies ever since, every summer.", page: 'Battle_of_Mikatagahara', own: false },
  { id: 'azukimochi', name: 'Azukimochi', where: 'A part of Hamamatsu, on the road over the plateau', on: M,
    about: "The name means red bean rice cake. Ieyasu is said to have stopped here in the middle of his flight to eat some at a tea stall. When he saw the Takeda coming he rode off without paying, and the old woman of the stall ran after him, caught him, and got her money. The place where she did is called Zenitori, Taking the Money. Nobody believes the story, and there is a bus stop for each.", page: 'Battle_of_Mikatagahara', own: false },
  { id: 'nagashino', name: 'Nagashino Castle', where: 'In the fork of two rivers at Shinshiro, in Aichi', on: N,
    about: 'A small castle on a high point between two rivers, with a cliff on two sides, and on the third a ditch and a great deal of determination. Five hundred men held it for weeks. A year later it was given up for a better one. The ditch and the banks are still there, and a museum, and the railroad runs straight through the middle. Every May people in armor fire old matchlocks there, with much more noise than aim.', page: 'Nagashino_Castle', own: true },
  { id: 'shitaragahara', name: 'Shitaragahara', labels: ['Rengogawa'], where: 'Two and a half miles west of Nagashino Castle', on: N,
    about: "The plain where the great battle was, and hardly a plain at all: a narrow strip of rice fields between low hills, with a brook in the middle that one can jump over. Nobunaga liked it because nobody could see how many men he had. A piece of his fence has been put up again beside the brook, a hundred yards of it, from the oldest pictures. The big mound close by, where the villagers are said to have buried the dead of both armies, has had a feast of fire every August since.", page: 'Battle_of_Nagashino', own: true },
  { id: 'tobigasu', name: 'Tobigasu', where: 'Across the river from Nagashino Castle', on: N,
    about: "The name means Kite's Nest. The Takeda had five forts here, to look down into the castle, and nobody was looking the other way. Sakai Tadatsugu came over the mountains behind them with 4,000 men, by a path on which one had to pull the next up by a rope, in the dark. By eight in the morning all five were burning.", page: 'Battle_of_Nagashino', own: false },
  { id: 'yamazaki', name: 'Yamazaki', labels: ['Enmyoji River'], where: 'Between Kyoto and Osaka, on the old road', on: Y,
    about: "The narrowest place between Kyoto and the west, where mountain and river leave room for a road, and today also for two railroads, a highway and the fastest trains in Japan. Three rivers meet here, and in the morning there is mist. Whoever wanted Kyoto had to come through. In 1923 the country's first whisky distillery was built here, because of the water.", page: 'Battle_of_Yamazaki', own: true },
  { id: 'tennozan', name: 'Mount Tennozan', where: 'Above Yamazaki, 890 feet high', on: Y,
    about: 'In Japan a Tennozan is the moment at which everything is decided, in an election, an exam or a baseball season, because Hideyoshi and Mitsuhide are said to have raced for the top. No good source of the time mentions a race. It takes about an hour to walk up, through bamboo, and signs along the way tell the story anyway.', page: 'Battle_of_Yamazaki', own: false },
  { id: 'shoryuji', name: 'Shoryuji Castle', labels: ['Gobozuka'], where: 'At Nagaokakyo, southwest of Kyoto', on: Y,
    about: "A small castle in flat country, which could not hold a beaten army, and mostly did not have to: by midnight nearly all of it had gone home. Mitsuhide left through the back gate. His daughter Tama had been married here four years before. Where his camp was on that day, on the mound of Gobozuka, is still being argued about by two different mounds. The castle has a moat, a garden and a wedding procession every November.", page: 'Shōryūji_Castle', own: true },
  { id: 'nagakute', name: 'Nagakute', labels: ['Nagakute', 'Fujigane Hill'], where: 'East of Nagoya', on: K,
    about: "Low hills with ponds between them, where Ieyasu met the head of Hideyoshi's column. One of the ponds is called the Pond of Blood, because the Tokugawa are said to have washed their swords in it. It has been filled in, and is a park. Stones mark where Ikeda, his son and Mori fell, a few minutes' walk from each other. The town also has the only magnetic train in daily use in Japan, and a museum of cars.", page: 'Nagakute', own: true },
  { id: 'hakusan', name: 'Hakusan Wood', labels: ['Hakusan Wood', 'Hikigane'], where: 'At Owariasahi and Nagoya, on the river Yada', on: K,
    about: "A wood around a shrine, where Hidetsugu's 9,000 men stopped for breakfast on their second night on the road. The Tokugawa came from two sides before the rice was done. The wood is nearly all houses now. The shrine is still there, on its mound, and so is the river that they ran for.", page: 'Battle_of_Komaki_and_Nagakute', own: false },
  { id: 'iwasaki', name: 'Iwasaki Castle', where: 'At Nisshin, southeast of Nagoya', on: K,
    about: 'A small fort on a hill, on the road to Mikawa. The column could have marched around it. Its garrison fired at Ikeda as he rode by, and by one account hit his horse, and that was too much for him. It took him three hours. Since 1987 a tall white castle stands there, which is made of concrete, looks splendid, and never existed.', page: 'Battle_of_Komaki_and_Nagakute', own: false },
  { id: 'sekigahara', name: 'Sekigahara', labels: ['Sekigahara', 'Mount Tenma'], where: 'Between Nagoya and Kyoto, in Gifu', on: S,
    about: "The valley through which everybody has to go between the east of Japan and the west. The first gate there was built in the seventh century, and people still put the border between eastern and western cooking about here. The bullet train crosses it in two minutes, and in winter is late because of the snow. The hills have flags on them that say who stood where, and one can walk from lord to lord in a day.", page: 'Battle_of_Sekigahara', own: true },
  { id: 'sasao', name: 'Mount Sasao', where: 'At the northern edge of the valley', on: S,
    about: "A low hill from which one sees all of it, and where Ishida Mitsunari had his camp, with a double fence in front. It takes five minutes to climb. At the top there is a map with buttons that tells the battle over a loudspeaker. School classes press all of them at once.", page: 'Battle_of_Sekigahara', own: false },
  { id: 'matsuo', name: 'Mount Matsuo', where: 'South of the valley, 960 feet high', on: S,
    about: "There was an old fort on top, which had been mended for somebody else, and Kobayakawa Hideaki moved into it with 15,000 men on the day before the battle without asking anybody. It is the best seat in the valley. The path up takes forty minutes, which gives one time to think.", page: 'Battle_of_Sekigahara', own: false },
  { id: 'nangu', name: 'Mount Nangu', where: 'East of the valley, beside the road to Nagoya', on: S,
    about: "A long, steep mountain, 1,375 feet high, with an old shrine at its foot. Nearly 30,000 men of the West stood on it and behind it, and none of them fought. From most of it one cannot see Sekigahara, only hear it.", page: 'Battle_of_Sekigahara', own: false },
  { id: 'momokubari', name: 'Momokubari', where: 'At the eastern end of the valley', on: S,
    about: "The name means the Giving Out of Peaches. A prince who was fighting for the throne in 672 is said to have given one to each of his soldiers here, and then he won. Ieyasu knew the story, and put up his camp on the same hill. Two flat stones are shown on which he had his table and his seat.", page: 'Battle_of_Sekigahara', own: false },
];

const byId = new Map(BATTLES.map((b) => [b.id, b]));
let all: Place[] | null = null;

export function everyPlace(): Place[] {
  return (all ??= PLACES.map((e): Place => ({
    id: e.id, name: e.name, where: e.where, about: e.about, own: e.own, wikipedia: `https://en.wikipedia.org/wiki/${e.page}`,
    battles: [{ id: e.on, title: byId.get(e.on)?.title ?? e.on, date: byId.get(e.on)?.date ?? '', labels: e.labels ?? [e.name] }],
  })).sort((a, b) => a.name.localeCompare(b.name)));
}

/** What is written under a picture of a place. */
export const captionOf = (p: Place): string => p.name;

/** The place whose picture stands for a battle on the lists. */
const FACE: Record<string, string> = { [O]: 'okehazama', [M]: 'mikatagahara', [N]: 'nagashino', [Y]: 'yamazaki', [K]: 'nagakute', [S]: 'sekigahara' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);
