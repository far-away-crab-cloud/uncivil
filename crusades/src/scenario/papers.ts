// What is told of a battle afterward: a page of the chronicle of whichever side has won, and what really happened. The chronicles are made up. The
// history is not: arsuf.ts has its sources and where they disagree.
import type { BattlePapers, OpeningPaper, PaperPicture } from '../../../uncivil/src/scenario/papers';
import type { Side } from '../sides';

const KING: PaperPicture = { file: 'arsuf-crusader', caption: 'King Richard after the battle. The king has seen the picture and asked for more beard.' };
const SULTAN: PaperPicture = { file: 'arsuf-ayyubid', caption: 'Saladin with his banners. The camel at the back wished to be named, and is called Patience.' };

export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  crusader: {
    dateline: 'On the shore south of the Salt River, September 6, 1191',
    headline: 'The Army Marches for Jaffa',
    deck: 'Sixty miles in two weeks. The king says that slow is the point.',
    text: 'The army has lain two nights by the Rochetaillée and will go on to Arsuf in the morning. King Richard has met al-Adil, the brother of Saladin, between the lines, with Humphrey of Toron to interpret. King Richard asked for the whole country. Al-Adil asked him whether he was feeling well. They parted politely. The baggage goes by the sea, the foot on the land side, and the knights in the middle, where they complain. Tarantulas were met with on the way. The army beats its shields and pots at night to keep them off, and nobody sleeps, tarantulas included.',
    box: 'Nobody is to charge before the six trumpets. This has been read out in four languages.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Arsuf',
  },
  ayyubid: {
    dateline: 'In the wood of Arsuf, September 6, 1191',
    headline: 'The Sultan Has Chosen His Ground',
    deck: 'The Franks must pass between the wood and the sea.',
    text: 'The Sultan Saladin has ridden over the ground himself and is content with it. King Richard has asked to meet the Sultan\'s brother, al-Adil, and has demanded the whole country back. Al-Adil kept him talking as long as he could, so that the last of the Turkomans could come up. The horsemen have shot at the column every day since Acre. Men have been seen in it who walk along with ten arrows in their coats. The archers would like it to be known that they are doing what they can.',
    box: 'The arrows are on the camels. Whoever has none left is to ask a camel.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Arsuf',
  },
};

/** Where the page that opens the war belongs: its first battle, when, the word in its banner, and its picture. */
export const OPENING = { battle: 'arsuf-1191', date: 'September, 1191', banner: 'CHRONICLE', picture: KING };

export const PAPERS: Record<string, BattlePapers> = {
  'arsuf-1191': {
    place: 'Arsuf, on the coast of Palestine',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Arsuf',
    realWinner: 'crusader',
    won: {
      crusader: {
        headline: "The Sultan's Army Driven Into the Wood",
        deck: 'The king was everywhere, says everyone who was near him.',
        text: 'The army has beaten Saladin on the plain before Arsuf. The knights endured the arrows as long as they had been told to, or very nearly, and then rode out through the foot and scattered whatever stood in front of them. King Richard is said to have cut a lane through the enemy as a reaper does through corn, by a clerk who has never seen a reaper cut that fast. The baggage is safe. The army has camped among the orchards, and there are figs for everyone who was quick.',
      },
      ayyubid: {
        headline: 'The Column Has Come Apart',
        deck: 'King Richard stopped on the road to Jaffa.',
        text: "The Sultan Saladin has broken the army that marched from Acre. The horsemen shot and rode back all day, until the wall of men on foot had more gaps in it than men. The knights came out one company at a time, as the Sultan had hoped, and went back in smaller companies. The emirs have been thanked, the wounded have been visited, and the camel that carried the drums has been given a day's rest and a melon.",
      },
    },
    onTime: {
      ayyubid: {
        headline: 'They Have Not Got Through',
        deck: 'Evening finds the Sultan on his hillock, and King Richard short of what he came for.',
        text: 'The Franks have fought all day between the wood and the sea, and the banners of the Sultan are still where they were this morning. King Richard has a tired army, no more road than he had, and tomorrow the arrows again. The drums were beaten without a pause from nine until five. The drummer has asked for the names of those who said that it was easy.',
      },
    },
    history: {
      headline: 'Richard Wins at Arsuf',
      deck: 'A charge that came too soon, and worked.',
      text: "Saladin attacked the column as it marched, hardest of all at its rear, to make the knights lose patience and come out one by one. The Hospitallers asked King Richard twice to let them charge, and he refused twice. At last two of them rode out without orders, and the rest followed. King Richard sent everybody else after them at once. The charge broke Saladin's right wing, then his left and his center. The knights stopped in time, came together again, and charged twice more, as far as the edge of the wood. Saladin stood by his banners with seventeen men, had the drums beaten, and gathered his army again. Two days later it was back beside the road.",
      losses: "No reliable numbers are left. Modern writers think that some 700 Crusaders were killed, James of Avesnes among them, and several thousand of Saladin's men, with 32 of his emirs.",
    },
    pictures: { crusader: KING, ayyubid: SULTAN },
  },
};
