// The words of Show commander orders (commanderOrders.ts).

import { SIDE } from '../engine/sides';
import type { Design, GameState, Side, Task } from '../engine/types';

/** What it says on a unit. Those who are to take the main place wait until the army goes in. */
export const orderWord = (design: Design, task: Task): string =>
  task.as === 'keep' ? 'Hold' : task.as === 'reserve' ? 'Reserve' : task.place === design.main && !design.go ? 'Gather' : 'Take';

/** What the army is about, in one line. */
export function orderLine(state: GameState, side: Side, design: Design): string {
  const place = state.objectives.find((o) => o.id === design.main)?.name;
  if (!place) return `${SIDE[side].name} commander: nothing left to take`;
  const count = (as: Task['as']) => Object.values(design.tasks).filter((t) => t.as === as).length;
  const parts = [`${count('take')} to attack`, ...(count('keep') ? [`${count('keep')} to hold`] : []), ...(count('reserve') ? [`${count('reserve')} in reserve`] : [])];
  return `${SIDE[side].name} commander: ${design.go ? 'take' : 'gather for'} ${place} (${parts.join(', ')})`;
}
