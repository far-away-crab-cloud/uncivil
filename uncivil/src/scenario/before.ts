// The battles as they were at older levels of the rules, for the replays and the saved battles of then (src/replay.ts).

import type { Scenario, UnitSpec } from '@core/engine/types';
import { brandyStationBefore, brandyStationBreaking } from './brandystation';
import { chantillyBefore } from './chantilly';
import { gettysburgBefore } from './gettysburg';
import { chancellorsvilleBefore } from './chancellorsville';
import { wildernessBefore } from './wilderness';
import { sevenPinesBefore } from './sevenpines';

/** The battle as it was at a level of the rules, with the units and the objectives it had then. */
export function battleBefore(sc: Scenario, rules: number): Scenario {
  if (rules < 46 && sc.id === 'wilderness-1864') sc = wildernessBefore(sc);
  if (rules < 44 && sc.id === 'brandy-station-1863') sc = brandyStationBreaking(sc);
  if (rules < 33 && sc.id === 'brandy-station-1863') sc = brandyStationBefore(sc);
  if (rules < 34 && sc.id === 'gettysburg-1863') sc = gettysburgBefore(sc);
  if (rules < 35 && sc.id === 'chantilly-1862') sc = chantillyBefore(sc);
  if (rules < 37 && sc.id === 'seven-pines-1862') sc = sevenPinesBefore(sc, rules);
  if (rules < 40 && sc.id === 'gaines-mill-1862') sc = { ...sc, routThreshold: { ...sc.routThreshold, union: 0.2 } };
  if (rules < 41 && sc.id === 'second-bull-run-1862') sc = { ...sc, turnLimitWinner: 'confederate', breaksAnyway: undefined };
  if (rules < 43 && sc.id === 'chancellorsville-1863') sc = chancellorsvilleBefore(sc);
  if (rules < 42 && sc.id === 'antietam-1862') {
    // the Confederate brigades at 10 of 10, the four smallest at 7.5
    const full = (u: UnitSpec): UnitSpec => {
      if (u.side !== 'confederate' || u.type !== 'infantry') return u;
      const { hp, ...rest } = u;
      return hp === 65 ? { ...rest, hp: 75 } : rest;
    };
    const won = sc.edge?.confederate;
    const edge = sc.edge && won ? { ...sc.edge, confederate: { ...won, unit: full(won.unit) } } : sc.edge;
    sc = { ...sc, under: undefined, edge, units: sc.units.map(full), reinforcements: sc.reinforcements.map((r) => ({ ...r, units: r.units.map(full) })) };
  }
  return sc;
}

/** Which armies could not break while they waited for the rest to come up, before that was as it is now. Only in a replay. */
export function waitingBefore(sc: Scenario, rules: number): Scenario {
  if (rules < 22 && sc.id === 'gettysburg-1863') sc = { ...sc, noRoutWhileWaiting: ['union'], noRoutBefore: undefined };
  if (rules < 22 && sc.id === 'antietam-1862') sc = { ...sc, noRoutWhileWaiting: undefined };
  if (rules < 21 && sc.id === 'chancellorsville-1863') sc = { ...sc, noRoutWhileWaiting: undefined };
  return sc;
}
