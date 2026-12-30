import * as civil from '../../../uncivil/src/scenario/formationNames';
import type { Scenario, Side } from '@core/engine/types';
import { FIRST } from '@core/engine/sides';
import type { Formation } from './orderOfBattle';
import { isCivil } from '../era';

export interface About {
  side?: Side;
  self?: Formation;
  led?: Formation[];
}
type Theirs = Parameters<typeof civil.withChoices>[2];
/** Only the Civil War has names of formations that need telling apart. */
const civilOnes = (battle: Scenario | null, about: About) => isCivil(battle?.firstSide ?? about.side ?? about.self?.side ?? FIRST);

/** Every army of the other eras is one, whatever it is called. */
export const isArmy = (f: { side: Side; name: string }): boolean => !isCivil(f.side) || civil.isArmy(f);
export const withChoices = (text: string, battle: Scenario | null, about: About = {}): string => (civilOnes(battle, about) ? civil.withChoices(text, battle, about as Theirs) : text);
export const formationsNamedIn = (text: string, battle: Scenario | null, about: About = {}): { formation: Formation; from: number; to: number }[] => (civilOnes(battle, about) ? civil.formationsNamedIn(text, battle, about as Theirs) : []);
