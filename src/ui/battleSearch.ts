// The search for battles, in Select battle and among the medals: by name or, if no battle is called that, by state, date, commander or kind of unit.

import { UNIT_STATS } from '../engine/data';
import type { Scenario } from '../engine/types';
import { battleOffered } from '../war/campaigns';
import { BATTLES } from '@setting/scenario/index';
import { eraOf, eraShown } from '../war/eras';
import { whereFought } from '../war/states';
import { search } from './search';

const about = new Map<string, string>();

/** What can be looked for besides the name. */
export function aboutBattle(b: Scenario): string {
  let said = about.get(b.id);
  if (said === undefined) {
    const where = whereFought(b.id);
    const kinds = new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => UNIT_STATS[u.type].label));
    said = [b.date, where?.place, where?.short, ...b.characters.filter((c) => c.side !== 'neutral').map((c) => c.name), ...kinds].filter(Boolean).join(' ');
    about.set(b.id, said);
  }
  return said;
}

/**
 * The battles that fit what was typed, by their place in `BATTLES`; all of them for nothing typed. Only those that can be picked for
 * now, unless `hidden` asks for the others too: the newspapers are about every battle.
 */
export const findBattles = (typed: string, hidden = false): number[] => search(BATTLES.map((_, i) => i).filter((i) => hidden || battleOffered(BATTLES[i].id)), typed, (i) => BATTLES[i].title, (i) => aboutBattle(BATTLES[i]));

/** The battles on the list of Select battle: those of the era that is shown, or of the one asked for (null for all of them). */
export const battlesOfEra = (typed: string, era: string | null = eraShown()): number[] => findBattles(typed).filter((i) => !era || eraOf(BATTLES[i].id) === era);
