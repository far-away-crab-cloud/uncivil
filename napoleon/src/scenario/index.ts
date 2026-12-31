// The battles of Napoleon's wars, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { AUSTERLITZ } from './austerlitz';
import { BORODINO } from './borodino';
import { FRIEDLAND } from './friedland';
import { MARENGO } from './marengo';
import { PYRAMIDS } from './pyramids';
import { RIVOLI } from './rivoli';
import { WATERLOO } from './waterloo';

export const BATTLES: Scenario[] = [RIVOLI, PYRAMIDS, MARENGO, AUSTERLITZ, FRIEDLAND, BORODINO, WATERLOO];

export const findBattle = (id: string): Scenario | undefined => BATTLES.find((b) => b.id === id);

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [RIVOLI.id]: {
    france:
      "Last March the government in Paris gave its smallest army, the one in Italy, to a general of twenty-six whom hardly anybody had heard of. The soldiers had no shoes and no pay. Since then General Bonaparte has beaten one Austrian army after another and shut the last of them up in Mantua. Austria has sent help to Mantua three times, and three times he has thrown it back. Now it is January, a good many of his men are ill, and the fourth army is on its way down from the Alps.",
    allies:
      "All of northern Italy was lost within a few weeks last spring, to a general of twenty-six. What is left is Mantua, with old Marshal Wurmser and more than 20,000 men in it, half of them sick. If it falls, the road to Vienna is open. General Alvinczi has tried once, in November, and very nearly did it. Vienna has given him everything that it could find, down to the police and a regiment of volunteers with a flag that the Empress sewed herself.",
  },
  [PYRAMIDS.id]: {
    france:
      "Mantua surrendered, Austria signed, and General Bonaparte went back to Paris, where the government thanked him and wondered what to do with him. He was twenty-eight and very popular. When he proposed to go and conquer Egypt they agreed at once, for it was a long way off. In May 1798 he sailed with some 35,000 men and 160 scholars, and slipped past a British fleet that was looking for him. In July he landed at Alexandria. He had forgotten to bring water bottles.",
    allies:
      "Egypt belongs to the Sultan in Constantinople, who has not had much to say there for a long time. It is ruled by the Mamluks, who are brought from the Caucasus as boys and brought up to be soldiers, and by two of them above all: Murad Bey, who does the fighting, and Ibrahim Bey, who does the counting. They do not trust each other. Now a French army has taken Alexandria in a morning, and says that it has come to free the Egyptians from them.",
  },
  [MARENGO.id]: {
    france:
      "General Bonaparte came home from Egypt in October 1799, without his army, and found that everybody had been hoping for him. Within a month he had thrown out the government and was First Consul, which is the one of three who decides. France was still at war with Austria, which had taken all of Italy back. In May 1800 he sent an army over the Great Saint Bernard Pass, with its guns in hollow logs, and came down into Italy behind the Austrians. He himself crossed on a mule.",
    allies:
      "It has been a good year. While General Bonaparte was in Egypt, Austria took back in a few months everything that he had won in Italy. Old General Melas had the French shut up in Genoa until they had eaten the last of the rats, and had begun to think about Provence. Then he heard that there was a French army behind him. He did not believe it for two weeks. Now he has collected whatever he could at Alessandria, and has to fight his way home.",
  },
  [FRIEDLAND.id]: {
    france:
      "Prussia had watched Austerlitz from the side, and declared war on the Emperor Napoleon by itself a year later. It lasted six days, for most purposes. But the Russians were still coming, and there was a winter in Poland, with mud that took the boots off, and a battle at Eylau, in a snowstorm, that nobody won and that some fifty thousand men did not come back from. Now it is June. The rye is up, the roads are dry, and the Emperor is looking for General Bennigsen, who beat him last time, or says so.",
    allies:
      "After Austerlitz everybody made peace but the Tsar. Then the King of Prussia joined him, and lost his whole country in a few weeks, and there was only General Bennigsen left. In February, at Eylau, he stood in a snowstorm all day against the Emperor Napoleon and was still standing in the evening. Nobody had done that before. So when somebody tells him, in June, that there is one French corps by itself on the other side of the river Alle, he is in the mood for it.",
  },
  [BORODINO.id]: {
    france:
      "The friendship of Tilsit lasted five years. The Tsar went on buying English sugar, and in June 1812 the Emperor Napoleon crossed the Niemen with some half a million men, of whom about half were French. He meant to win one great battle near the border and be home for the autumn. There was no battle. The Russians went back, and burned what they could not carry. The horses died first. Now the army is a third of what it was, and between it and Moscow there are, at last, some Russians who are not leaving.",
    allies:
      "All summer the Russian army has gone backward. It was the right thing to do, and General Barclay, who did it, is the most hated man in the country for it. So the Tsar has sent old General Kutuzov, whom he cannot stand, because everybody asked for him. General Kutuzov has looked at the map and gone on going backward. But one cannot give up Moscow without a battle. He has stopped at a village called Borodino, and the men have put on clean shirts.",
  },
  [WATERLOO.id]: {
    france:
      "Russia was the end of it, but it took two more years. In 1814 the Allies were in Paris, and the Emperor Napoleon was given the island of Elba, with an army of a thousand men and a flag with bees on it. He put up street lamps and was bored. In March 1815 he went home. The King sent regiments to arrest him, and one after another they changed sides. Marshal Ney, who had promised an iron cage, did too. Now the Emperor has crossed into Belgium with the last army that France can give him, and has beaten the Prussians at Ligny.",
    allies:
      "The great men of Europe were in Vienna, dancing, and dividing up what the Emperor Napoleon had left, when they heard that he had come back for it. They all promised armies. Two were there in time: Marshal Blücher's Prussians, and the Duke of Wellington's, which is made up of whatever was at hand. On Thursday the Duke was at a ball in Brussels when he was told that the French were over the border. On Friday the Prussians were beaten at Ligny. They have gone back to the north, instead of home to the east. It is the most important thing that anybody does all week.",
  },
  [AUSTERLITZ.id]: {
    france:
      "In August the army stood on the Channel, waiting to invade England. Then Austria and Russia went to war, and the Emperor Napoleon turned it around and marched it to the Danube. An Austrian army gave itself up at Ulm in October, and Vienna opened its gates in November. But the Russians got away over the river, joined what is left of the Austrians, and are now more than he is. It is December, home is 600 miles off, and Prussia is about to join them. The Emperor Napoleon needs a battle now, and has to make them want one too.",
    allies:
      "The Emperor Napoleon has taken an Austrian army at Ulm and then Vienna itself, but he has marched too far. General Kutuzov brought his Russians safely back out of the trap, and with the new army from St. Petersburg and the Austrians who are left there are now more of us than of the French. General Kutuzov would like to go on falling back until winter and the Prussians have done the work. The Tsar Alexander is twenty-seven, has never seen a battle, and would like to win one. The French have begun to look nervous, and to give up good ground.",
  },
};
