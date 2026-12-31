// The battles of all eras, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import * as ancient from '../../../macedon/src/scenario/index';
import * as crusades from '../../../crusades/src/scenario/index';
import * as sengoku from '../../../sengoku/src/scenario/index';
import * as napoleon from '../../../napoleon/src/scenario/index';
import * as civil from '../../../uncivil/src/scenario/index';

export type PlayMode = Side | 'hotseat' | 'watch';

/** The lesson: the drill before the first battle of all. The Civil War's own is still found by its id. */
export const TUTORIAL: Scenario = ancient.TUTORIAL;
export const BATTLES: Scenario[] = [...ancient.BATTLES, ...crusades.BATTLES, ...sengoku.BATTLES, ...napoleon.BATTLES, ...civil.BATTLES];
// (none looks for the others')
export const findBattle = (id: string): Scenario | undefined => civil.findBattle(id) ?? napoleon.findBattle(id) ?? sengoku.findBattle(id) ?? crusades.findBattle(id) ?? ancient.findBattle(id);
export const battleById = (id: string): Scenario => findBattle(id) ?? BATTLES[0];
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = { ...ancient.CAMPAIGN_STORY, ...crusades.CAMPAIGN_STORY, ...sengoku.CAMPAIGN_STORY, ...napoleon.CAMPAIGN_STORY, ...civil.CAMPAIGN_STORY };
