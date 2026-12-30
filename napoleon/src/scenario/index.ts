// The battles of Napoleon's wars, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { AUSTERLITZ } from './austerlitz';

export const BATTLES: Scenario[] = [AUSTERLITZ];

export const findBattle = (id: string): Scenario | undefined => BATTLES.find((b) => b.id === id);

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [AUSTERLITZ.id]: {
    france:
      "In August the army stood on the Channel, waiting to invade England. Then Austria and Russia went to war, and the Emperor Napoleon turned it around and marched it to the Danube. An Austrian army gave itself up at Ulm in October, and Vienna opened its gates in November. But the Russians got away over the river, joined what is left of the Austrians, and are now more than he is. It is December, home is 600 miles off, and Prussia is about to join them. The Emperor Napoleon needs a battle now, and has to make them want one too.",
    allies:
      "The Emperor Napoleon has taken an Austrian army at Ulm and then Vienna itself, but he has marched too far. General Kutuzov brought his Russians safely back out of the trap, and with the new army from St. Petersburg and the Austrians who are left there are now more of us than of the French. General Kutuzov would like to go on falling back until winter and the Prussians have done the work. The Tsar Alexander is twenty-seven, has never seen a battle, and would like to win one. The French have begun to look nervous, and to give up good ground.",
  },
};
