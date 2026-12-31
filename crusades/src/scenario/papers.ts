// What is told of a battle afterward: a page of the chronicle of whichever side has won, and what really happened. The chronicles are made up. The
// history is not: the notes at the top of each battle have its sources and where they disagree.
import type { BattlePapers, OpeningPaper, PaperPicture } from '../../../uncivil/src/scenario/papers';
import type { Side } from '../sides';

const KINGDOM: PaperPicture = { file: 'kingdom', caption: 'The army of the Kingdom, at the end of a long day. The gentleman on foot had a horse this morning.' };
const KINGDOM_DRINKS: PaperPicture = { file: 'kingdom', caption: 'The army of the Kingdom beside a brook. It is a small brook, and there was more in it this morning.' };
const CITY: PaperPicture = { file: 'kingdom', caption: 'The army of the Kingdom, as it was ten years ago. We had no picture of the bakers.' };
const KING: PaperPicture = { file: 'arsuf-crusader', caption: 'King Richard after the battle. The king has seen the picture and asked for more beard.' };
const SULTAN: PaperPicture = { file: 'arsuf-ayyubid', caption: 'Saladin with his banners. The camel at the back wished to be named, and is called Patience.' };

export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  crusader: {
    dateline: 'In Ascalon, November 24, 1177',
    headline: 'The King Is Shut Up in Ascalon',
    deck: 'Saladin has gone on without him. The king is said to be thinking.',
    text: 'King Baldwin has reached Ascalon with the relic of the Cross and some 375 knights, a few hours before the army of Saladin. The Sultan looked at the walls, and marched on toward Jerusalem. He left nobody to watch the gate. Several people here have noticed this. Ramla has been burned. The people of Lydda are on the roof of their church. In Jerusalem everybody has moved into the Tower of David, which was not built for everybody. The king is sixteen, and has been told by his doctors to rest. He has asked for his horse.',
    box: 'The Templars at Gaza are asked to come along the shore. They are to be quiet about it.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Montgisard',
  },
  ayyubid: {
    dateline: 'On the road to Ramla, November 24, 1177',
    headline: 'Nobody Is in the Way',
    deck: 'The Sultan passes Ascalon and leaves the young king at home.',
    text: 'The army has marched from Egypt past Gaza and past Ascalon, and has met nobody who wanted to stop it. The King of Jerusalem is behind the walls of Ascalon. He is sixteen, and ill, and the emirs agree that he will stay there. The baggage was left at al-Arish so as to be quicker. Whoever wishes to raid may raid. Ivelin the Armenian is at Ramla already, and it can be seen from here by the smoke. Those who have caught sheep are asked to bring them to the road, and to remember that it is a war.',
    box: 'Will the emir who was to watch Ascalon please tell the Sultan who he is.',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Montgisard',
  },
};

/** Where the page that opens the war belongs: its first battle, when, the word in its banner, and its picture. */
export const OPENING = { battle: 'montgisard-1177', date: 'November, 1177', banner: 'CHRONICLE', picture: KINGDOM };

export const PAPERS: Record<string, BattlePapers> = {
  'montgisard-1177': {
    place: 'Montgisard, in the plain south of Ramla',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Montgisard',
    realWinner: 'crusader',
    won: {
      crusader: {
        headline: 'The King Has Beaten Saladin',
        deck: 'He was sixteen this morning as well, but nobody mentions it now.',
        text: 'King Baldwin has met the whole army of Saladin at Montgisard with 375 knights, and has driven it off the field. It was changing its wings round when he came in sight, and was still doing it when he arrived. The Templars rode for the Sultan himself. The bishop of Bethlehem was in front all day with the relic of the Cross, and says that he will be glad to sit down. The road to Egypt is covered with armor that somebody wanted to be rid of. In Jerusalem they may come out of the tower.',
      },
      ayyubid: {
        headline: 'The Boy King Beaten in the Plain',
        deck: 'He came out of Ascalon after all. The Sultan had not planned for that, but was ready for it, nearly.',
        text: 'The King of Jerusalem came out of Ascalon behind the army with every knight he had, and charged it while the wings were changing places. It was a bad half hour. Then those who had gone raiding came back, and he had the whole army around him. The road to Jerusalem is open. The Sultan has thanked his guard, has praised the king\'s courage, and has asked again who was to watch the gate.',
      },
    },
    onTime: {
      ayyubid: {
        headline: 'Night Falls on Montgisard',
        deck: 'The Sultan is where he was. The king is tired, and a long way from home.',
        text: 'The knights of Jerusalem charged all afternoon, and the Sultan is still at the foot of his hill. It is dark now, and the raiders are coming in with their torches from three sides. King Baldwin has done more than anybody asked of him. In the morning he will be asked for it again.',
      },
    },
    history: {
      headline: 'Baldwin Wins at Montgisard',
      deck: 'Saladin was sure of himself, and paid for it.',
      text: "Saladin had passed Ascalon without leaving anybody to watch it, and let his men scatter to raid. Baldwin came out, was joined by the Templars from Gaza, and followed him along the shore. He found him near Ramla in the early afternoon of November 25, with his wings changing places. The knights charged at once. It was even for a while. Taqi al-Din rode against them and lost his son. Then the army broke, and Saladin's guard died around him so that he could get away. The chase went on for twelve miles, until dark. Those who got into the desert had ten days of cold rain in front of them, and no baggage: it had been robbed while they were away.",
      losses: 'The Hospital in Jerusalem wrote of 1,100 killed and 750 wounded on the side that won. Most of the army of Saladin did not come home.',
    },
    pictures: { crusader: KINGDOM, ayyubid: SULTAN },
  },
  'hattin-1187': {
    place: 'The Horns of Hattin, west of the Sea of Galilee',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Hattin',
    realWinner: 'ayyubid',
    won: {
      crusader: {
        headline: 'The Army Has Reached Water',
        deck: 'It fought the whole of Saladin\'s army to get there. It would have fought two.',
        text: 'King Guy has broken through at Hattin after a night and a day without water. The army is lying in it at this moment, and cannot be spoken to. Count Raymond says that he was against it from the beginning, and that he is glad it went well. The Master of the Temple says that he was for it from the beginning, and that he is not surprised. The king has thanked them both, and has asked to be left alone with a bucket.',
      },
      ayyubid: {
        headline: 'The Army of the Kingdom Is No More',
        deck: 'The king, his brother and the Master of the Temple are in the tent of the Sultan.',
        text: 'The Sultan Saladin has destroyed the army of the Kingdom of Jerusalem at the Horns of Hattin. He did it with patience, seventy camels and the month of July. King Guy has surrendered and has been given something to drink. Raynald of Châtillon has met the Sultan at last, as he had been promised. The gates of Tiberias have been opened by the countess, who has been sent home with all her goods and an escort. There is now nobody between here and the sea.',
      },
    },
    onTime: {
      ayyubid: {
        headline: 'They Have Not Reached the Water',
        deck: 'The knights came on until noon. Then it was too hot to come on.',
        text: 'The army of King Guy is sitting on the plateau of Hattin, in sight of the largest lake in the country. It has tried all morning to get to it. The men on foot have laid down their arms one company after the other, and have asked for a drink before asking for terms. The Sultan has let them have it.',
      },
    },
    history: {
      headline: 'Saladin Wins at Hattin',
      deck: 'A whole kingdom lost in a day, for want of water.',
      text: "The army left the springs of Saffuriya on July 3 to relieve Tiberias, and was shot at all the way until it stopped on the dry plateau by Lubia. It had no water that night, and in the morning the grass was set on fire. Count Raymond charged on the right, was let through, and could not come back. The men on foot climbed the Horns of Hattin and would not come down. The king put up his red tent there, and his knights charged down three times. In the afternoon Saladin's men reached the tent. They found the king and his knights sitting on the ground, too tired to hold their swords.",
      losses: 'Nearly the whole army was killed or taken. Raynald of Châtillon was killed by Saladin himself. Two days later some 200 Templars and Hospitallers were beheaded, and the men on foot were sold as slaves.',
    },
    pictures: { crusader: KINGDOM_DRINKS, ayyubid: SULTAN },
  },
  'jerusalem-1187': {
    place: 'Jerusalem, at the northeast corner of the wall',
    wikipedia: 'https://en.wikipedia.org/wiki/Siege_of_Jerusalem_(1187)',
    realWinner: 'ayyubid',
    won: {
      crusader: {
        headline: 'Jerusalem Holds',
        deck: 'The Sultan has been stopped by the guilds of the city, in alphabetical order.',
        text: 'The army that beat every knight in the kingdom has been thrown back from the wall of Jerusalem by its bakers, butchers, carpenters and smiths. Sir Balian of Ibelin says that he only came to fetch his wife. She has gone home without him. The smiths ask us to say that they are open again from Monday, and that there may be a wait.',
      },
      ayyubid: {
        headline: 'The Sultan Is in Jerusalem',
        deck: 'The wall fell at the northeast corner. The miner says that he had told them so.',
        text: "The Sultan Saladin has taken the city of Jerusalem. His miners dug out the wall, propped it up with beams and burned the beams. The men on foot went in over the stones, and by evening they were at the market. The Sultan has forbidden all robbery and all killing, and has put guards in the streets to see to it. Everybody who can pay may leave. His treasurer has asked what is to be done about those who cannot, and is said not to have liked the answer.",
      },
    },
    onTime: {
      crusader: {
        headline: 'Still Standing at Sunset',
        deck: 'There is a hole in the wall, and there are people in the hole.',
        text: 'Jerusalem has held for another day. Sir Balian has gone out to the tent of the Sultan with a white flag and a list of things that he will set fire to if they cannot agree. It is expected that they will agree. The patriarch has offered a large reward to anybody who will guard the breach tonight, and is still offering it.',
      },
    },
    history: {
      headline: 'Jerusalem Surrenders to Saladin',
      deck: 'The gates were opened on October 2, on terms.',
      text: "Saladin moved to the north side of the city on September 26. His miners brought down a piece of the wall three days later, and a sortie failed to drive them off. Nobody could be found to guard the breach. Balian of Ibelin went out to ask for terms. Saladin had sworn to take the city by the sword, but Balian threatened to burn it, and he agreed to a ransom: ten dinars for a man, five for a woman and one for a child. In 1099 the Crusaders had killed thousands here. Saladin let nobody be harmed.",
      losses: 'Balian paid for 7,000 of the poor. Saladin, his brother al-Adil and others let thousands go for nothing. About 15,000 people could not pay, and were sold as slaves.',
    },
    pictures: { crusader: CITY, ayyubid: SULTAN },
  },
  'acre-1189': {
    place: 'Between the camp on Mount Turon and the tents of Saladin, near Acre',
    wikipedia: 'https://en.wikipedia.org/wiki/Siege_of_Acre_(1189%E2%80%931191)',
    realWinner: 'ayyubid',
    won: {
      crusader: {
        headline: "King Guy Has Saladin's Tent",
        deck: 'It is larger than anything that he owns himself at the moment.',
        text: "King Guy has broken the army of Saladin in front of Acre and is sitting in the Sultan's own tent. The city has no help left, and is expected to open its gates. The Marquis of Montferrat fought beside the king, and has asked us to print that he was slightly in front of him. The Germans have caught the horse.",
      },
      ayyubid: {
        headline: 'The Besiegers Are Besieged',
        deck: 'They came down from their hill in the morning. In the afternoon they were in a hurry to get back.',
        text: "The army of King Guy has been beaten between its camp and the tents of the Sultan. For an hour things looked bad. The center gave way, and some gentlemen of Diyar Bakr brought the news of our defeat to Damascus, where they are now being asked to explain it. The Sultan waited until the Crusaders turned around, and then hit them from behind. The garrison of Acre says that the view from the wall was excellent.",
      },
    },
    onTime: {
      ayyubid: {
        headline: 'Everybody Back Where He Was',
        deck: 'The Crusaders are on their hill, the Sultan is on his, and Acre is in between.',
        text: 'After a day of very hard fighting outside Acre both armies are where they were at breakfast. There are fewer people in them. King Guy has not taken the tent of the Sultan, and has ordered every man in the camp to pick up a shovel. The siege will go on, and so will the siege of the siege.',
      },
    },
    history: {
      headline: 'Saladin Wins the Battle, and the Siege Goes On',
      deck: 'Both armies ran away on the same day.',
      text: "The Crusaders attacked in the morning of October 4. On Saladin's right wing Taqi al-Din fell back on purpose. Saladin thought that he was beaten, and sent him men from the center, and the Crusaders charged the gap. Some of those who fled did not stop before Damascus. A few knights climbed up to Saladin's tent, found it empty, and turned back. Then Saladin attacked them from behind, and the garrison of Acre came out of the city. The Crusaders fled to their camp, where their rear guard stopped the pursuit.",
      losses: 'The Itinerary gives 1,500 dead Crusaders, among them the Master of the Temple and Andrew of Brienne. Baha ad-Din gives 4,000 to 7,000. Acre fell in July 1191, and in August Richard had about 2,700 prisoners from its garrison killed.',
    },
    pictures: { crusader: KING, ayyubid: SULTAN },
  },
  'jaffa-1192': {
    place: 'The camp outside Jaffa, about breakfast time',
    wikipedia: 'https://en.wikipedia.org/wiki/Battle_of_Jaffa_(1192)',
    realWinner: 'crusader',
    won: {
      crusader: {
        headline: 'King Woken Early, Wins Battle',
        deck: 'He had fifty knights, a dozen horses and no trousers.',
        text: 'King Richard has beaten seven thousand horsemen outside Jaffa with men who were mostly asleep ten minutes before. They knelt down behind their tent pegs with their spears in the ground, and no horse would come near them. The king was seen in every part of the field. The tent pegs have been collected, and the tents are up again. The gentleman from Genoa who gave the alarm would like it known that he had only gone out for a minute.',
      },
      ayyubid: {
        headline: 'The King of England Is Our Guest',
        deck: 'He was caught at dawn, and is said to be in a very bad temper.',
        text: "The Sultan Saladin has broken King Richard's line outside Jaffa. The Kurds and the Mamluks went in on foot together in the end, each side telling the other that it was their turn. The Sultan has given the king a horse, a robe, and a tent larger than the one he lost. Al-Adil has got up from his sickbed to see him, and the two of them have been talking about hunting for three hours.",
      },
    },
    onTime: {
      crusader: {
        headline: 'He Rode Along the Whole Line',
        deck: 'Nobody came out.',
        text: 'The camp of King Richard has held from dawn until the afternoon against all of Saladin\'s horsemen. When it was over the king rode out by himself, and went along the whole front of the enemy at a walk. There were seven thousand men there, and every one of them was looking at something else. The Sultan has gone back to his tent, and does not wish to be asked about it.',
      },
    },
    history: {
      headline: 'Richard Holds at Jaffa',
      deck: 'The last battle of the Third Crusade. A month later there was peace.',
      text: "Saladin's men had marched at night to catch Richard in his tent, and lost the hour before dawn with a quarrel about who should attack on foot. A Genoese saw them. Richard put his men on foot in a line, on one knee, with their spears in the ground and pairs of crossbowmen behind them, and it was not broken all day. Some Turks got into the town and were driven out again. In the afternoon the emirs refused to attack once more. On September 2 the two of them made peace: the coast stayed with the Crusaders and Jerusalem with Saladin, and pilgrims could go there safely.",
      losses: 'The Itinerary gives 700 men and 1,500 horses on Saladin\'s side. Richard lost very few.',
    },
    pictures: { crusader: KING, ayyubid: SULTAN },
  },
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
