// What is told of a battle afterward: what the runner of whichever side has won shouts at the gate, and what really happened. The runners are made up. The
// history is not: the notes at the top of each battle have its sources and where they disagree.
import type { BattlePapers, OpeningPaper, PaperPicture } from '../../../uncivil/src/scenario/papers';
import type { Side } from '../sides';

const ODA: PaperPicture = { file: 'oda-victory', caption: 'Lord Nobunaga after the battle. He was asked to smile, and this is it.' };
const IMAGAWA: PaperPicture = { file: 'imagawa-victory', caption: 'Lord Yoshimoto at his ease. The palanquin bearers are just outside the picture, lying down.' };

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
};
