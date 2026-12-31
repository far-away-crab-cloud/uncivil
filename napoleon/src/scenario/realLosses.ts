// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'rivoli-1797': {
    strength: {
      france: { text: '10,000 at dawn, and 19,000 to 23,000 by the afternoon', men: 22000 },
      allies: { text: '28,022, counted by brigade', men: 28000 },
    },
    losses: {
      france: { total: '3,200 killed and wounded and 1,000 captured; 5,000 by another count' },
      allies: { total: '12,000 to 14,000 on both days, 8,000 to 10,000 of them prisoners, and 40 guns' },
    },
    note: 'More than 5,000 of the prisoners were taken on the second day, on a mountain path that was too narrow for an army in a hurry.',
  },
  'pyramids-1798': {
    strength: {
      france: { text: '20,000 to 25,000', men: 21500 },
      allies: { text: 'about 6,000 Mamluks, and 15,000 or more on foot in Embabeh', men: 23000 },
    },
    losses: {
      france: { total: '29 killed and 260 wounded' },
      allies: { total: 'some thousands, killed or drowned: nobody counted them' },
    },
    note: 'General Bonaparte wrote to Paris that he had lost 20 or 30 killed. For once that was right.',
  },
  'friedland-1807': {
    strength: {
      france: { text: '80,000 in the evening, of whom 65,000 fought, with 118 guns', men: 65000 },
      allies: { text: '46,000 to 60,000, with 120 guns', men: 53000 },
    },
    losses: {
      france: { total: '8,000 to 12,000' },
      allies: { total: '20,000 or more, with 80 guns' },
    },
    note: 'Nobody could count the Russians afterward, because many of them were in the river.',
  },
  'borodino-1812': {
    strength: {
      france: { text: '103,000 to 135,000, of whom about 110,000 fought, with 587 guns', men: 110000 },
      allies: { text: '125,000 to 160,000 with Cossacks and militia, of whom about 122,000 fought, with 624 to 640 guns', men: 122000 },
    },
    losses: {
      france: { total: '28,000 to 42,000' },
      allies: { total: '40,000 to 53,000' },
    },
    note: 'Some seventy generals were killed or wounded. Both sides said that they had won.',
  },
  'waterloo-1815': {
    strength: {
      france: { text: 'about 73,000, with some 250 guns', men: 73000 },
      allies: { text: "68,000 to 74,000 of Wellington's with some 150 guns, and up to 50,000 Prussians by evening", men: 118000 },
    },
    losses: {
      france: { total: '24,000 to 26,000 killed and wounded, and some thousands taken' },
      allies: { total: "22,000 to 24,000: 15,000 to 17,000 of Wellington's, and about 7,000 Prussians" },
    },
    note: 'Nearly 50,000 men and many thousands of horses lay on some two and a half square miles.',
  },
  'marengo-1800': {
    strength: {
      france: { text: '22,000 at first, and 28,000 to 30,000 in the evening, with 33 guns', men: 28000 },
      allies: { text: '30,379, of whom 2,300 were sent away, with 92 guns or more', men: 28000 },
    },
    losses: {
      france: { total: '5,600 to 7,700' },
      allies: { total: 'about 9,400; up to 14,000 by French accounts' },
    },
    note: 'The official report on the battle was written three times, and the earlier ones were ordered to be burned. One copy was kept by an officer who did not say so for years.',
  },
  'austerlitz-1805': {
    strength: {
      france: { text: '65,000 to 75,000, of whom perhaps 45,000 really fought (Thiers)', men: 73000 },
      allies: { text: '73,000 to 95,000, about a fifth of them Austrians', men: 85000 },
    },
    losses: {
      france: { total: '8,000 to 9,000 killed, wounded and missing (the bulletin: 2,400)' },
      allies: { total: '27,000 to 36,000, of them 12,000 to 20,000 prisoners, and some 180 guns' },
    },
    note: 'Napoleon\'s bulletin says that 20,000 Russians drowned in the ponds. When these were drained a few days later, some 30 guns, 150 horses and two or three men were found.',
  },
};
export const PAGES: Record<string, Record<string, string>> = {};
