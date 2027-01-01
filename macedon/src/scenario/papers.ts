// What is told of a battle afterward. The Civil War's game prints newspapers; this war had none, so the same pages are the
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
export const OPENING = { battle: 'chaeronea-338bc', date: 'August, 338 BC', banner: '', picture: CRAB_PRINT };

/** What is read out as the campaign opens, to each side. */
export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  macedon: {
    dateline: 'Elatea, in Phocis, August, 338 BC',
    headline: 'The King Marches on Boeotia',
    deck: 'Athens and Thebes have joined against him, and wait at Chaeronea.',
    text: 'King Philip has held Elatea since the autumn, three days\' march from Athens. He has offered both cities peace, and has been answered by Demosthenes. The army numbers more than thirty thousand on foot and two thousand horse, and has done nothing but drill since the king first paid it. Prince Alexander, who is eighteen, is to command the left wing, with older men beside him.',
    box: 'The king has one eye, a mended collarbone and a limp, and says that he is otherwise ready.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Chaeronea_(338_BC)',
  },
  persia: {
    dateline: 'Chaeronea, in Boeotia, August, 338 BC',
    headline: 'Athens and Thebes Stand Together',
    deck: 'It has not happened before, and King Philip is the reason.',
    text: 'When the news came that Philip of Macedon had taken Elatea, the assembly at Athens sat silent until Demosthenes stood up. He has since been to Thebes and brought back an alliance, on terms that Thebes chose. The two cities, with the Achaeans, the Corinthians and others, hold the plain of Chaeronea from the hills to the river. The Macedonian must come through them to go any further south.',
    box: 'Demosthenes will serve in the ranks as a hoplite. His shield has "Good fortune" on it, in gold.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Chaeronea_(338_BC)',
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
  'chaeronea-338bc': {
    place: 'Chaeronea, Boeotia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Chaeronea_(338_BC)',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Athens and Thebes Beaten at Chaeronea',
        deck: 'The king gave ground, the Athenians followed, and the prince went through the gap.',
        text: 'The herald of the Macedonians announces: King Philip has beaten the armies of Athens and Thebes and their allies on the plain of Chaeronea. Prince Alexander broke the Theban line by the river. The Sacred Band of Thebes is dead where it stood. The Athenians are being counted, those who can be found. The king will speak with their envoys when he has slept.',
      },
      persia: {
        headline: 'Philip Is Stopped at Chaeronea',
        deck: 'The line held from the hills to the river, and the Macedonian has gone back north.',
        text: 'The generals of the Greeks announce: Philip of Macedon attacked the allied line at Chaeronea at sunrise and was beaten off along the whole of it. The Thebans held the river and the Athenians the town. Demosthenes is expected to speak on the subject, at length.',
      },
    },
    onTime: {
      persia: {
        headline: 'The Road to Thebes Is Still Shut',
        deck: 'The Macedonian has had his morning, and has not got through.',
        text: 'The generals of the Greeks announce: at the middle of the morning the allied army still stood between Philip of Macedon and the road to Thebes. He has a long way to go home, and the harvest is in. The assembly at Athens has voted its thanks to everybody, in alphabetical order.',
      },
    },
    history: {
      headline: 'Philip Makes Himself Master of Greece',
      deck: 'One morning at Chaeronea ends the independence of the Greek cities.',
      text: 'Athens and Thebes, brought together by Demosthenes, held the plain of Chaeronea from the hills to the river Cephisus. Little is recorded of the fighting. Philip, on his right, is said to have given ground until the Athenians had followed him out of their line, and then turned on them. His son Alexander, who was eighteen, broke the Thebans by the river, where the Sacred Band died to a man. Philip was generous to Athens and hard on Thebes. The next year, at Corinth, the Greek cities made him their leader for a war against Persia. He was murdered before it began.',
      losses: 'Diodorus counts more than 1,000 Athenians killed and 2,000 taken, and many Boeotians. Of the 300 of the Sacred Band, 254 were found under the lion. The Macedonian dead are not recorded.',
    },
    pictures: {
      macedon: { file: 'chaeronea-macedon', caption: 'The lion over the grave of the Sacred Band, as Etienne Rey found it in the 1840s. It has since been put together again.' },
      persia: { file: 'chaeronea-greece', caption: 'Chaeronea, as a London history book of the 1880s imagined it.' },
    },
  },
  'granicus-334bc': {
    place: 'The river Granicus, Hellespontine Phrygia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Granicus',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'The King Is Across the Granicus',
        deck: 'The satraps of the coast have lost their cavalry and their hired Greeks in one afternoon.',
        text: 'The herald of the Macedonians announces: King Alexander has crossed the river Granicus in the face of the Persian cavalry, and driven it from the bank. The Greeks in Persian pay were surrounded on the ridge behind. Three hundred sets of Persian armor go to Athens, for the temple of Athena. The road to Sardis is open.',
      },
      persia: {
        headline: 'The Macedonian Is Thrown Back',
        deck: 'The satraps held the bank of the Granicus. The invader has food for three weeks.',
        text: 'The herald of the Great King announces: the Macedonian Alexander tried to cross the river Granicus late in the day, against the advice of his own general, and was driven back into it by the cavalry of the satraps. Arsites, Satrap of Hellespontine Phrygia, reports that not one house of his people has been burned.',
      },
    },
    onTime: {
      persia: {
        headline: 'Night Finds the Satraps on Their Bank',
        deck: 'The Macedonian attacked late in the day, and did not get across.',
        text: 'The herald of the Great King announces: the Macedonian Alexander attacked across the river Granicus in the last hours of daylight, and at dark the satraps still held the far bank and the ridge behind it. He will have to do it again in the morning, with fewer men.',
      },
    },
    history: {
      headline: 'Alexander Wins at the Granicus',
      deck: 'His first battle in Asia nearly kills him, and opens the coast.',
      text: 'Alexander sent one squadron into the river first, and then crossed at an angle with the Companions on the right. The Persian commanders rode at him in person: one cut through his helmet, and Cleitus the Black cut off the arm of another before it fell. When they were dead their cavalry broke. The Greeks in Persian pay, who had not moved, were surrounded and cut down. Sardis and the Greek cities of the coast opened their gates in the weeks after.',
      losses: 'Arrian counts 115 Macedonian dead, which is believed to be low, and for the Persians 1,000 horsemen and all but 2,000 of the hired Greeks. Diodorus says 12,000 Persian dead. They do not agree on the size of the Persian army either.',
    },
    pictures: {
      macedon: { file: 'granicus', caption: 'Alexander at the Granicus, on the white horse. An engraving by Auguste Trichon, 1866.' },
      persia: { file: 'granicus', caption: 'Alexander at the Granicus, on the white horse. An engraving by Auguste Trichon, 1866.' },
    },
  },
  'tyre-332bc': {
    place: 'Tyre, Phoenicia',
    wikipedia: 'https://en.wikipedia.org/wiki/Siege_of_Tyre_(332_BC)',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Tyre Has Fallen',
        deck: 'After seven months the wall came down on the side nobody was watching.',
        text: 'The herald of the Macedonians announces: King Alexander has taken Tyre. Rams carried on ships broke the wall on the south side, and the Hypaspists went in over gangways with the king among them. The fleets of Sidon and Cyprus forced both harbors at the same hour. King Azemilcus was found in the temple of Melqart and has been spared. The king will now make the sacrifice to Heracles that he asked leave to make in January.',
      },
      persia: {
        headline: 'Tyre Throws the Macedonian Back into the Sea',
        deck: 'His ships came with rams and gangways, and went away with neither.',
        text: 'The herald of the Tyrians announces: the Macedonian Alexander has made his assault on the city, by the mole and by sea, and it has failed. His rams were burned at the foot of the wall and his picked men drowned under it. The city thanks Melqart, and reminds the envoys from Carthage that their fleet has still not been seen.',
      },
    },
    onTime: {
      persia: {
        headline: 'The Sun Sets on the Walls of Tyre',
        deck: 'The Macedonian is still outside them.',
        text: 'The herald of the Tyrians announces: at dark the city was still ours, and the Macedonian Alexander was where he has been since January, which is outside it. He has a mole, and a fleet, and seven months fewer than he had.',
      },
    },
    history: {
      headline: 'Alexander Takes Tyre after Seven Months',
      deck: 'A road through the sea, a borrowed fleet, and a weak place in the wall.',
      text: 'Tyre stood on an island half a mile from the shore and refused to let Alexander in. He built a causeway toward it, and the Tyrians burned the towers on it. Then the ports of Phoenicia and the kings of Cyprus, whose ships had been the Persian fleet, came over to him with some 200 of them, and Tyre was shut in. Rams on ships found a weak stretch of wall on the south side. On a calm day in July he broke it down, sent in the Hypaspists and the brigade of Coenus over gangways, and forced both harbors at once. The Tyrians made a last stand at the shrine of Agenor.',
      losses: 'Arrian counts 8,000 Tyrians killed and about 30,000 sold, and 400 Macedonian dead in the whole siege, which nobody believes. Diodorus and Curtius add that 2,000 men were crucified along the shore.',
    },
    pictures: {
      macedon: { file: 'tyre-macedon', caption: 'Alexander and his siege works at Tyre. From a history of the world, 1881.' },
      persia: { file: 'tyre-tyre', caption: 'The walls of Tyre, and a fight between ships below them. Andre Castaigne, about 1898.' },
    },
  },
  'issus-333bc': {
    place: 'The river Pinarus, near Issus, Cilicia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Issus',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'The Great King Has Fled from Issus',
        deck: 'He left his chariot, his bow, his tent and his family.',
        text: 'The herald of the Macedonians announces: at the river Pinarus, near Issus, King Alexander has beaten the Great King in person. The Persian left wing broke at the first charge, and the Great King left the field in his chariot, and then on a horse. His mother, his wife and his children are in the king\'s care, and are to be treated as they were before. General Parmenion has gone to Damascus for the treasure.',
      },
      persia: {
        headline: 'The Macedonian Is Caught at Issus',
        deck: 'The Great King came down behind him, and held the only road.',
        text: 'The herald of the Great King announces: the Macedonian Alexander, who had marched into Syria to look for the Great King, found him behind him at Issus, between the mountains and the sea. He attacked across the river Pinarus and was thrown back from the stockade. The Great King did not leave his chariot.',
      },
    },
    onTime: {
      persia: {
        headline: 'Night Falls with the Great King across the Road',
        deck: 'The Macedonian did not break through, and has nowhere else to go.',
        text: 'The herald of the Great King announces: at dark the Great King still held the bank of the Pinarus, and the Macedonian Alexander was still on the wrong side of it. He has the sea on his left, the mountains on his right, and Syria behind him, where nobody is expecting him.',
      },
    },
    history: {
      headline: 'Alexander Beats Darius at Issus',
      deck: 'The Great King chose a field too narrow for his army, and ran from it.',
      text: 'Darius had come down behind Alexander and cut his road, but the plain by the Pinarus was a mile and a half wide, and most of the Persian army never reached the line. Alexander charged across the stream on the right with the Companions and broke the Persian left at once. In the middle the phalanx came apart on the steep bank, and the Greeks in Persian pay got into the gap, until Alexander turned on their side. By the sea the Persian cavalry crossed and pushed the Thessalians back. When Darius fled, it followed him. He left his family in the camp, and Alexander had them treated as royalty.',
      losses: 'Diodorus counts 450 Macedonian dead and Curtius 182, with 504 wounded. Every ancient writer gives about 100,000 Persian dead, which is more than may have been there.',
    },
    pictures: {
      macedon: { file: 'scouts-macedon', caption: 'Alexander rides at Darius. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It is thought to show this battle.' },
      persia: { file: 'gaugamela-persia', caption: 'Darius in his chariot. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It is thought to show this battle.' },
    },
  },
  'gates-330bc': {
    place: 'The Persian Gates, Persis',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Persian_Gate',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'The Persian Gates Are Open',
        deck: 'The king went over the mountain in the night, and came down behind the wall.',
        text: 'The herald of the Macedonians announces: King Alexander has taken the camp of Ariobarzanes, Satrap of Persis, from behind, having marched round the Persian Gates in one night by a shepherd\'s path. General Craterus took the wall from the front at the same hour. The shepherd has been paid thirty talents. The army marches for Persepolis tonight.',
      },
      persia: {
        headline: 'The Gates Hold a Second Time',
        deck: 'The Macedonian came over the mountain, and was beaten behind the wall as he was in front of it.',
        text: 'The herald of the Great King announces: Ariobarzanes, Satrap of Persis, was attacked at dawn from the mountain behind his camp and from the gorge in front of his wall, and has beaten both attacks. The treasure of Persepolis is where it has been for two hundred years.',
      },
    },
    onTime: {
      persia: {
        headline: 'Noon Finds the Satrap in His Camp',
        deck: 'The Macedonian\'s night march has brought him to the wrong side of a wall.',
        text: 'The herald of the Great King announces: the Macedonian Alexander came down from the mountain at dawn with men who had marched all night, and at noon Ariobarzanes, Satrap of Persis, still held his camp and his wall. The Macedonian has a cliff on each side of him and his supper on the far side of the Gates.',
      },
    },
    history: {
      headline: 'Alexander Turns the Persian Gates',
      deck: 'A wall that could not be taken from the front is taken from behind.',
      text: 'Ariobarzanes had walled the gorge on the short road to Persepolis, and beat off Alexander\'s first attack with boulders rolled from the heights. Alexander then left Craterus in front of the wall with orders to keep the campfires burning, and took the rest over the mountain by night, by a path that a shepherd or some prisoners showed him. At dawn he fell on the Persian camp; Craterus attacked the wall when he heard the trumpets. The Persians were caught between them. Alexander reached Persepolis before its treasury could be emptied.',
      losses: 'Nobody gives figures for the day. Arrian says that most of the Persians were cut down or fell from the cliffs as they ran.',
    },
    pictures: {
      macedon: { file: 'gates', caption: 'What the Persians sent down into the pass. From a life of Alexander by Jacob Abbott.' },
      persia: { file: 'gates', caption: 'What the Persians sent down into the pass. From a life of Alexander by Jacob Abbott.' },
    },
  },
  'hydaspes-326bc': {
    place: 'The Hydaspes, India',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Hydaspes',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Porus Is Beaten on the Hydaspes',
        deck: 'The king crossed in a storm, and the elephants did the rest to their own side.',
        text: 'The herald of the Macedonians announces: King Alexander crossed the Hydaspes by night and has beaten Porus, a king of the Indians, who had two hundred elephants. Porus fought until he was wounded, and has been given his kingdom back, having asked for it politely. The horses have been promised that there are no more elephants. The army does not believe it either.',
      },
      persia: {
        headline: 'The Macedonian Is Thrown Back on the River',
        deck: 'He crossed in the night with a third of his army, and found the elephants waiting.',
        text: 'The herald of King Porus announces: the king from the west who crossed the Hydaspes in the storm has been beaten on the east bank by King Porus and his elephants. His horses would not face them, and his foot could not get round them. He has a river in flood behind him and the rest of his army on the other side of it.',
      },
    },
    onTime: {
      persia: {
        headline: 'Porus Still Holds the Field',
        deck: 'The Macedonian has fought since morning with men who marched all night.',
        text: 'The herald of King Porus announces: at the middle of the afternoon King Porus was still on his elephant in the middle of his line, and the king from the west had not moved him. The Macedonians have not slept since the night before last. The elephants slept very well.',
      },
    },
    history: {
      headline: 'Alexander Beats Porus on the Hydaspes',
      deck: 'His last great battle, and the one his army remembered longest.',
      text: 'Porus held the far bank of a river in flood with elephants that no horse would swim toward. Alexander left Craterus opposite him, crossed seventeen miles upstream in a thunderstorm, and beat the force that Porus\'s son brought against him. Porus then turned his whole line. Alexander broke the Indian cavalry on both wings and drove it in among the elephants, which the phalanx pressed until they trampled their own side. Porus fought to the end and was taken wounded. Alexander gave him his kingdom back. Two months later, on the Hyphasis, the army refused to go further east.',
      losses: 'Arrian counts 310 Macedonian dead and nearly 23,000 Indians. Diodorus counts nearly 1,000 Macedonians, and 12,000 Indians killed with 9,000 taken.',
    },
    pictures: {
      macedon: { file: 'hydaspes-macedon', caption: 'The phalanx meets the elephants of Porus. Andre Castaigne, 1899.' },
      persia: { file: 'hydaspes-india', caption: 'One of the elephants of Porus, by an artist in Basel in 1550 who may never have seen one.' },
    },
  },
  'trebia-218bc': {
    place: 'The Trebia, near Placentia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Trebia',
    realWinner: 'persia',
    won: {
      macedon: {
        headline: 'The Legions Are in Placentia',
        deck: 'Consul Sempronius went through the middle of Hannibal to get there.',
        text: 'The herald of the Romans announces: by the river Trebia Consul Sempronius has led his legions through the army of Hannibal, in the snow, and into Placentia, where there are fires. The consul reports a battle that would have been a victory in better weather. Consul Scipio, who advised against it, is said to be making a good recovery.',
      },
      persia: {
        headline: 'A Consul Is Beaten in the Snow',
        deck: 'The Romans had not had breakfast.',
        text: 'The herald of Carthage announces: by the river Trebia, in the north of Italy, Hannibal has beaten the armies of both consuls in one morning. One of them was in bed. The Gauls of the country are coming to join him in great numbers, now that they can see how it is going.',
      },
    },
    onTime: {
      persia: {
        headline: 'Nobody Has Come to Placentia',
        deck: 'The road was closed by Hannibal, and then by the snow.',
        text: 'The herald of Carthage announces: the legions of Consul Sempronius tried all day to get past Hannibal to Placentia, and it is now dark. The people of Placentia have kept a light burning on the wall. So has Hannibal, on the road.',
      },
    },
    history: {
      headline: 'Hannibal Beats Sempronius on the Trebia',
      deck: 'A river, a snowstorm and an ambush.',
      text: 'At dawn, on about the shortest day of the year, Hannibal sent his Numidians over the Trebia to the Roman camp. Consul Sempronius sent his army out after them before it had eaten, through a river that came up to the chest. Hannibal\'s men had eaten by their fires. His horse, more than twice as many, drove off the horse on both Roman wings, and he had the elephants and light troops fall on the sides of the legions. Then his brother Mago came out of a stream bed behind them with two thousand picked men. Ten thousand Romans broke through the Celts in Hannibal\'s middle and marched to Placentia. Most of the others were killed at the river.',
      losses: 'Neither Polybius nor Livy gives a total. Ten thousand Romans on foot, and most of the horse, reached Placentia. Hannibal lost few men in the battle, most of them Celts, and many men and horses and nearly all his elephants to the cold after it.',
    },
    pictures: {
      macedon: { file: 'trebia', caption: 'Hannibal came over the Alps some weeks before. John Leech drew it about 1850, and was not there.' },
      persia: { file: 'trebia', caption: 'Hannibal came over the Alps some weeks before. John Leech drew it about 1850, and was not there.' },
    },
  },
  'trasimene-217bc': {
    place: 'Lake Trasimene, in Etruria',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Lake_Trasimene',
    realWinner: 'persia',
    won: {
      macedon: {
        headline: 'Hannibal Is Beaten at the Lake',
        deck: 'He had hidden behind every hill, and it was not enough.',
        text: 'The herald of the Romans announces: at Lake Trasimene Hannibal fell upon the army of Consul Flaminius out of the mist, from the front, the left and the rear, and has been beaten. The consul had been told by his horse, by a standard and by all his officers not to go. He wishes it to be known that he went.',
      },
      persia: {
        headline: 'A Consul and His Army Are Gone',
        deck: 'It took one morning.',
        text: 'The herald of Carthage announces: at Lake Trasimene, in Etruria, Hannibal has destroyed the army of Consul Flaminius on the road between the hills and the water. The allies of Rome who were taken have been sent home without a ransom, and told that he has come to fight the Romans, and not them.',
      },
    },
    onTime: {
      macedon: {
        headline: 'The Mist Lifts, and the Army Is Still There',
        deck: 'Three hours by the lake, and nobody could see a thing.',
        text: 'The herald of the Romans announces: the army of Consul Flaminius was attacked at Lake Trasimene this morning, in a mist, by enemies whom it could hear but not see. It stood where it was until the sun came through. Then it could see the enemy, and the road, and it has taken the road.',
      },
    },
    history: {
      headline: 'Hannibal Destroys Flaminius at Lake Trasimene',
      deck: 'An army was the bait, and an army was caught.',
      text: 'Hannibal marched past Consul Flaminius, burned the farms, and hid his whole army overnight on the hills along the north shore of Lake Trasimene. The consul followed him in at dawn without scouts, in a mist. When the head of the column came to Hannibal\'s hill he attacked everywhere at once. The Romans fought where they stood, for nearly three hours. Flaminius was killed by horsemen of the Celts. Many of his men went into the lake up to their necks. Six thousand in the van broke through, and were surrounded the next day.',
      losses: '15,000 Romans were killed, says Livy, who follows Fabius, a senator of that time; Polybius has as many again taken. Hannibal lost 1,500 men (Polybius) or 2,500 (Livy), most of them Celts.',
    },
    pictures: {
      macedon: { file: 'trasimene', caption: 'The Romans on the shore road, and Hannibal\'s army in rows on the hills above them. From a Polybius printed in Paris in the 1720s.' },
      persia: { file: 'trasimene', caption: 'The Romans on the shore road, and Hannibal\'s army in rows on the hills above them. From a Polybius printed in Paris in the 1720s.' },
    },
  },
  'cannae-216bc': {
    place: 'Cannae, Apulia',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Cannae',
    realWinner: 'persia',
    won: {
      macedon: {
        headline: 'Hannibal Is Broken at Cannae',
        deck: 'Consul Varro went straight through the middle, as he said he would.',
        text: 'The herald of the Romans announces: near Cannae, by the river Aufidus, the eight legions have broken the army of Hannibal in its middle and have taken his standard. Consul Varro was in command that day. Consul Paullus, who was in command on the days before and after, sends his congratulations, and would like it known that he was there as well.',
      },
      persia: {
        headline: 'The Largest Army of Rome Is Gone',
        deck: 'It followed Hannibal into the middle of his own.',
        text: 'The herald of Carthage announces: near Cannae, by the river Aufidus, Hannibal has surrounded an army almost twice as large as his own. His brother Mago is on his way home with the news. The council is asked to send men and money. One member of it has asked why somebody who wins so much needs so much help.',
      },
    },
    onTime: {
      persia: {
        headline: 'The Legions Did Not Get Through',
        deck: 'They went into the middle, and the middle closed behind them.',
        text: 'The herald of Carthage announces: near Cannae, by the river Aufidus, the legions of Rome fought all day to reach the standard of Hannibal, and at evening it was still where he had put it. Some Romans have got away to Canusium and Venusia. Hannibal has asked for a day to think.',
      },
    },
    history: {
      headline: 'Hannibal Surrounds the Romans at Cannae',
      deck: 'The worst day that Rome had known.',
      text: "At Cannae, in Apulia, the Romans drew up their legions deeper than they were wide, to break Hannibal's middle by weight. He put his Celts and Spaniards there, pushed forward in a crescent, and the Libyans on each side of them and behind. The crescent was driven in until it bent the other way. The legions crowded after it, and the Libyans turned inward on both sides of them. Hasdrubal's horsemen, who had ridden down the Roman horse by the river, went round behind the armies, scattered the allied horse, and struck the legions from behind. Surrounded, and too close together to use their arms, the Romans were killed until evening. Consul Paullus fell. Consul Varro escaped. Much of the south of Italy went over to Hannibal, and Rome did not make peace.",
      losses: 'Romans: about 70,000 killed and 10,000 taken (Polybius); 45,500 foot and 2,700 horse killed (Livy). Hannibal: about 5,700 (Polybius) or 8,000 (Livy).',
    },
    pictures: {
      macedon: { file: 'cannae-rome', caption: 'Consul Varro as a boy. His enemies said that he had carried meat for his father, a butcher. John Leech, about 1850.' },
      persia: { file: 'cannae-carthage', caption: 'Consul Paullus, wounded, is offered a horse and will not take it. John Trumbull, 1773.' },
    },
  },
  'syracuse-213bc': {
    place: 'Syracuse, in Sicily',
    wikipedia: 'https://en.wikipedia.org/wiki/Siege_of_Syracuse',
    realWinner: 'persia',
    won: {
      macedon: {
        headline: 'Syracuse Is Taken in a Day',
        deck: 'The engines were very good, but there were not enough of them.',
        text: 'The herald of the Romans announces: Marcellus has broken into Syracuse by land and by sea, and the city is Roman again. Anybody who finds an old man drawing in the sand is to be polite to him and to call an officer. The Harps that are left will be taken apart, and will be warships again.',
      },
      persia: {
        headline: 'One Old Man Beats a Fleet and an Army',
        deck: 'He would like to get back to his work now.',
        text: 'The herald of the Syracusans announces: the Romans came with sixty warships and a whole army, and have gone away again. Some of the warships were lifted out of the water first. General Epicydes thanks the citizens, the wall guards and Archimedes, and asks for the loan of any timber, rope and lead that people have at home.',
      },
    },
    onTime: {
      persia: {
        headline: 'The Walls Have Held',
        deck: 'Marcellus has begun to dig a ditch.',
        text: 'The herald of the Syracusans announces: the Romans have stopped for the night, and a good many of them have stopped altogether. They have been seen to run from a piece of rope. The market is open as usual tomorrow.',
      },
    },
    history: {
      headline: 'Archimedes Drives the Romans From Syracuse',
      deck: 'After this they tried hunger, and it took more than a year.',
      text: 'Appius Claudius attacked the gate called the Hexapylon by land, and Marcellus the sea wall of Achradina with sixty quinqueremes, some of them lashed together in pairs with ladders on them. Archimedes had engines for every distance. They threw stones and lead at the ships far off and close in, and iron hands swung out over the wall, lifted ships by the prow and dropped them. The Romans gave up, and shut the city in. In 212 BC they climbed a low piece of the wall at night, during a feast, and took the rest of it piece by piece. Archimedes was killed by a soldier, against orders.',
      losses: 'Nobody gives a number for the assault. The siege after it cost both sides far more: the army that Carthage sent to help was destroyed by a plague in its camp.',
    },
    pictures: {
      macedon: { file: 'syracuse', caption: 'The engines on the sea wall take hold of the Roman ships. An engraving of about 1700.' },
      persia: { file: 'syracuse', caption: 'The engines on the sea wall take hold of the Roman ships. An engraving of about 1700.' },
    },
  },
  'metaurus-207bc': {
    place: 'The river Metaurus, in Umbria',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Metaurus',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'The Second Hannibal Is Stopped',
        deck: 'There were two consuls where there should have been one.',
        text: 'The herald of the Romans announces: on the river Metaurus the consuls Livius and Nero have beaten the army that Hasdrubal brought over the Alps, and the two brothers will not meet. Nero has already gone back to his camp in the south, where, as far as Hannibal knows, he has been the whole time. The Senate asks everybody not to mention it.',
      },
      persia: {
        headline: 'Hasdrubal Beats Two Consuls at Once',
        deck: 'One of them was supposed to be somewhere else.',
        text: 'The herald of Carthage announces: on the river Metaurus Hasdrubal, son of Hamilcar, has beaten Livius, whom he expected, and Nero, whom he did not. There is now nobody between him and his brother but some farmers, and a camp in the south with a great many fires in it and no consul.',
      },
    },
    onTime: {
      persia: {
        headline: 'Hasdrubal Still Has His Camp',
        deck: 'Consul Nero has a long walk home.',
        text: 'The herald of Carthage announces: the consuls attacked Hasdrubal on the Metaurus all day, and he is where he was this morning, except that he is awake. Consul Nero has to be back in the south before Hannibal misses him, and has been seen looking at the sun.',
      },
    },
    history: {
      headline: 'Nero Marches the Length of Italy and Beats Hasdrubal',
      deck: 'Hannibal had been waiting for that army for eleven years.',
      text: 'The Romans caught the letter that told Hannibal where to meet his brother. Consul Nero left his camp facing Hannibal by night with 7,000 men, marched some 250 miles in about a week, and joined Consul Livius without Hasdrubal seeing it. Hasdrubal heard two trumpets, understood, and tried to get away over the Metaurus in the dark. On the day Nero could not get at the Gauls in front of him, and took his men round behind the Roman army to the other end. That broke Hasdrubal\'s line. He rode into the Romans and was killed. Nero was back in the south six days later, and had his head thrown in front of Hannibal\'s outposts.',
      losses: 'Hasdrubal lost 10,000 men killed and the Romans 2,000, says Polybius. Livy has 56,000 and 8,000, about as many as at Cannae the other way round, which is likely why.',
    },
    pictures: {
      macedon: { file: 'metaurus', caption: 'Probably the Metaurus, by Paolo Uccello. He gave both sides the armor of his own day, the 1400s.' },
      persia: { file: 'metaurus', caption: 'Probably the Metaurus, by Paolo Uccello. He gave both sides the armor of his own day, the 1400s.' },
    },
  },
  'ilipa-206bc': {
    place: 'Ilipa, Spain',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Ilipa',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Carthage Has Lost Spain',
        deck: 'General Scipio moved his army about in the night and told nobody.',
        text: 'The herald of the Romans announces: near Ilipa, in the south of Spain, Publius Cornelius Scipio has beaten the larger army of Hasdrubal son of Gesco. The Spanish allies in the middle of the line are praised for standing where they were told. The men had breakfast first. Other generals are asked to take note of it.',
      },
      persia: {
        headline: 'The Romans Are Going Home From Spain',
        deck: 'General Hasdrubal was ready for everything but the hour.',
        text: 'The herald of Carthage announces: near Ilipa, in the south of Spain, Hasdrubal son of Gesco has broken the army of General Scipio, who had changed his line round in the night and is now said to wish he had left it alone. The silver of Spain will go on coming to Carthage. So will the Spaniards.',
      },
    },
    onTime: {
      persia: {
        headline: 'Rain Stops the Romans',
        deck: 'The camp of General Hasdrubal is still his, and very wet.',
        text: 'The herald of Carthage announces: the Romans came up to the camp of General Hasdrubal near Ilipa, and there it began to rain as nobody has seen it rain in Spain. They have gone back to their own camp. An offering will be made to the god concerned, as soon as it is known which one it was.',
      },
    },
    history: {
      headline: 'Scipio Beats Hasdrubal at Ilipa',
      deck: 'The end of Carthage in Spain, twelve years after Hannibal set out from it.',
      text: 'For days the two armies had lined up late in the morning, the best men of each in the middle, and gone home without fighting. Then Scipio fed his men before daylight, came out at sunrise, and had his Romans on the wings and his Spaniards in the middle. Hasdrubal\'s men had not eaten. Scipio\'s Spaniards came on slowly and stopped short of the Libyans, who could neither fight nor leave, while the Romans broke the Spanish allies on both of Hasdrubal\'s wings. The elephants ran among friend and foe. A great storm saved the camp. Hasdrubal\'s allies left him that night. He marched for the sea with the Romans after him, and got away by ship with few of his men.',
      losses: 'Neither Polybius nor Livy gives any figure for the battle. Livy says that about 6,000 men, many of them without arms, were left with Hasdrubal at the end of the retreat.',
    },
    pictures: {
      macedon: { file: 'ilipa', caption: 'General Scipio in Spain, three years earlier: he gives a prisoner back to the man she is to marry. John Leech, about 1850.' },
      persia: { file: 'ilipa', caption: 'General Scipio in Spain, three years earlier: he gives a prisoner back to the man she is to marry. John Leech, about 1850.' },
    },
  },
  'dyrrhachium-48bc': {
    place: 'Dyrrhachium, on the Adriatic',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Dyrrhachium_(48_BC)',
    realWinner: 'persia',
    won: {
      macedon: {
        headline: 'Pompey Still Inside',
        deck: 'Army of fifty thousand unable to leave.',
        text: 'Pompey the Great has tried to get out of the ring that Caesar has dug around him, and is back where he was this morning. Caesar had half as many men, and no bread. He asks for grain, and for the names of two Gauls. The senators who are with Pompey have complained about the view.',
      },
      persia: {
        headline: 'Pompey Out',
        deck: 'Caesar seen running, or near people who were.',
        text: 'Pompey the Great has broken out by the sea, and his men have hailed him as victorious general. Caesar took hold of a standard to stop his soldiers, and was left holding it. Labienus, who used to work for him, says that he always knew it. The houses near the Forum are going fast.',
      },
    },
    onTime: {
      macedon: {
        headline: 'The Ring Holds',
        deck: 'Last piece of wall to be finished tomorrow.',
        text: 'Pompey has tried all day to get past the Ninth Legion on the shore, and has been stopped. Caesar regrets that one piece of wall was not ready. It was on the list. His soldiers would like it to be known that bread can be made of roots, and that they will make it of bark if they have to.',
      },
    },
    history: {
      headline: 'Pompey Breaks Out at Dyrrhachium',
      deck: 'The only great battle that Caesar lost to another Roman.',
      text: 'In 48 BC Caesar shut Pompey in against the coast of what is now Albania, with seventeen miles of ditch and rampart, though Pompey had twice as many men. In July two Gauls went over to Pompey and told him that the line was not finished at the shore. He attacked there at dawn with sixty cohorts, and with light troops from boats, and broke through the Ninth Legion. Mark Antony stopped him. Later that day Caesar tried to take an old camp with one legion of Pompey in it. His right wing lost its way, Pompey came, and the whole army ran. Pompey did not follow. He thought that it might be a trap.',
      losses: 'Caesar lost 960 soldiers, 32 officers and 32 standards. Most of them died in the ditches, trampled by others who were running away. Labienus had the prisoners put to death in front of the army. Caesar marched off in the night, and a month later the two met again at Pharsalus.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'Legionaries with their eagle, ten years earlier. Drawn for this game.' },
      persia: { file: 'pompey-victory', caption: 'Legionaries with their eagle. Only the shields show whose they are. Drawn for this game.' },
    },
  },
  'pharsalus-48bc': {
    place: 'Pharsalus, in Thessaly',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Pharsalus',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Caesar Beats Pompey',
        deck: 'Dinner was already on the table.',
        text: 'Caesar has beaten an army twice the size of his own on the plain of Pharsalus. Seven thousand horsemen rode around his right wing and met six cohorts who had not been mentioned. In the camp of Pompey the tables were laid and the tents hung with ivy. The elections in Rome will go ahead with fewer candidates.',
      },
      persia: {
        headline: 'Pompey Saves the Republic',
        deck: 'Three men claim the post of high priest.',
        text: 'Pompey the Great has beaten Caesar at Pharsalus, a month earlier than he would have liked. The former consuls in his camp say that it was their idea. Domitius, Scipio and Lentulus have each been promised the priesthood of Caesar, and have stopped speaking to each other.',
      },
    },
    onTime: {
      persia: {
        headline: 'Pompey Still on His Hill',
        deck: 'Caesar still hungry.',
        text: 'Caesar attacked Pompey on the plain of Pharsalus from the morning until the evening, and did not get into his camp. Pompey says that this is what he had in mind all along. He would be grateful if everybody would now let him get on with waiting.',
      },
    },
    history: {
      headline: 'Caesar Wins at Pharsalus',
      deck: 'The battle that decided who would rule Rome.',
      text: 'On August 9, 48 BC, Pompey came down from his hill and offered battle, because the senators in his camp would not wait any longer. He had about twice as many soldiers as Caesar and seven times as many horsemen, whom he put all on his left. Caesar saw it, took six cohorts from his third line, and hid them behind his right as a fourth. When the horsemen had driven off his own and came around the end of the line, the six cohorts ran at them, and they fled. The cohorts then came in behind the line of Pompey, while the third line attacked from the front. Pompey left the field before it was over. By noon Caesar was in his camp.',
      losses: 'Caesar says that he lost 200 soldiers and 30 centurions, and that 15,000 of the others were killed and more than 24,000 taken. Asinius Pollio, who was there, counted 6,000 soldiers among the dead, and says that the rest were servants. Caesar pardoned nearly everybody who asked for it. Pompey fled to Egypt and was murdered as he landed.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'Legionaries with their eagle, ten years earlier. Drawn for this game.' },
      persia: { file: 'pompey-victory', caption: 'Legionaries with their eagle. Only the shields show whose they are. Drawn for this game.' },
    },
  },
  'thapsus-46bc': {
    place: 'Thapsus, in Africa',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Thapsus',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Scipio Loses in Africa',
        deck: 'Old saying to be looked into.',
        text: 'Caesar has beaten Scipio near Thapsus before his camp had gates. The battle was begun by a trumpeter, and Caesar would like a word with him. Sixty-four elephants have changed hands. The other Scipio, who was riding in front for luck, has asked whether he can go home now.',
      },
      persia: {
        headline: 'Scipio Wins in Africa',
        deck: 'Third of the name to do so.',
        text: 'Scipio has beaten Caesar near Thapsus, with a camp that was only half built. He says that it is in the family. King Juba says that it was the elephants, and that they were his, and so is the purple cloak. Cato has sent a letter from Utica, in which he tells them not to do it again.',
      },
    },
    onTime: {
      persia: {
        headline: 'Camp Finished',
        deck: 'Gates in by sunset.',
        text: 'Scipio has held his camp beside the lagoon all day, and has now put in the gates. Caesar is shut in between the sea, a lagoon, and a town that is not his. Scipio has asked for it to be remembered who said that this could not go wrong.',
      },
    },
    history: {
      headline: 'Caesar Wins at Thapsus',
      deck: 'The elephants went the wrong way.',
      text: 'In April 46 BC Caesar besieged Thapsus, a town on the coast of what is now Tunisia, to make the friends of Pompey fight. Metellus Scipio marched around a lagoon by night to shut him in, and was still building his camp when Caesar came. His elephants stood on both wings. The slings and arrows drove them back into their own line and the open gates, and the soldiers of Caesar, who had attacked before he told them to, went in after them. King Juba of Numidia watched it and fled. The camps of all three generals were taken that day.',
      losses: 'The book on the African War counts fifty of Caesar\'s men missing and ten thousand of the others dead. Many of those had laid down their arms and were killed all the same, while Caesar called to his soldiers to stop. Cato killed himself at Utica a few days later. Scipio, Juba and Afranius were all dead within weeks.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'Legionaries with their eagle, ten years earlier. Drawn for this game.' },
      persia: { file: 'pompey-victory', caption: 'Legionaries with their eagle. Only the shields show whose they are. Drawn for this game.' },
    },
  },
  'munda-45bc': {
    place: 'Munda, in Spain',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Munda',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Caesar Wins the Last One',
        deck: 'Ran up the hill himself.',
        text: 'Caesar has beaten the sons of Pompey at Munda, uphill. At one time he took a shield and went on alone, and his officers had to follow him, for shame. King Bogud of Mauretania had the idea of riding around to the camp. He had not told anybody. There is nobody left to fight.',
      },
      persia: {
        headline: 'Caesar Stopped at Munda',
        deck: 'Boys, he called them.',
        text: 'The son of Pompey the Great has beaten Caesar at Munda, from the top of a hill, as his father would have liked. Caesar had asked his soldiers whether they meant to hand him over to boys. Gnaeus Pompey is about thirty. Labienus says that he always knew it, and this time he did.',
      },
    },
    onTime: {
      persia: {
        headline: 'Nobody Comes Down the Hill',
        deck: 'Caesar still at the bottom of it.',
        text: 'The army of Gnaeus Pompey has stood on its slope before Munda all day, and is standing there tonight. Caesar sent his legions through a bog and up at it, more than once. His soldiers had been told that this would be the last battle. They have asked which one he meant.',
      },
    },
    history: {
      headline: 'Caesar Wins at Munda',
      deck: 'The last battle of the war, and the closest.',
      text: 'On March 17, 45 BC, the sons of Pompey stood with thirteen legions on a slope in front of Munda, in the south of Spain. Caesar had eight legions and more horsemen, and had to come uphill. For most of the day nobody gave way, and Caesar himself went into the front rank to hold his men. The Tenth, on his right, pushed hard. Then, as Dio tells it, King Bogud rode for the camp of Pompey, Labienus turned back to stop him, and the line took that for a flight, and broke. The Spanish War gives the credit to the Tenth and the horsemen, and leaves the king out.',
      losses: 'Some thirty thousand of the army of Pompey were killed, and Labienus with them, and a thousand of Caesar\'s. He had often fought for victory, he said afterward, but now for the first time for his life. Gnaeus Pompey was caught and killed some weeks later. Caesar himself was murdered in Rome on March 15 of the next year.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'Legionaries with their eagle, ten years earlier. Drawn for this game.' },
      persia: { file: 'pompey-victory', caption: 'Legionaries with their eagle. Only the shields show whose they are. Drawn for this game.' },
    },
  },
  'vosges-58bc': {
    place: 'Below the Vosges, in Alsace',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Vosges_(58_BC)',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Friend of the Roman People Leaves Gaul',
        deck: 'By boat.',
        text: 'Governor Caesar reports that King Ariovistus has accepted his request to go home. The king had wished to wait for the new moon, and was not given the time. Publius Crassus, a young man on a horse, is said to have sent in the third line without orders. He will not be punished. It worked.',
      },
      persia: {
        headline: 'King Ariovistus to Stay',
        deck: 'Says that he was invited.',
        text: 'The governor of the Roman province walked up to the wagons of the Germans with six legions this morning, and has gone away with fewer. King Ariovistus remains a Friend of the Roman People, and has the paper to prove it. Letters of thanks are expected from several senators, who would rather not be named.',
      },
    },
    onTime: {
      persia: {
        headline: 'Wagons Still There at Nightfall',
        deck: 'New moon in a few days.',
        text: 'The Romans came up to the camp of King Ariovistus, fought until it was dark, and did not get in. The king will see them again after the new moon. They have had no grain for a week, and are not expected to enjoy the wait.',
      },
    },
    history: {
      headline: 'Caesar Drives Ariovistus over the Rhine',
      deck: 'The second war of one summer.',
      text: 'In 58 BC the Gauls asked Caesar to help them against Ariovistus, a king whom some of them had hired years before, and who had settled on their land with his Germans. Talks failed. Ariovistus marched past Caesar, cut off his grain, and would not fight: prisoners said that the women who cast the lots had warned him not to before the new moon. So Caesar drew up six legions in three lines and walked up to his camp. The Germans formed up people by people before their wagons, and charged so fast that there was no time to throw a javelin. The Roman right, under Caesar, broke through. The left was nearly beaten when young Publius Crassus sent in the third line. The Germans ran for the Rhine.',
      losses: 'Caesar does not count the dead of either side. Plutarch has heard of 80,000 Germans, which is hard to believe. The Roman horsemen followed those who ran all the way to the Rhine and killed nearly everybody they caught, women and children too. Both wives of Ariovistus died, and one of his daughters. He himself got across, and is not heard of again.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'The legions before the wagons of the Helvetii, earlier the same summer. Drawn for this game.' },
      persia: { file: 'gaul-victory', caption: 'Gauls after a battle, with a horn and a boar. Nobody has drawn the Germans yet.' },
    },
  },
  'sabis-57bc': {
    place: 'The Sabis, in the country of the Nervii',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_the_Sabis',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Caesar Has Not Been Surprised',
        deck: 'He was digging at the time.',
        text: 'Governor Gaius Julius Caesar informs the Senate that he has beaten the Nervii by the river Sabis. They came out of a wood while his men were building a camp. He asks that nobody call it a surprise. He took part in the battle himself, with a shield, and wishes it to be known that he will give the shield back. The Senate has voted fifteen days of thanksgiving, which is more than anybody has had before.',
      },
      persia: {
        headline: 'The Nervii Have the Camp and the Carts',
        deck: 'Forty jars of wine were poured into the river.',
        text: 'The horsemen of the Treveri have come home and told everybody that Governor Caesar is beaten, and has lost his camp and all his baggage. For once they had it right. Chief Boduognatus says that the woods did most of it. The ditch that the Romans dug is a good one, and the Nervii will keep it.',
      },
    },
    onTime: {
      macedon: {
        headline: 'All Eight Legions Are on the Hill',
        deck: 'The camp has been finished.',
        text: 'Governor Gaius Julius Caesar informs the Senate that the Nervii came up a hill at him while he was building a camp, and that he held it until his last two legions arrived. The camp now has all of its wall. The horsemen of the Treveri, who had told everybody that he was beaten, are asked to go round again.',
      },
    },
    history: {
      headline: 'Caesar Beats the Nervii at the Sabis',
      deck: 'They came out of the woods while his legions were digging.',
      text: 'In his second year in Gaul Caesar marched against the Belgae in the north. By a river called the Sabis six legions were building a camp when the Nervii, the Atrebates and the Viromandui came out of the woods on the other side, all at once. There was no time even for helmets. On the left the Ninth and Tenth Legions drove the Atrebates back over the river, and in the middle the Viromandui were beaten too. That left the camp open. The Nervii took it, and closed round the Twelfth and the Seventh. Caesar took a shield from one of his men and went to the front. Then the two legions behind the baggage arrived, and the Tenth came back from the other side. The Nervii fought on until hardly any were left.',
      losses: 'Caesar does not say how many of his own men he lost. The old men of the Nervii told him that of 60,000 fighting men not quite 500 could still carry weapons, and of 600 in their council three were left. Three years later they besieged a Roman camp, so there must have been more. He let those who gave in keep their land.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'The legions before the wagons of the Helvetii, a year earlier. Drawn for this game.' },
      persia: { file: 'gaul-victory', caption: 'Gauls after a battle, with a horn and a boar. Drawn for this game.' },
    },
  },
  'wintercamp-54bc': {
    place: 'The country of the Nervii, in the north of Gaul',
    wikipedia: "https://en.wikipedia.org/wiki/Ambiorix's_revolt",
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Winter Camp Still There',
        deck: 'Roofs are not.',
        text: 'The legion of Quintus Cicero has held its winter quarters against some forty thousand visitors. Two centurions, Titus Pullo and Lucius Vorenus, went out over the rampart to find out which of them was the better man. They have both come back, and are still looking into it. Straw is wanted, in any quantity, at once.',
      },
      persia: {
        headline: 'Another Camp Gone',
        deck: 'Ambiorix had offered to help them leave.',
        text: 'The camp of Quintus Cicero has fallen to the Nervii and their friends, after a week and a strong wind. King Ambiorix says that he had begged the Romans to go home while there was time, and that it hurts him not to be believed. He is on his way to see the legion of Labienus, as a friend.',
      },
    },
    onTime: {
      macedon: {
        headline: 'Cicero Holds Out until Dark',
        deck: 'He has been told to go to bed.',
        text: 'The seventh day of the attack on the winter camp is over, and the Gauls are on the wrong side of the rampart. Quintus Cicero, who is ill, has not slept for a week. His soldiers have taken him to his hut, and then to another one, since his own has burned down.',
      },
    },
    history: {
      headline: "Caesar Saves Cicero's Camp",
      deck: 'One legion held out against the Nervii for more than a week.',
      text: 'In the autumn of 54 BC Ambiorix, a king of the Eburones, talked a Roman force of fifteen cohorts out of its winter camp and destroyed it on the road. Then he brought the Nervii and the Aduatuci against the camp of Quintus Cicero, the brother of the orator. Cicero refused to leave. On the seventh day, in a strong wind, the Gauls set the straw roofs on fire and attacked from all sides, and were thrown back. A slave got through to Caesar with a letter, and Caesar came with two small legions. The Gauls left the siege to meet him. He pretended to be afraid until they had come right up to his camp, and then came out of all its gates at once. That afternoon he was with Cicero.',
      losses: 'Caesar does not say how many were killed on either side. When he had the legion of Cicero drawn up, not one man in ten was without a wound. The messengers whom the Gauls had caught had been tortured to death in sight of the camp. In the next two years Caesar had the land of the Eburones burned and its people killed, and they are hardly heard of again.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'The legions before the wagons of the Helvetii, four years earlier. Drawn for this game.' },
      persia: { file: 'gaul-victory', caption: 'Gauls after a battle, with a horn and a boar. Drawn for this game.' },
    },
  },
  'gergovia-52bc': {
    place: 'Gergovia, in the country of the Arverni',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Gergovia',
    realWinner: 'persia',
    won: {
      macedon: {
        headline: 'Gergovia Taken by Mules',
        deck: 'They were wearing helmets at the time.',
        text: 'Governor Gaius Julius Caesar informs the Senate that he has taken Gergovia, the town of Vercingetorix. While the whole army of the Gauls was away defending a hill against two thousand mules, his legions climbed the mountain and went in over the wall. The centurion Lucius Fabius was first, and has asked three times where to go for the reward. The mules have been given extra barley.',
      },
      persia: {
        headline: 'Caesar Beaten at Gergovia',
        deck: 'He says that his soldiers were too brave.',
        text: 'Caesar has been thrown down the mountain of Gergovia by Vercingetorix and the peoples of Gaul. It is the first time that it has happened to him in person. His cavalry turned out to be mules. King Teutomatus of the Nitiobriges fought from the start, and would be glad if whoever has his shirt would bring it back. The ladies of the town have most of their silver again.',
      },
    },
    onTime: {
      persia: {
        headline: 'Gergovia Still Stands',
        deck: 'So does Caesar, at the bottom.',
        text: 'The Romans have climbed the mountain of Gergovia, and have climbed down again. The town is where it was. Caesar has formed up his legions on the plain and is waiting for Vercingetorix to come down and fight. Vercingetorix has sent word that he can see very well from where he is.',
      },
    },
    history: {
      headline: 'Vercingetorix Beats Caesar at Gergovia',
      deck: 'The legions ran on to the wall of the town, and the Gauls came back.',
      text: 'In 52 BC nearly all of Gaul rose against Caesar, led by Vercingetorix. Caesar followed him to Gergovia, on a high flat mountain, with six legions. He dressed his mule drivers as cavalry and sent them toward a hill in the west, and the Gauls hurried off to defend it. Then his legions climbed the mountain, crossed a stone wall and took three camps. Caesar says that he had the recall sounded, and that only the Tenth heard it. The others ran on to the gates. The Gauls came back from the hill, first on horseback and then on foot, and the Romans took their own allies, the Aedui, for more of them. They were driven down with heavy losses, until the Tenth and the Thirteenth stopped the pursuit.',
      losses: 'Caesar lost nearly 700 soldiers and 46 centurions, among them Lucius Fabius, who had been first over the wall, and Marcus Petronius, who held a gate alone so that his men could get away. He does not say what the Aedui or the Gauls lost. A few days later he left, and soon the Aedui joined the rising.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'The legions before the wagons of the Helvetii, six years earlier. Drawn for this game.' },
      persia: { file: 'gaul-victory', caption: 'Gauls after a battle, with a horn and a boar. Drawn for this game.' },
    },
  },
  'alesia-52bc': {
    place: 'Alesia, in the country of the Mandubii',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Alesia',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Caesar Wins Siege from Inside',
        deck: 'He was outside as well.',
        text: 'Governor Gaius Julius Caesar informs the Senate that he has besieged Alesia and been besieged there, and has won both. The Gauls attacked him from the hill, from the plain and from the town on the same afternoon. He was everywhere, and could be seen everywhere, on account of the cloak. A full description of the ditches is on the next eleven pages.',
      },
      persia: {
        headline: 'Alesia Is Free',
        deck: 'Its army asks for lunch.',
        text: 'The peoples of Gaul have broken through the works of Caesar and met in the middle. Vercassivellaunus, who had walked all night and slept until noon, led the attack down the hill. His cousin Vercingetorix embraced him, and then asked whether he had brought anything to eat. Twenty-five miles of excellent ditch are for sale, and would suit a farmer.',
      },
    },
    onTime: {
      macedon: {
        headline: 'Both Lines Hold',
        deck: 'Relief army was not able to come in.',
        text: 'The sun has gone down over Alesia, and Caesar is still between his two ditches, where he was at noon. The army in the plain has begun to pack. Mark Antony, who held the gate, says that the lilies did very well this year.',
      },
    },
    history: {
      headline: 'Vercingetorix Gives Himself Up',
      deck: 'All of Gaul came to free him, and could not get in.',
      text: 'In 52 BC Caesar shut Vercingetorix and his army in Alesia behind a line of ditches, traps and towers, and dug a second line against the army that all of Gaul sent to free him. After two attacks in the plain had failed, Vercassivellaunus led picked men around a hill in the night and fell on the weakest of the Roman camps at noon, while Vercingetorix attacked from the town. Caesar sent Labienus and then came himself with his last cohorts, and his horsemen rode around the works and came up behind the Gauls. The next day Vercingetorix gave himself up. There was more fighting for a year, but the war was decided.',
      losses: 'Caesar does not say how many were killed on either side. He writes that few got back to their camp of those who had come over the hill, and that 74 standards were brought in. Every one of his soldiers got a prisoner. The people of Alesia, who had been sent out between the lines with their children, were let through by neither side, and Cassius Dio says that they died there.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'The legions before the wagons of the Helvetii, six years earlier. Drawn for this game.' },
      persia: { file: 'gaul-victory', caption: 'Gauls after a battle, with a horn and a boar. Drawn for this game.' },
    },
  },
  'bibracte-58bc': {
    place: 'Bibracte, in the country of the Aedui',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Bibracte',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Caesar Has Protected Gaul',
        deck: 'The Helvetii are to go home, and rebuild it.',
        text: 'Governor Gaius Julius Caesar informs the Senate that near Bibracte he has defended the province against the Helvetii, who had left it. They attacked him up a hill, where he had been waiting for them. He took their wagons after dark. Governor Caesar regrets the necessity. He adds that there are some Germans a little farther on, and that he does not like the look of them either.',
      },
      persia: {
        headline: 'The Helvetii Are on Their Way Again',
        deck: 'Governor Caesar has turned back to look for grain.',
        text: 'It is told in every village of the Aedui that the Helvetii have beaten the new Roman governor near Bibracte, and have gone on to the west with all their wagons. Chief Divico says that this makes two. The governor was last seen on foot. He had sent his horse away before the battle, and it has not come back.',
      },
    },
    onTime: {
      persia: {
        headline: 'Caesar Did Not Reach the Wagons',
        deck: 'It got dark, and the Helvetii left.',
        text: 'It is told in every village of the Aedui that the legions fought the Helvetii until nobody could see, and that the wagons were gone in the morning. Governor Caesar has written to the Senate that the enemy was driven from the field. The ruts go west, and are very deep.',
      },
    },
    history: {
      headline: 'Caesar Beats the Helvetii near Bibracte',
      deck: 'It went on until late in the night, at the wagons.',
      text: 'The Helvetii, a people of what is now Switzerland, had set out for the west of Gaul with their families. Caesar followed them for two weeks. When he turned aside to Bibracte for grain, they turned as well and attacked him. He drew up four old legions on a hillside and two new ones on the top. The Helvetii came up in close order, and the Romans\' javelins pinned their shields together. They were pushed back to a hill of their own. Then the Boii and the Tulingi, some fifteen thousand men, came at the Romans\' right, and Caesar\'s third line turned to meet them while the first two fought on. It ended at the ring of wagons, long after dark. Caesar sent those who were left home again.',
      losses: 'Caesar does not say how many of his own men he lost, only that he needed three days for the wounded and the dead. Of 368,000 people who had set out, he says, 110,000 went home. Many historians think that the first number is far too high. Plutarch says that women and children fought at the wagons too, and were killed there.',
    },
    pictures: {
      macedon: { file: 'caesar-victory', caption: 'The legions before the wagons of the Helvetii. Drawn for this game.' },
      persia: { file: 'gaul-victory', caption: 'The Helvetii after the battle, with a horn and a boar. Drawn for this game.' },
    },
  },
  'zama-202bc': {
    place: 'Zama, Africa',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Zama',
    realWinner: 'macedon',
    won: {
      macedon: {
        headline: 'Hannibal Is Beaten',
        deck: 'After seventeen years of war it took General Scipio a day.',
        text: 'The herald of the Romans announces: Publius Cornelius Scipio has beaten Hannibal in Africa, five days from Carthage. The soldiers of the Fifth and Sixth Legions, who were at Cannae and have not been allowed home since, wish it to be known that they were at this one too. The elephants were shown the way out. The Senate will offer terms, and does not expect to be argued with.',
      },
      persia: {
        headline: 'Hannibal Has Beaten the Romans Again',
        deck: 'General Scipio had learned everything from him but the last lesson.',
        text: 'The herald of Carthage announces: Hannibal, who was never beaten in Italy, has not been beaten in Africa either. The army of General Scipio is broken, and is looking for its ships. The council of Carthage has always had complete confidence in Hannibal, and has asked the clerks to look for a letter that says so.',
      },
    },
    onTime: {
      persia: {
        headline: 'Hannibal Still Holds the Hill',
        deck: 'The Romans have used up all three of their lines.',
        text: 'The herald of Carthage announces: at the middle of the afternoon Hannibal was still in his camp, and General Scipio was still in front of it. The Romans have a long way to go to their ships. King Masinissa has remembered that he has a kingdom to see to.',
      },
    },
    history: {
      headline: 'Scipio Beats Hannibal at Zama',
      deck: 'The only great battle Hannibal lost, and the end of the war.',
      text: 'Hannibal opened with eighty elephants. The Roman trumpets turned some of them back on their own side, and the rest ran out through the lanes that Scipio had left between his companies. The horsemen of Laelius and Masinissa chased the Carthaginian cavalry off the field. The hired men fought well, were not supported, and ended by fighting the Carthaginians behind them. Then Scipio recalled his front line, set it in the middle with the other two on its wings, and met the veterans of Italy. Polybius says that nobody could tell who was winning until Laelius and Masinissa came back and rode into the rear of Hannibal\'s line.',
      losses: 'Polybius counts more than 1,500 Roman dead. Of the Carthaginians more than 20,000 were killed and nearly as many taken.',
    },
    pictures: {
      macedon: { file: 'zama', caption: 'Hannibal\'s elephants among the Romans. Cornelis Cort, after Giulio Romano, 1550 to 1578.' },
      persia: { file: 'zama', caption: 'Hannibal\'s elephants among the Romans. Cornelis Cort, after Giulio Romano, 1550 to 1578.' },
    },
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
      text: 'Alexander led his right wing sideways until the Persian left followed and a gap opened in their line. He rode into it with the Companions, straight at Darius, who fled. The scythed chariots did little: the javelineers killed the drivers, and the ranks opened to let the rest through. On the other wing Mazaeus nearly broke Parmenion, and Persian and Indian horse rode through to the Macedonian camp, until Alexander turned back. Babylon surrendered three weeks later.',
      losses: 'Arrian says that 100 Macedonians died, Curtius 300 and Diodorus 500. For the Persians Curtius gives 40,000 and Diodorus 90,000. No two ancient writers agree, and none of them was there.',
    },
    pictures: {
      macedon: { file: 'gaugamela-macedon', caption: 'Alexander. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It may show Issus, two years earlier.' },
      persia: { file: 'gaugamela-persia', caption: 'Darius in his chariot. From the Alexander Mosaic of Pompeii, made about 100 BC after a Greek painting. It may show Issus, two years earlier.' },
    },
  },
};
/** Every page of that kind in the game: one for each war. */
export const OPENINGS = [OPENING];
