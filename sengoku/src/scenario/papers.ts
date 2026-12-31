// What is told of a battle afterward: what the runner of whichever side has won shouts at the gate, and what really happened. The runners are made up. The
// history is not: the notes at the top of each battle have its sources and where they disagree.
import type { BattlePapers, OpeningPaper, PaperPicture } from '../../../uncivil/src/scenario/papers';
import type { Side } from '../sides';

const ODA: PaperPicture = { file: 'oda-victory', caption: 'Lord Nobunaga after the battle. He was asked to smile, and this is it.' };
const IMAGAWA: PaperPicture = { file: 'imagawa-victory', caption: 'Lord Yoshimoto at his ease. The palanquin bearers are just outside the picture, lying down.' };
const TOKUGAWA: PaperPicture = { file: 'tokugawa-victory', caption: 'Lord Ieyasu has won, and is thinking about what could have gone wrong. The one with the antlers is Honda Tadakatsu.' };
const TAKEDA: PaperPicture = { file: 'takeda-victory', caption: 'Lord Shingen sits down. The hair on his helmet is a yak\'s, and came all the way from Tibet.' };
const FENCE: PaperPicture = { file: 'oda-victory', caption: 'Lord Nobunaga has won again. The fence is just out of the picture, on the left.' };
const HASHIBA: PaperPicture = { file: 'hashiba-victory', caption: 'Lord Hideyoshi has won. The men who are sitting down have marched 125 miles, and ask not to be woken.' };
const AKECHI: PaperPicture = { file: 'akechi-victory', caption: 'Lord Mitsuhide has won. He asked the artist twice whether it was really true.' };
const MORNING: PaperPicture = { file: 'tokugawa-victory', caption: 'Lord Ieyasu has won, and would like to be somewhere else by noon.' };
const IKEDA: PaperPicture = { file: 'ikeda-victory', caption: 'Lord Ikeda has won. It was his idea, and he has asked us to put that in the caption.' };
const EAST: PaperPicture = { file: 'tokugawa-victory', caption: 'Lord Ieyasu has won, and has tied the strings of his helmet. He says that one does it afterward.' };
const WEST: PaperPicture = { file: 'ishida-victory', caption: 'Lord Ishida has won, and is checking whether everything was as he had written it down. Beside him, on the litter, Lord Otani.' };

export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  unifier: {
    dateline: 'In Kiyosu, June 11, 1560',
    headline: 'Lord Nobunaga Has a Plan, or Has Gone to Bed',
    deck: 'The council sat until midnight. He talked about the weather.',
    text: "Lord Imagawa Yoshimoto is at Kutsukake, half a day's march from here, with 25,000 men, or 45,000 if you ask his own runners. The forts of Marune and Washizu have sent word that they expect to be attacked at daybreak, and would be glad of company. The council met tonight in the castle. Lord Nobunaga listened to everybody, remarked that it was very close for June, and told them all to go home. The advisers agree that when a man's luck runs out, his wits go with it. They have asked not to be named. His groom has been told to leave the saddle on.",
    box: 'Anybody who is fond of a melon garden should keep the young lords out of it.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Okehazama',
  },
  warlord: {
    dateline: 'In Kutsukake, June 11, 1560',
    headline: 'On to Owari, When Everybody Has Eaten',
    deck: 'Lord Yoshimoto is over the border. The Fool of Owari has not been seen.',
    text: 'Lord Imagawa Yoshimoto has arrived at Kutsukake Castle by palanquin, in excellent spirits. He has 25,000 men with him, and has asked the runners to say 40,000. Tomorrow young Motoyasu will take the rice to Otaka, and the fort of Marune on the way back. Lord Asahina has Washizu. By noon there should be nothing left between here and Kiyosu but melons. The villages along the road have been sending sake and rice cakes, and are asked to go on. Lord Yoshimoto means to look at the country from a hill or two. Rain is not expected.',
    box: 'Wanted: a fourth man for the palanquin, front left. The last one has a back.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Okehazama',
  },
};

/** Where the page that opens the war belongs: its first battle, when, the word in its banner, and its picture. */
export const OPENING = { battle: 'okehazama-1560', date: 'June, 1560', banner: 'RUNNER', picture: ODA };

export const PAPERS: Record<string, BattlePapers> = {
  'okehazama-1560': {
    place: 'Okehazama, in the province of Owari',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Okehazama',
    realWinner: 'unifier',
    won: {
      unifier: {
        headline: 'The Fool of Owari Has Won',
        deck: 'He would like to know who has been calling him that.',
        text: "Lord Oda Nobunaga has beaten Lord Imagawa Yoshimoto on the hill of Okehazama. He had 2,000 men, a cloudburst, and no plan that he would tell anybody about. When the rain stopped he pointed at the hill, and everybody ran up it. The Imagawa army has gone home in several directions. It left behind a very fine palanquin, a very fine sword, and most of a lunch. The council wishes it to be known that it was in favor of this from the beginning. The wall of a shrine at Atsuta is to be paid for, as promised.",
      },
      warlord: {
        headline: 'A Little Trouble at Lunch',
        deck: 'Lord Yoshimoto was disturbed for an hour or two. He has gone back to his songs.',
        text: 'Lord Oda Nobunaga of Owari attacked the army at Okehazama today with 2,000 men, in a cloudburst, without sending word first. Lord Yoshimoto was at lunch, and finished it standing up. The enemy came very near to the palanquin. Lord Yoshimoto says that it was brave, and wet, and rather rude. The road to Kiyosu is open, and Owari will be the fourth province. The three singers have been found, up a pine, and will be paid for the whole afternoon.',
      },
    },
    onTime: {
      warlord: {
        headline: 'Still on the Hill at Supper',
        deck: 'The Oda ran out of afternoon, and Lord Yoshimoto did not.',
        text: 'It is evening at Okehazama, and Lord Yoshimoto is where he was at noon. The Oda came up out of the rice paddies all afternoon, very fast and very dirty, and went down into them again. The men who took the forts this morning are back, and have been told what they missed. Lord Yoshimoto has asked for a fresh coat and for the names of those who said that nobody attacks in the rain. He was told that he had said it.',
      },
    },
    history: {
      headline: 'Nobunaga Wins at Okehazama',
      deck: 'Two thousand men, one hill, and a cloudburst.',
      text: "Imagawa Yoshimoto had come into Owari with some 25,000 men, most of them spread over the country. Two forts of Oda Nobunaga's fell on the morning of June 12. Nobunaga gathered what men he had and went forward from fort to fort in plain sight, against all advice. At about one there was a violent storm of rain and hail. When it passed he attacked straight up the hill. The Imagawa van was thrown back into its own camp, and everything came apart. Yoshimoto withdrew with 300 men around him. After several attacks there were 50. Hattori Koheita wounded him, and Mori Shinsuke killed him. For three hundred years people told of a secret march through the hills. The oldest chronicle does not know of one.",
      losses: 'The Imagawa lost some 2,500 to 3,000 men. How many the Oda lost is not known. Young Matsudaira Motoyasu went home, was his own master for the first time, and became Tokugawa Ieyasu.',
    },
    pictures: { unifier: ODA, warlord: IMAGAWA },
  },
  'mikatagahara-1573': {
    place: 'Mikatagahara, in the province of Totomi',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Mikatagahara',
    realWinner: 'warlord',
    won: {
      unifier: {
        headline: 'Lord Ieyasu Went Out, and Has Come Back',
        deck: 'His advisers had expected only one of the two.',
        text: 'Lord Tokugawa Ieyasu has beaten Takeda Shingen on the plateau of Mikatagahara, with 11,000 men against 27,000, in the snow and mostly in the dark. Lord Shingen had marched past Hamamatsu without a word, and Lord Ieyasu had gone after him, as he says, to see him off the property. The officers who had begged him to stay at home have begged his pardon. He has told them that they were quite right, and that he will never do it again. The Oda under Lord Sakuma took part in the victory from a distance. The old woman at the tea stall reports a brisk trade in red bean cakes, and all of them paid for.',
      },
      warlord: {
        headline: 'Lord Shingen Marches Past',
        deck: 'The young man at Hamamatsu came out to complain.',
        text: 'Lord Takeda Shingen was passing Hamamatsu today on his way to the west, when Lord Tokugawa Ieyasu came running out of his castle after him with 11,000 men. Lord Shingen turned around. It took about two hours. The Oda left first, and explained that they are very good at it. The right wing went next, and then everybody. Lord Ieyasu was last seen riding home, very low over his horse. His castle was found with all its gates open and lamps in front of them. General Baba looked at it for some time and said that he did not like it. The army has camped by the ravine, and hopes for a quiet night.',
      },
    },
    onTime: {
      warlord: {
        headline: 'The Road West Is Open',
        deck: 'It was snowing, it was dark, and it was no trouble at all.',
        text: 'The army of Lord Takeda Shingen has gone down the slope at Hoda by torchlight, as it had meant to all along. Lord Tokugawa Ieyasu had come out of his castle to prevent it, and tried all evening. He is said to be in a very bad temper, which nobody has seen before. Lord Shingen spoke well of him, and wished that his own officers would come out in such weather without being asked twice. Lord Oda Nobunaga is next. He has been sent word, so that he can put on something suitable.',
      },
    },
    history: {
      headline: 'Shingen Wins at Mikatagahara',
      deck: 'The one time that Tokugawa Ieyasu did not wait.',
      text: "Takeda Shingen had left his mountains in October 1572 with some 27,000 men, to join the enemies of Oda Nobunaga. On January 25 he marched up to Ieyasu's castle of Hamamatsu, and then past it. Ieyasu followed him, against advice, with 8,000 men of his own and some of Nobunaga's. The Takeda had turned around and were waiting. The battle began at about four in the afternoon, and by dark Ieyasu's army was gone. Natsume Yoshinobu died in his place so that he could get away. The gates of the castle were left open with fires beside them, and the Takeda did not go in. That night a hundred men with 16 guns fell on their camp.",
      losses: "Ieyasu lost one or two thousand men, and the Takeda a few hundred. Shingen died in May 1573, and his army went home. It was the worst defeat of Ieyasu's life.",
    },
    pictures: { unifier: TOKUGAWA, warlord: TAKEDA },
  },
  'nagashino-1575': {
    place: 'Nagashino, in the province of Mikawa',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Nagashino',
    realWinner: 'unifier',
    won: {
      unifier: {
        headline: 'Fence Defeats Cavalry',
        deck: 'Lord Nobunaga had asked everybody to bring a post and some rope.',
        text: 'The army of Lord Takeda Katsuyori, the best in Japan until this morning, has been beaten at Shitaragahara by Lord Oda Nobunaga, Lord Tokugawa Ieyasu, a thousand matchlocks, and a fence. The horsemen of Kai came on in good order, one lord after another, and were received by gunners who had been told to wait until they were quite sure. Lord Sakai had gone for a walk in the mountains during the night, and burned five forts on the way home. The garrison of Nagashino has asked for rice. The price of posts in Mikawa has doubled, and that of horses has fallen.',
      },
      warlord: {
        headline: 'Lord Katsuyori Goes Through',
        deck: 'His advisers had recommended going home.',
        text: 'Lord Takeda Katsuyori has beaten the Oda and the Tokugawa together, 15,000 men against 38,000. Lord Nobunaga had put up a fence at Shitaragahara, and stood behind it with a thousand matchlocks, waiting for the Takeda to be impressed. They got down from their horses, climbed over it, and asked for him. It takes a man some time to load a matchlock, and he likes to be left alone while he does it. Lord Baba, who is sixty, said that the late Lord Shingen could not have done it better. He was asked to say so again, louder.',
      },
    },
    onTime: {
      unifier: {
        headline: 'Nagashino Is Saved',
        deck: 'The Takeda had until three o\'clock, and then it was three o\'clock.',
        text: 'The castle of Nagashino has been relieved, after weeks in which five hundred men held it against 15,000. Lord Takeda Katsuyori attacked the army of relief all day, and at three in the afternoon it was still there. So was its fence, of which Lord Oda Nobunaga is now very proud. Young Okudaira Sadamasa came out to thank everybody, and asked whether somebody had thought of bringing lunch. The foot soldier Torii Suneemon, who told them that help would come and died for it, was right about the day.',
      },
    },
    history: {
      headline: 'The Takeda Are Broken at Nagashino',
      deck: 'A thousand guns behind a fence.',
      text: "In June 1575 Takeda Katsuyori besieged Nagashino Castle with 15,000 men. Oda Nobunaga and Tokugawa Ieyasu came to relieve it with 38,000, stopped at the brook Rengogawa, two and a half miles to the west, and put up fences against horses. In the night Sakai Tadatsugu took 4,000 men over the mountains, and at dawn he burned the five forts of Tobigasu behind the Takeda. Katsuyori's generals had advised him to go home. He attacked instead, from early in the morning until about two in the afternoon, and his men were shot down by about a thousand picked gunners.",
      losses: 'The Takeda are said to have lost as many as 10,000 men, Yamagata, Baba, Naito and most of the other old generals among them. What it cost Nobunaga and Ieyasu nobody counted. Katsuyori held on until 1582.',
    },
    pictures: { unifier: FENCE, warlord: TAKEDA },
  },
  'yamazaki-1582': {
    place: 'Yamazaki, on the road to Kyoto',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Yamazaki',
    realWinner: 'unifier',
    won: {
      unifier: {
        headline: 'He Cannot Have Been There, and Was',
        deck: 'Lord Hideyoshi was 125 miles away, and has won at Yamazaki.',
        text: 'Lord Hashiba Hideyoshi, who last month was putting a castle under water in the far west, has beaten Lord Akechi Mitsuhide on the road to Kyoto. Lord Mitsuhide had expected him in about two months. Lord Hideyoshi says that the walk did everybody good. Lord Takayama and Lord Nakagawa each led the van, and each asks us to say so. Lord Mitsuhide\'s reign over Japan has ended after eleven days. Those lords who had written to him that they were not well have recovered, and are writing to Lord Hideyoshi.',
      },
      warlord: {
        headline: 'Lord Mitsuhide Is Still in Charge',
        deck: 'It has been eleven days, and people are getting used to it.',
        text: 'Lord Akechi Mitsuhide has beaten Lord Hashiba Hideyoshi at Yamazaki, with 16,000 men against 36,000. Lord Hideyoshi had come 125 miles in the rain to avenge the late Lord Nobunaga, and had to pass one by one through a village that is one cart wide. Lord Mitsuhide waited on the other side of a brook. He is a careful man, and had nearly given up hope. This evening forty-one lords have called on him, all of whom had been about to come earlier. He has asked each of them how he is feeling.',
      },
    },
    onTime: {
      warlord: {
        headline: 'Road to Kyoto Closed',
        deck: 'Lord Hideyoshi has marched 125 miles, and is a mile and a half short.',
        text: 'Night has fallen at Yamazaki, and Lord Akechi Mitsuhide is still sitting on his mound. Lord Hashiba Hideyoshi, who had hurried here from the far west with 36,000 men, spent the evening trying to get them through one village. Lord Takayama had shut the gate of it behind him, so as to be first. Lord Mitsuhide holds the capital, the bridge and the letters of a great many lords who had wanted to see how it would go. They have seen it. The messengers have asked for fresh horses.',
      },
    },
    history: {
      headline: 'Hideyoshi Wins at Yamazaki',
      deck: 'Eleven days after the death of Nobunaga.',
      text: "On June 21, 1582 Akechi Mitsuhide had killed Oda Nobunaga in Kyoto. Hashiba Hideyoshi was besieging a castle 125 miles to the west. He made peace, marched back, and on July 2 stood at Yamazaki, between Mount Tennozan and the river Yodo, with some 36,000 men against 16,000. At about four in the afternoon, in the rain, Ise Sadaoki and Saito Toshimitsu attacked his van as it came out of the village, and Hori Hidemasa came to its help. Then Ikeda Tsuneoki crossed the brook beside the river, and the Akechi left gave way. Within two hours the army was in flight.",
      losses: 'Each side is said to have lost about 3,000 men. Mitsuhide was killed that night by farmers with bamboo spears, on his way home.',
    },
    pictures: { unifier: HASHIBA, warlord: AKECHI },
  },
  'nagakute-1584': {
    place: 'Nagakute, east of Nagoya',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Komaki_and_Nagakute',
    realWinner: 'unifier',
    won: {
      unifier: {
        headline: 'Surprise Attack Is Surprised',
        deck: 'Lord Ieyasu got up earlier than the men who were marching around him.',
        text: 'A column of 20,000 men, which was going to burn the home of Lord Tokugawa Ieyasu while he was out, met him on the way. It had marched past him in the night in the greatest secrecy, six miles of it, and some farmers mentioned it. Young Lord Hidetsugu, who commanded the rear, was at breakfast. Lord Ikeda, who commanded the front and whose idea it was, had stopped to storm a small castle that had been rude to him. Lord Ieyasu has gone back to his hill. When Lord Hideyoshi arrived with 30,000 men there was nobody there to fight, and it is said that he laughed, and then that he did not.',
      },
      warlord: {
        headline: 'Lord Ikeda Was Right All Along',
        deck: 'The road to Mikawa is open, and Lord Ieyasu is not at home.',
        text: 'Lord Tokugawa Ieyasu, who could not be got down from his hill by 100,000 men in five weeks, came down for 20,000 in one night, and has been beaten at Nagakute. The idea was Lord Ikeda Tsuneoki\'s, and he has told us so himself, twice. The column will now go on to Mikawa. It would have been there yesterday, but for a very small castle on the way, about which Lord Ikeda does not wish to speak. Young Lord Hidetsugu sends word to his uncle that he has had his breakfast after all.',
      },
    },
    onTime: {
      warlord: {
        headline: 'Lord Hideyoshi Arrives at Noon',
        deck: 'Lord Ieyasu had the whole morning, and it was not enough.',
        text: 'Lord Tokugawa Ieyasu had caught a column of 20,000 men on the road, in four pieces and partly at breakfast, and has let it get away. Lord Ikeda Tsuneoki held on at Nagakute until the dust of Lord Hideyoshi\'s 30,000 men could be seen in the north. Then Lord Ieyasu, who can count, went back to his hill. Lord Ikeda says that it all went according to his plan. Lord Hideyoshi has asked him to come and explain which part.',
      },
    },
    history: {
      headline: 'Ieyasu Beats Hideyoshi\'s Column at Nagakute',
      deck: 'Ikeda Tsuneoki and Mori Nagayoshi are killed.',
      text: "In the spring of 1584 Hideyoshi and Tokugawa Ieyasu faced each other north of Nagoya for weeks. Then 20,000 men under Ikeda Tsuneoki, Mori Nagayoshi, Hori Hidemasa and Hashiba Hidetsugu marched around Ieyasu toward his home province. He followed them in the night of May 17. At dawn his van scattered Hidetsugu's men in Hakusan Wood. Hori beat the pursuers, but withdrew when he saw Ieyasu's golden fan. Ikeda had stopped to storm Iwasaki Castle. At about ten in the morning Ieyasu attacked him and Mori at Nagakute, and after two hours both were dead.",
      losses: 'The column is said to have lost about 2,500 men, and Ieyasu about 590. Before the end of the year they had made peace.',
    },
    pictures: { unifier: MORNING, warlord: IKEDA },
  },
  'sekigahara-1600': {
    place: 'Sekigahara, on the road to Kyoto',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Sekigahara',
    realWinner: 'unifier',
    won: {
      unifier: {
        headline: 'Lord Ieyasu Has Japan',
        deck: '160,000 men in one valley, and about half of them fought.',
        text: 'Lord Tokugawa Ieyasu has beaten the army of the West at Sekigahara. He had begun by waiting, in 1549. Lord Fukushima, who had been promised the first shot, wishes to complain about Lord Ii, who fired it. Lord Kobayakawa, who watched for some time from Mount Matsuo, says that he always knew where he belonged. The Mori, 15,000 strong, were unfortunately at lunch. Lord Ishida had the better position, the better reasons and all the paperwork, and is being looked for in the mountains. Lord Ieyasu\'s son has sent word that he will be here in three days with 38,000 men.',
      },
      warlord: {
        headline: 'Lord Ishida\'s Sums Come Out',
        deck: 'The West has won at Sekigahara, exactly as he had written it down.',
        text: 'Lord Ishida Mitsunari has beaten Lord Tokugawa Ieyasu at Sekigahara. He had stood on three sides of him, and has a drawing to prove it. Lord Otani, who had told him in July that it could not be done, says that he has never been so glad to be wrong. Lord Shimazu wishes it known that he won his own battle, which happened to be in the same place. Lord Kobayakawa was for the West from the beginning, and has shown us a paper with yesterday\'s date on it, on which the ink is wet. Lord Ishida thanked each lord by name, and then told him what he had done wrong.',
      },
    },
    onTime: {
      warlord: {
        headline: 'Two O\'Clock, and the West Still Stands',
        deck: 'Lord Ieyasu had come to finish it in a morning.',
        text: 'The fog has gone, and so have a good many of the men who were in it, but Lord Ishida Mitsunari is still on Mount Sasao. Lord Tokugawa Ieyasu, who has waited all his life, had for once been in a hurry: there are 15,000 more men of the West a day\'s march away, and his son, who was to bring 38,000, is still in the mountains. Lord Ieyasu has no fingernails left. All over Japan the lords who had stayed at home, to see who would win, are getting out their pens.',
      },
    },
    history: {
      headline: 'Ieyasu Wins at Sekigahara',
      deck: 'Kobayakawa changes sides, and the West falls apart.',
      text: "On October 21, 1600 the armies of the East, under Tokugawa Ieyasu, and of the West, under Ishida Mitsunari, met in the valley of Sekigahara, some 80,000 men each, or more. When the fog lifted Ii Naomasa and Fukushima Masanori attacked Ukita. For some hours neither side could move the other. Then Kobayakawa Hideaki, who had stood on Mount Matsuo with 15,000 men, attacked Otani on his own side, and four more lords followed him. The Mori, behind Ieyasu, never moved. By two in the afternoon the West was in flight, and the Shimazu cut their way out through the front.",
      losses: 'Estimates run from 4,000 to 10,000 dead for the East, and from 8,000 to 32,000 for the West. Three years later Ieyasu was shogun.',
    },
    pictures: { unifier: EAST, warlord: WEST },
  },
};
