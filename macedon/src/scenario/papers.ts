// What is told of a battle afterwards. The Civil War's game prints newspapers; this war had none, so the same pages are the
// report a herald reads out: one for each side that may have won, and what really happened.
//
// The reports are made up. The history is not: see gaugamela.ts for its sources and where they disagree.
import type { Side } from '@core/engine/types';

export interface PaperStory {
  headline: string;
  /** The line under the headline. */
  deck: string;
  text: string;
}

export interface PaperPicture {
  /** File name in macedon/src/assets/papers, without .jpg. */
  file: string;
  caption: string;
}

export interface BattlePapers {
  place: string;
  wikipedia: string;
  /** 'neither' when the real battle had no clear winner. */
  realWinner: Side | 'neither';
  won?: Record<Side, PaperStory>;
  onTime?: Partial<Record<Side, PaperStory>>;
  history: PaperStory & { losses: string; picture?: Side };
  pictures: Partial<Record<Side, PaperPicture>>;
}

export const realPicture = ({ history, realWinner, pictures }: BattlePapers): PaperPicture | undefined => pictures[history.picture ?? (realWinner === 'neither' ? 'macedon' : realWinner)];

export interface OpeningPaper extends PaperStory {
  dateline: string;
  /** Printed in a box under the picture. */
  box: string;
  wikipedia: string;
}

/** The crab's picture. Ernst Haeckel's plate is in the public domain. */
export const CRAB_PRINT: PaperPicture = { file: 'crab', caption: 'Not the crab in question, but a close relation. Ernst Haeckel, 1904.' };

/** Where the page that opens the war belongs: its first battle, when, the word in its banner (none: nothing is printed), and its picture. */
export const OPENING = { battle: 'gaugamela-331bc', date: 'September, 331 BC', banner: '', picture: CRAB_PRINT };

/** What is read out as the campaign opens, to each side. */
export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  macedon: {
    dateline: 'In camp by the Tigris, September, 331 BC',
    headline: 'The Great King Is Two Days Ahead',
    deck: 'Prisoners say his army cannot be counted. The king has ordered four days of rest.',
    text: 'The army crossed the Tigris without meeting anyone, which surprised it. Prisoners taken by the scouts say that Darius is camped near a village called Gaugamela, on a plain that he has had made smooth. The king has ordered the camp fortified and the baggage left in it.',
    box: 'The moon went dark on the night after the crossing. The seers have explained that this is bad news for the Persians.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Gaugamela',
  },
  persia: {
    dateline: 'Before Gaugamela, September, 331 BC',
    headline: 'The Macedonian Has Crossed the Tigris',
    deck: 'The Great King awaits him on ground of his own choosing.',
    text: 'The Macedonian has refused the Great King\'s second offer of peace, and crossed the Tigris with some forty-seven thousand men. The Great King has gathered the horsemen of Bactria, Media, Armenia and the steppe, two hundred scythed chariots, and elephants from India. The plain has been levelled.',
    box: 'The moon went dark eleven nights ago. The magi have explained that this is bad news for the Greeks.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Gaugamela',
  },
};

export const PAPERS: Record<string, BattlePapers> = {
  'scouts-331bc': {
    place: 'East of the Tigris, Assyria',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Gaugamela',
    realWinner: 'macedon',
    history: {
      headline: 'Scouts Find the Great King',
      deck: 'A thousand Persian horse are chased off, and the prisoners talk.',
      text: 'Four days after crossing the Tigris, King Alexander\'s scouts reported Persian cavalry ahead. He rode at them himself with the Royal Squadron and the Paeonian scouts. Most got away. Those who did not told him that Darius was at Gaugamela with a great army. Alexander rested his men for four days. (Arrian 3.7 to 3.9.)',
      losses: 'A few Persian horsemen were killed, and some captured with their horses.',
    },
    pictures: { macedon: { file: 'scouts-macedon', caption: 'Alexander rides at Darius. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It may show Issus, two years earlier.' } },
  },
  'gaugamela-331bc': {
    place: 'Gaugamela, Assyria',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Gaugamela',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'The Great King Has Fled',
        deck: 'King Alexander is master of Asia. The road to Babylon is open.',
        text: 'The herald of the Macedonians announces: on the plain of Gaugamela the army of King Alexander has beaten the army of Darius, which was longer than it at both ends. The Great King left his chariot, his shield and his bow on the field. The army will rest, and then go to Babylon, which is said to be worth seeing.',
      },
      persia: {
        headline: 'The Macedonian Is Beaten',
        deck: 'The Great King held his ground. The invader is three months from the sea.',
        text: 'The herald of the Great King announces: on the plain of Gaugamela, which the Great King chose and made smooth, the army of the Macedonian Alexander has been broken. The Great King did not leave his chariot. The satraps of the western provinces are advised to remember whose satraps they are.',
      },
    },
    onTime: {
      persia: {
        headline: 'The Macedonian Has Not Broken Through',
        deck: 'At evening the Great King was still in his chariot.',
        text: 'The herald of the Great King announces: the Macedonian Alexander attacked all day on the plain of Gaugamela and did not reach the Great King. He is now in the middle of Assyria with a tired army, and the Great King has a great deal of Assyria left.',
      },
    },
    history: {
      headline: 'Alexander Wins at Gaugamela',
      deck: 'Darius flees the field. The Persian Empire does not recover.',
      text: 'Alexander led his right wing sideways until the Persian left followed and a gap opened in their line. He rode into it with the Companions, straight at Darius, who fled. The scythed chariots did little: the javelin men killed the drivers, and the ranks opened to let the rest through. On the other wing Mazaeus nearly broke Parmenion, and Persian and Indian horse rode through to the Macedonian camp, until Alexander turned back. Babylon surrendered three weeks later.',
      losses: 'Arrian says that 100 Macedonians died, Curtius 300 and Diodorus 500. For the Persians Curtius gives 40,000 and Diodorus 90,000. No two ancient writers agree, and none of them was there.',
    },
    pictures: {
      macedon: { file: 'gaugamela-macedon', caption: 'Alexander. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It may show Issus, two years earlier.' },
      persia: { file: 'gaugamela-persia', caption: 'Darius in his chariot. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It may show Issus, two years earlier.' },
    },
  },
};
