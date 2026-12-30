// The way back from a person or a place to the Units screen: what somebody led, and the armies that met at a battle.

import { formations, LEVELS, type Formation, type Level } from '@setting/scenario/orderOfBattle';
import { personNamed } from '@setting/scenario/people';
import { eraOf } from './eras';

let led: Map<string, Formation[]> | null = null;

/** Everything that somebody on the People screen led in the game, the largest first. */
export function commandsOf(id: string): Formation[] {
  if (!led) {
    led = new Map();
    for (const f of formations()) {
      const ids = new Set(f.outings.flatMap((o) => personNamed(o.battle, f.side, o.leader)?.character.id ?? []));
      for (const who of ids) led.set(who, [...(led.get(who) ?? []), f]);
    }
    for (const list of led.values()) list.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  }
  return led.get(id) ?? [];
}

/** The era of a formation, null in a game without eras. */
export const eraOfFormation = (f: Formation): string | null => eraOf(f.outings[0].battle.id);

/** The levels that an army of an era had, the largest first. Of all eras for null. */
export const levelsIn = (era: string | null): Level[] => LEVELS.filter((level) => formations().some((f) => f.level === level && (!era || eraOfFormation(f) === era)));

/** What the Units screen opens with: what a person led, the armies as they stood at a battle, or one formation in its army. */
export type UnitsShown = { led: string; name: string } | { battle: string } | { formation: string };
