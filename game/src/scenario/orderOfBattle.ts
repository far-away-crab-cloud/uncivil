import * as ancient from '../../../macedon/src/scenario/orderOfBattle';
import * as crusades from '../../../crusades/src/scenario/orderOfBattle';
import * as sengoku from '../../../sengoku/src/scenario/orderOfBattle';
import * as napoleon from '../../../napoleon/src/scenario/orderOfBattle';
import * as civil from '../../../uncivil/src/scenario/orderOfBattle';
import type { Scenario, Side, UnitSpec } from '@core/engine/types';
import { treeOf } from '../era';

export type Level = string;
export type Formation = Omit<civil.Formation, 'level' | 'under'> & { level: Level; under: Formation[] };
export type Post = Omit<civil.Post, 'formation' | 'under'> & { formation: Formation; under: Post[] };
export type Outing = civil.Outing;
export type Day = Omit<civil.Day, 'under'> & { under: Post[] };
export type Strength = civil.Strength;

/** What each era calls the parts of an army: the others have wings and units. */
export const LEVELS: readonly Level[] = ['Armies', 'Wings', ...civil.LEVELS.filter((l) => l !== 'Armies'), 'Units'];

// what one era's module gave is handed back to that module: the two are alike but for the words for the levels
type Its = typeof civil;
const its = (side: Side): Its => treeOf(side, ancient, crusades, sengoku, napoleon, civil) as unknown as Its;
const own = (f: Formation) => f as civil.Formation;

export const levelOfUnit = (u: Pick<UnitSpec, 'type' | 'name'> & { side?: Side }): Level => its(u.side ?? civil.formations()[0].side).levelOfUnit(u);
let all: Formation[] | null = null;
export const formations = (): Formation[] => (all ??= [...(ancient.formations() as Formation[]), ...(crusades.formations() as Formation[]), ...(sengoku.formations() as Formation[]), ...(napoleon.formations() as Formation[]), ...civil.formations()]);
export const daysOf = (f: Formation): Day[] => its(f.side).daysOf(own(f));
export const aloneIn = (f: Formation): boolean => its(f.side).aloneIn(own(f));
export const ofLevel = (level: Level, side: Side | null): Formation[] =>
  [...((ancient.LEVELS as readonly string[]).includes(level) ? ancient.ofLevel(level as ancient.Level, side) : []), ...((crusades.LEVELS as readonly string[]).includes(level) ? crusades.ofLevel(level as crusades.Level, side) : []), ...((sengoku.LEVELS as readonly string[]).includes(level) ? sengoku.ofLevel(level as sengoku.Level, side) : []), ...((napoleon.LEVELS as readonly string[]).includes(level) ? napoleon.ofLevel(level as napoleon.Level, side) : []), ...((civil.LEVELS as readonly string[]).includes(level) ? civil.ofLevel(level as civil.Level, side) : [])] as Formation[];
export const below = (f: Formation): Formation[] => f.under;
export const strengthOf = (f: Formation): Strength | null => its(f.side).strengthOf(own(f));
export const leadersOf = (f: Formation): { name: string; battle: Scenario }[] => its(f.side).leadersOf(own(f));
