// The battles of this war, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { GAUGAMELA } from './gaugamela';
import { GRANICUS } from './granicus';
import { isRandomBattle, randomBattleById } from './random';
import { DRILL } from './drill';

export type PlayMode = Side | 'hotseat' | 'watch';

/** The lesson: a morning's drill before the battle. */
export const TUTORIAL: Scenario = DRILL;
export const BATTLES: Scenario[] = [GRANICUS, GAUGAMELA];

export const findBattle = (id: string): Scenario | undefined => (isRandomBattle(id) ? randomBattleById(id) : [TUTORIAL, ...BATTLES].find((b) => b.id === id));
export const battleById = (id: string): Scenario => findBattle(id) ?? GAUGAMELA;

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [GRANICUS.id]: {
    macedon:
      'King Philip of Macedon spent twenty years building an army to invade Asia with, and was murdered before he could use it. His son Alexander is twenty-one. He has put down two revolts at home, borrowed the money for the crossing, and landed near Troy with thirty-seven thousand men and food for a month. The satraps of the western provinces are three days ahead, behind a river.',
    persia:
      'The Great King has not come himself: a young king of Macedon with an empty treasury is a matter for the satraps of the coast. They have met at Zeleia with their cavalry and the Greeks in their pay. Memnon of Rhodes has advised them to burn the country and fall back. Arsites, whose country it is, has refused, and the others have agreed with him. They have drawn up behind the river Granicus.',
  },
  [GAUGAMELA.id]: {
    macedon:
      'Three years ago King Alexander crossed into Asia with an army his father had built and a treasury his father had emptied. He has beaten the Great King once already, at Issus, and taken his family, his coast and Egypt. The Great King has written to offer him everything west of the river Euphrates. General Parmenion said that he would accept, if he were Alexander. Alexander said that so would he, if he were Parmenion.',
    persia:
      'Two years ago, at Issus, the Great King met the Macedonian in a narrow place where numbers did not count, and lost his family and his tent. He has written twice to offer peace, and the western half of the empire with it. The Macedonian has answered that Asia cannot have two kings. So the Great King has called up the eastern half, found the widest plain in Assyria, and had it levelled.',
  },
};
