// The battles of this war. For now there is one.
import type { Scenario, Side } from '@core/engine/types';
import { GAUGAMELA } from './gaugamela';
import { isRandomBattle, randomBattleById } from './random';
import { DRILL } from './drill';

export type PlayMode = Side | 'hotseat' | 'watch';

/** The lesson: a morning's drill before the battle. */
export const TUTORIAL: Scenario = DRILL;
export const BATTLES: Scenario[] = [GAUGAMELA];

export const findBattle = (id: string): Scenario | undefined => (isRandomBattle(id) ? randomBattleById(id) : [TUTORIAL, ...BATTLES].find((b) => b.id === id));
export const battleById = (id: string): Scenario => findBattle(id) ?? GAUGAMELA;

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [GAUGAMELA.id]: {
    macedon:
      'Three years ago King Alexander crossed into Asia with an army his father had built and a treasury his father had emptied. He has beaten the Great King once already, at Issus, and taken his family, his coast and Egypt. The Great King has written to offer him everything west of the river Euphrates. General Parmenion said that he would accept, if he were Alexander. Alexander said that so would he, if he were Parmenion.',
    persia:
      'Two years ago, at Issus, the Great King met the Macedonian in a narrow place where numbers did not count, and lost his family and his tent. He has written twice to offer peace, and the western half of the empire with it. The Macedonian has answered that Asia cannot have two kings. So the Great King has called up the eastern half, found the widest plain in Assyria, and had it levelled.',
  },
};
