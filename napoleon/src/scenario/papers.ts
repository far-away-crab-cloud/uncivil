// What is told of a battle afterward: a bulletin for each side that may have won, and what really happened. The bulletins are made up. The
// history is not: austerlitz.ts has its sources and where they disagree.
import type { BattlePapers, OpeningPaper, PaperPicture } from '../../../uncivil/src/scenario/papers';
import type { Side } from '../sides';

const HEIGHTS: PaperPicture = { file: 'austerlitz-france', caption: 'The French on the Pratzen Heights, as our own artist saw them. He was not there.' };
const TSAR: PaperPicture = { file: 'austerlitz-allies', caption: 'The Allies after the battle, as our own artist saw them. He was not there.' };

export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  france: {
    dateline: 'Brünn, in Moravia, December 1, 1805',
    headline: 'The Emperor Among His Soldiers',
    deck: 'The enemy is on the heights, and has been left there on purpose.',
    text: 'His Majesty went through the camps on foot last night to see without being seen. He was recognized at the first fire. The soldiers twisted the straw they were to sleep on into torches, tens of thousands of them, and lit his way back, shouting that it was a year to the day since he was crowned. The enemy took the lights for the beginning of a retreat. The army has slept on the ground, without straw.',
    box: 'A grenadier has promised the Emperor that he will not have to fight tomorrow except with his eyes.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Austerlitz',
  },
  allies: {
    dateline: 'Krzenowitz, in Moravia, December 1, 1805',
    headline: 'Two Emperors Will Attack in the Morning',
    deck: 'Bonaparte has given up the heights and is thought to be retreating.',
    text: 'The armies of the Tsar Alexander and the Emperor Francis stand on the Pratzen Heights, which the French left without a fight. Prince Dolgorukov, who was sent to speak with Bonaparte, found a small man in a dirty coat who was plainly afraid. General Weyrother will read the plan to the generals tonight at one. It is a thorough plan. General Kutuzov has asked them all to get some sleep, and is setting an example.',
    box: 'Great fires were seen in the French camp toward midnight. It is believed that they are burning what they cannot carry.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Austerlitz',
  },
};

/** Where the page that opens the war belongs: its first battle, when, the word in its banner, and its picture. */
export const OPENING = { battle: 'austerlitz-1805', date: 'December, 1805', banner: 'BULLETIN', picture: HEIGHTS };

export const PAPERS: Record<string, BattlePapers> = {
  'austerlitz-1805': {
    place: 'Austerlitz, Moravia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Austerlitz',
    realWinner: 'france',
    won: {
      france: {
        headline: 'Two Emperors Beaten Before Dark',
        deck: 'The Pratzen Heights taken. The soldiers call it the Battle of the Three Emperors.',
        text: 'The army has beaten the armies of Russia and Austria, which were commanded by their two emperors in person. The enemy came down from the heights to go around our right. The Emperor waited until he had finished, and then went up. The Guard was not needed, and is not speaking to anybody. The number of the enemy who were killed, taken or drowned will be given tomorrow, when it has been decided.',
      },
      allies: {
        headline: 'Bonaparte Beaten in Moravia',
        deck: "The plan of General Weyrother succeeds in every particular, says General Weyrother.",
        text: 'The armies of the Tsar Alexander and the Emperor Francis have beaten Bonaparte, who is 700 miles from home with the Prussians on their way. General Kutuzov has been congratulated. He said that he would have preferred to wait, and that he would still prefer it. The King of Prussia has sent word that he was always on our side, and that the letter to the other side was a draft.',
      },
    },
    onTime: {
      allies: {
        headline: 'The Heights Are Held at Nightfall',
        deck: 'Bonaparte attacked all day, and has nothing to show for it but tired men.',
        text: 'Darkness has ended the battle in Moravia with the Allied armies still on the Pratzen Heights. Bonaparte has a long road home, and winter on it. The Tsar Alexander is delighted. General Kutuzov has asked whether everybody could now please sit still until the Prussians come.',
      },
    },
    history: {
      headline: 'Napoleon Wins at Austerlitz',
      deck: 'He gave up the high ground, and took it back when the enemy had left it.',
      text: 'The Allies sent nearly half of their army down from the Pratzen Heights to break the French right on the Goldbach. Marshal Davout, who had marched some seventy miles in two days, arrived just in time to hold it. About half past eight two divisions of Marshal Soult climbed out of the fog onto the heights, and after two hours of hard fighting had cut the Allied army in two. The Russian Guard attacked, took an eagle, and was driven back by the horsemen of the French Guard. In the afternoon the French turned south and came down on the columns in the valley from behind. How much of it was planned is still argued about.',
      losses: 'The French lost 8,000 to 9,000 men. The Allies lost 27,000 to 36,000, many of them prisoners.',
    },
    pictures: { france: HEIGHTS, allies: TSAR },
  },
};
