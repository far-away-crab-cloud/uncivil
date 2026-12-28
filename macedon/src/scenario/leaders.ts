// From a commander's name, as a battle or a chain of command spells it, to the person.
import type { Character, Side } from '@core/engine/types';
import { BATTLES, TUTORIAL } from './index';
import { everyone, surname } from './people';

export function personOf(battle: string, side: Side, leader: string): Character | null {
  const here = [TUTORIAL, ...BATTLES].find((b) => b.id === battle)?.characters.find((c) => c.side === side && surname(c.name) === surname(leader));
  return here ?? everyone().find((p) => p.character.side === side && surname(p.character.name) === surname(leader))?.character ?? null;
}
