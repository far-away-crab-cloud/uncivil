// What is told of a battle afterward: a bulletin for each side that may have won, and what really happened. The bulletins are made up. The
// history is not: austerlitz.ts has its sources and where they disagree.
import type { BattlePapers, OpeningPaper, PaperPicture } from '../../../uncivil/src/scenario/papers';
import type { Side } from '../sides';

const HEIGHTS: PaperPicture = { file: 'austerlitz-france', caption: 'The French on the Pratzen Heights, as our own artist saw them. He was not there.' };
const TSAR: PaperPicture = { file: 'austerlitz-allies', caption: 'The Allies after the battle, as our own artist saw them. He was not there.' };

const ITALY: PaperPicture = { file: 'austerlitz-france', caption: 'The French army in the field, as our own artist saw it. He has given General Bonaparte some of the hats of a later year.' };
const AUSTRIANS: PaperPicture = { file: 'austerlitz-allies', caption: 'The armies against the French, as our own artist saw them. He was not there, and had only the uniforms of a later year.' };
const RUSSIANS: PaperPicture = { file: 'austerlitz-allies', caption: 'The Russian army, as our own artist remembers it from Austerlitz. He has not been able to get a new sketch.' };
const HUNDRED_DAYS: PaperPicture = { file: 'austerlitz-france', caption: 'The Emperor and his army, from a plate that our artist had put away in 1814 and has got out again.' };
const WELLY: PaperPicture = { file: 'austerlitz-allies', caption: 'The Allied army, as our own artist imagines it. He has been told that some of it wears red.' };
const EGYPT: PaperPicture = { file: 'austerlitz-france', caption: 'The army in Egypt, as our own artist imagines it. He has been told about the heat, but not about the sand.' };
const BEYS: PaperPicture = { file: 'austerlitz-allies', caption: 'The armies against the French. Our own artist has not been to Egypt, and has sent what he had.' };

export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  france: {
    dateline: 'Verona, January 13, 1797',
    headline: 'General Bonaparte Leaves in the Middle of the Night',
    deck: 'The Austrians have been seen on every road at once. He says that only one of them is the right one.',
    text: 'All day long the riders came in to General Bonaparte in Verona, and every one of them had met the main army of the Austrians, each on another road. He sent them out again, and had his supper. At ten at night came a letter from General Joubert at Rivoli. The General read it twice, asked for his horse, and was gone. General Masséna\'s division, which had just lain down, has been told to get up.',
    box: 'Shoes are expected any day. The Army of Italy has been told so since March.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Rivoli',
  },
  allies: {
    dateline: 'Caprino, below Monte Baldo, January 13, 1797',
    headline: 'Six Columns Close on Rivoli',
    deck: 'One French division, surrounded on every side but the one that it came from.',
    text: 'The army of General Alvinczi has come down over the snow of Monte Baldo with its guns taken off their wheels, and then without its guns. The French under General Joubert are falling back before it. General Lusignan has gone to close the road behind them. It is thought that they will leave in the night, if they are sensible. Mantua, where the garrison is on its last horses, can expect to see us within the week.',
    box: 'General Bonaparte is known to be in Verona, a whole night\'s ride away.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Rivoli',
  },
};

/** Where the page that opens the war belongs: its first battle, when, the word in its banner, and its picture. */
export const OPENING = { battle: 'rivoli-1797', date: 'January, 1797', banner: 'BULLETIN', picture: ITALY };

export const PAPERS: Record<string, BattlePapers> = {
  'waterloo-1815': {
    place: 'Mont-Saint-Jean, near Waterloo',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Waterloo',
    realWinner: 'allies',
    won: {
      france: {
        headline: 'The Emperor Sleeps in Brussels',
        deck: 'The Duke of Wellington is looking for a ship. This newspaper never doubted it.',
        text: 'The Emperor and King has beaten the English at Mont-Saint-Jean and taken the road to Brussels. The Duke of Wellington was found behind a hill, and has been removed from it. Marshal Ney led the attack on five horses, one after another. Some Prussians arrived in the afternoon and have been asked to come back another day. Marshal Grouchy is expected. Our readers will remember that in March we called the Emperor a monster, a tiger and a tyrant. This was a printing error.',
      },
      allies: {
        headline: 'Bonaparte Beaten',
        deck: 'The Duke stood still until he had won. The Prussians came for the last act.',
        text: "The Duke of Wellington and Marshal Blücher have destroyed Bonaparte's army near Waterloo, which is where the Duke wrote his report, and not where the battle was. The French Guard came up the hill in the evening and went down it again. Hougoumont was held all day, with the gate shut. Lord Uxbridge has lost a leg, and has been most polite about it. The Duke has told a lady in Brussels that it was the nearest-run thing one ever saw.",
      },
    },
    onTime: {
      allies: {
        headline: 'The Ridge Held Until Night',
        deck: 'The Duke asked for darkness or the Prussians, and has been given both.',
        text: 'It was too dark to go on at Mont-Saint-Jean, and the Duke of Wellington was where he had been in the morning. So were a good many others, who will not be moving. The French still have an army, but it has the Prussians on one side of it and the forest road in front, and there is no other army behind it. Marshal Grouchy has sent to ask whether he has missed anything.',
      },
    },
    history: {
      headline: 'Waterloo: the End of the Hundred Days',
      deck: 'Wellington holds, Blücher comes, and the Guard goes back.',
      text: 'The French began at half past eleven, against Hougoumont, which held. At about half past one General d\'Erlon\'s corps went up the ridge east of the road, and the British heavy cavalry broke it and rode on too far. At four Marshal Ney led the horse against infantry in squares, again and again. General Bülow\'s Prussians came out of the wood and fought for Plancenoit. La Haye Sainte fell in the evening. At half past seven the Guard attacked, was shot down on the ridge, and went back. General Zieten arrived on the left, and the Duke of Wellington waved his hat. The French army broke up in the dark.',
      losses: 'The French lost some 25,000 men killed and wounded, Wellington 15,000 to 17,000, and the Prussians about 7,000. The Emperor Napoleon gave up the throne on the twenty-second.',
    },
    pictures: { france: HUNDRED_DAYS, allies: WELLY },
  },
  'borodino-1812': {
    place: 'Borodino, seventy miles from Moscow',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Borodino',
    realWinner: 'france',
    won: {
      france: {
        headline: 'Great Victory Before Moscow',
        deck: "The Emperor's health has never been better. He has asked for a handkerchief.",
        text: 'The Emperor and King has beaten the Russians on the Moskva, or near it. All their earthworks have been taken. The enemy has gone back a mile, and it is expected that he will soon go farther. The Guard, which was not needed, is in excellent condition, and wishes this to be known. Our losses are ten thousand, a figure that was settled on this morning. The army will winter in Moscow, where there are said to be good houses.',
      },
      allies: {
        headline: 'General Kutuzov Holds the Field',
        deck: 'A hundred thousand Frenchmen could not get him off his bench.',
        text: 'The Imperial army fought all day at Borodino against the whole of Europe, and was still there in the evening. General Kutuzov directed the battle from a bench at Gorki, between meals, with great calm. General Barclay directed the rest of it. The Cossacks of Ataman Platov looked in on the French from behind and came home with some spoons. It is not yet decided which way the army will march in the morning.',
      },
    },
    onTime: {
      allies: {
        headline: 'Still There at Dark',
        deck: 'General Kutuzov says that he has won. Nobody near him has the strength to argue.',
        text: 'After twelve hours the guns have stopped at Borodino. The French do not have what they came for, and the Russians have what they started with, less about half of the men. The Emperor Napoleon has been asked again about his Guard, and has replied that he is three thousand miles from France, which his geographers put at fifteen hundred.',
      },
    },
    history: {
      headline: 'Borodino: the Works Taken, the Army Not',
      deck: 'The bloodiest day of the war ends a mile from where it began.',
      text: 'The guns opened at six. The village of Borodino fell at once. Marshal Davout and Marshal Ney fought for the flèches until about noon, and Prince Bagration was mortally wounded there. The great redoubt was taken in the morning, and General Yermolov took it back. A raid by Russian horse in the north held the French up for two hours. In the afternoon the cavalry rode into the redoubt from behind while Prince Eugène\'s infantry came over the front. The Russians went back to the next ridge. The Emperor Napoleon would not send the Guard, and the battle died out.',
      losses: 'The French lost 28,000 to 42,000 men, and the Russians 40,000 to 53,000. General Kutuzov retreated in the night, and the French entered Moscow on the fourteenth.',
    },
    pictures: { france: HEIGHTS, allies: RUSSIANS },
  },
  'friedland-1807': {
    place: 'Friedland, East Prussia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Friedland',
    realWinner: 'france',
    won: {
      france: {
        headline: 'The Emperor Celebrates Marengo Again',
        deck: 'The Russian army has been beaten at Friedland. Some of it can swim.',
        text: 'The Emperor and King has beaten General Bennigsen at Friedland, seven years to the day after Marengo. He mentioned this to the troops several times. The enemy had been good enough to stand with a river on three sides. Marshal Ney took the town, which was on fire, and the bridges, which were also on fire. Marshal Lannes, who had been there since three in the morning, was there too.',
      },
      allies: {
        headline: 'General Bennigsen Unbeaten',
        deck: 'He has now said so twice, and this time others agree.',
        text: 'General Bennigsen crossed the Alle on the fourteenth to have a look at one French corps, and met five. The Imperial army stood its ground all the same. The general directed the battle from the town, where he had been put to bed. He is said to feel much better. The Emperor Napoleon had told his troops that it was a lucky day, and has not told them which day he will try next.',
      },
    },
    onTime: {
      allies: {
        headline: 'The Russians Go Home by the Bridge',
        deck: 'It is still there, and so are most of them.',
        text: 'The Russian army stood in front of Friedland from three in the morning until dark, with the whole French army before it and the river behind. It then went back across the bridge that it had come by. General Bennigsen calls it a victory. The Emperor Napoleon calls it a retreat. The burghers of Friedland would like everybody to call it finished.',
      },
    },
    history: {
      headline: 'Friedland Won in One Evening',
      deck: 'The Russians, with their backs to a river, are driven into it.',
      text: 'Marshal Lannes held off a growing Russian army from three in the morning. The Emperor Napoleon came at noon, and saw that the enemy was in a bend of the river with a stream down the middle. At about half past five he sent Marshal Ney forward on the right. He was checked at first by the Russian horse. General Dupont came up beside him, and General Sénarmont took some thirty guns forward until they were a hundred paces from the enemy. By eight the town and the bridges were burning. The Russian right wing had to look for a ford in the dark.',
      losses: 'The French lost 8,000 to 12,000 men, and the Russians 20,000 or more, with 80 guns. Eleven days later the two emperors met on a raft at Tilsit.',
    },
    pictures: { france: HEIGHTS, allies: RUSSIANS },
  },
  'marengo-1800': {
    place: 'The plain of Marengo, near Alessandria',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Marengo',
    realWinner: 'france',
    won: {
      france: {
        headline: 'Two Battles in One Day',
        deck: 'The First Consul has won the second. The first is not to be mentioned.',
        text: 'The First Consul has destroyed the army of General Melas on the plain of Marengo. The retreat of four miles in the afternoon was a maneuver, and had been meant from the start. Those who thought at the time that they were running away have been told so. General Desaix arrived exactly when he had been sent for, though he had been sent somewhere else. The Austrian chief of staff has been taken, with his calculations.',
      },
      allies: {
        headline: 'General Melas Goes Home Through the French',
        deck: 'The First Consul loses a battle, and with it perhaps the post.',
        text: 'The Imperial army has beaten the French on the plain of Marengo, and the road to Vienna is open. General Melas, who is seventy-one, lost two horses and had one arm bruised. General Zach reports that the day went according to the table, but for the last quarter of an hour. In Paris several gentlemen are said to have been discussing for a week who should be First Consul next. They may now do so aloud.',
      },
    },
    onTime: {
      france: {
        headline: 'The French Are Still on the Plain',
        deck: 'General Melas had already written to Vienna that they were not.',
        text: 'Night has fallen on the plain of Marengo, and the Austrians have not got through. Both armies are where they are because nobody can walk any farther. More French troops are coming in from every side, some of whom had been sent out in the morning to look for the enemy. They have been told that he has been found.',
      },
    },
    history: {
      headline: 'Marengo Won at the Last Minute',
      deck: 'Desaix is dead. The war in Italy is over in a day.',
      text: 'General Melas came out of Alessandria with 30,000 men and surprised the French, who were scattered. General Victor and General Lannes held the brook at Marengo until about half past two. The Consular Guard was lost on the open plain. General Melas went back to town, and General Zach followed the French with the grenadiers in a long column. At about five General Desaix attacked it from the front, with all the guns that were left. General Kellermann rode into its side with some four hundred men, and it broke. The rest of the army ran for the bridges.',
      losses: 'The French lost 5,600 to 7,700 men, and the Austrians more than 9,000. The next day General Melas agreed to give up northern Italy as far as the Mincio.',
    },
    pictures: { france: ITALY, allies: AUSTRIANS },
  },
  'pyramids-1798': {
    place: 'Embabeh, across the Nile from Cairo',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Pyramids',
    realWinner: 'france',
    won: {
      france: {
        headline: 'Battle Won Within Nine Miles of the Pyramids',
        deck: 'The finest cavalry in the world meets five boxes.',
        text: 'The army of General Bonaparte has beaten the Mamluks in front of Cairo. They charged the divisions of General Desaix and General Reynier with the greatest courage, and then all the way around them, and found that a square looks the same from behind. General Bon has taken the guns of Embabeh, which were pointing the other way. Ibrahim Bey, who watched the whole battle from across the river, is now watching from farther off.',
      },
      allies: {
        headline: 'The French Remain in the Sand',
        deck: 'Murad Bey has kept his word about the melons.',
        text: 'The beys have thrown back the French in front of Cairo. Their boxes were opened one after another. General Bonaparte is on his way back to his ships, where it is hoped that he still has some. The 160 scholars who came with him have been found unhurt in the middle, with the donkeys, and have asked whether they might stay and see the pyramids.',
      },
    },
    onTime: {
      allies: {
        headline: 'Cairo Is Not Taken',
        deck: 'Night falls, and the French have run out of water.',
        text: 'The sun has set, and the beys still have their ground on the river. The French stood in the heat in their boxes from two in the morning on, in coats made for the Alps. It is not known what they will drink tomorrow. Murad Bey has gone to supper. Ibrahim Bey has sent him his congratulations, by boat.',
      },
    },
    history: {
      headline: 'Bonaparte Takes Cairo',
      deck: 'The rule of the beys ends in two hours. The fleet lasted another eleven days.',
      text: 'The French came up the west bank of the Nile in five divisions, each of them one great square. At about half past three Murad Bey sent his horsemen against the two on the right, near Biktil. They rode up to the bayonets and around the squares, and were shot down from every side. Then the French left stormed the earthworks of Embabeh. The garrison was cut off, and tried to swim. Three days later General Bonaparte was in Cairo.',
      losses: 'The French lost 29 killed and 260 wounded. The Mamluks and their men lost some thousands, a great many of them in the river.',
    },
    pictures: { france: EGYPT, allies: BEYS },
  },
  'rivoli-1797': {
    place: 'The plateau of Rivoli, above the Adige',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Rivoli',
    realWinner: 'france',
    won: {
      france: {
        headline: 'Six Columns, One After Another',
        deck: 'The army that was to save Mantua needs saving itself.',
        text: 'General Bonaparte has beaten the army of General Alvinczi on the plateau of Rivoli. It came in six columns, so he beat it six times, except for the one on the far bank of the river, which was not able to attend. General Lusignan cut off our retreat at eleven in the morning. As nobody wanted to retreat, this was not noticed until noon. Major Lasalle has captured a battalion, and would like to know what to feed it.',
      },
      allies: {
        headline: 'Mantua Will Be Saved',
        deck: 'The French driven off the plateau. General Bonaparte was seen looking for the road to Verona.',
        text: 'The army of General Alvinczi has taken Rivoli and the inn of Osteria. General Quosdanovich has led his guns up out of the gorge at last, and has asked never to be sent into one again. General Lusignan was waiting on the road to Verona, as he had been told to be. The garrison of Mantua has been informed, and has asked whether there is anything to eat.',
      },
    },
    onTime: {
      france: {
        headline: 'The Plateau of Rivoli Holds',
        deck: 'The Austrians came from every side, and at nightfall were still doing so.',
        text: 'It is dark on the plateau of Rivoli, and the French are still on it. General Alvinczi has not got his guns out of the gorge, or his columns into one place. General Masséna\'s men, who marched all last night, have been told that they may lie down. They have also been told to leave their shoes on.',
      },
    },
    history: {
      headline: 'Bonaparte Wins at Rivoli',
      deck: 'Three weeks later Mantua gave up, and the war in Italy was won.',
      text: 'General Bonaparte reached Rivoli at two in the morning, and had General Joubert attack before dawn. The Austrians in the center pushed the French back and broke their left, until General Masséna arrived. A column with the guns and horses fought its way up out of the gorge of the Adige, was shot to pieces at the top, and was thrown back when two powder wagons exploded in it. Then the center gave way too. General Lusignan, who had marched around the French to cut them off, was caught between them and General Rey.',
      losses: 'The French lost 3,000 to 5,000 men. The Austrians lost 12,000 to 14,000 of 28,000 in two days, most of them as prisoners.',
    },
    pictures: { france: ITALY, allies: AUSTRIANS },
  },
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
