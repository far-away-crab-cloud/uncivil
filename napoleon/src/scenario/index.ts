// The battles of Napoleon's wars, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { AUSTERLITZ } from './austerlitz';
import { PYRAMIDS } from './pyramids';
import { RIVOLI } from './rivoli';

export const BATTLES: Scenario[] = [RIVOLI, PYRAMIDS, AUSTERLITZ];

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
  [AUSTERLITZ.id]: {
    france:
      "In August the army stood on the Channel, waiting to invade England. Then Austria and Russia went to war, and the Emperor Napoleon turned it around and marched it to the Danube. An Austrian army gave itself up at Ulm in October, and Vienna opened its gates in November. But the Russians got away over the river, joined what is left of the Austrians, and are now more than he is. It is December, home is 600 miles off, and Prussia is about to join them. The Emperor Napoleon needs a battle now, and has to make them want one too.",
    allies:
      "The Emperor Napoleon has taken an Austrian army at Ulm and then Vienna itself, but he has marched too far. General Kutuzov brought his Russians safely back out of the trap, and with the new army from St. Petersburg and the Austrians who are left there are now more of us than of the French. General Kutuzov would like to go on falling back until winter and the Prussians have done the work. The Tsar Alexander is twenty-seven, has never seen a battle, and would like to win one. The French have begun to look nervous, and to give up good ground.",
  },
};
