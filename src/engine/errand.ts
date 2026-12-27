// An order from above that nobody can countermand (Scenario.errand): on the turns it names, its units take no other
// orders, and when their side's turn ends each marches by itself toward the place it was sent to. Whoever plays the
// side, it is the same: the player cannot stop it, and neither can the computer.

import { settleFacing } from './facing';
import { marchPath, marchStop } from './march';
import { moveUnit, reachableTiles, unitAt } from './rules';
import type { GameState, Point, Unit } from './types';

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** Whether the unit has got to where it was sent: it stands there, or beside it while somebody else does. */
export function arrived(state: GameState, u: Unit, to: Point): boolean {
  if (same(u, to)) return true;
  return Math.abs(u.x - to.x) + Math.abs(u.y - to.y) === 1 && !!unitAt(state, to.x, to.y);
}

/** The turns on which the battle's order holds, or null: one that waits for a mine has none before the mine goes off. */
export function errandTurns(state: GameState): { from: number; until: number } | null {
  const e = state.scenario.errand;
  if (!e) return null;
  if (!e.after) return { from: e.from, until: e.until };
  const on = state.works?.find((w) => w.terrain === 'crater' && w.turn !== undefined)?.turn;
  return on === undefined ? null : { from: on + e.from, until: on + e.until };
}

/** Where the battle sends this unit on the turn that is beginning for its side, or null: not in historical mode, not once it is there. */
export function errandFor(state: GameState, u: Unit): Point | null {
  const e = state.scenario.errand;
  const turns = errandTurns(state);
  if (!e || !turns || state.scenario.asItWas || u.side !== e.side || state.turn < turns.from || state.turn > turns.until) return null;
  const to = e.units[u.id];
  return to && !u.routed && !arrived(state, u, to) ? to : null;
}

/** A side's turn begins: its units that are sent somewhere now are marked, and lose the orders they had. */
export function beginErrand(state: GameState, u: Unit): void {
  const to = errandFor(state, u);
  if (!to) {
    delete u.errand;
    return;
  }
  u.errand = to;
  delete u.guard;
  delete u.march;
  delete u.via;
  delete u.line;
  delete u.taking;
}

/**
 * The mine has gone off in the middle of its side's turn: an order that waited for it goes out now. Those it sends
 * do nothing more this turn, whether they had acted or not, and march when it ends.
 */
export function errandsAfterMine(state: GameState): void {
  if (state.scenario.errand?.after !== 'mine') return;
  for (const u of state.units) {
    if (u.side !== state.active) continue;
    beginErrand(state, u);
    if (u.errand) u.moved = u.acted = true;
  }
}

/**
 * A side's turn ends: each of its units that was sent somewhere goes as far along the way as it can. Returns who
 * went, and by which tiles. One that cannot get any nearer stays, and is still under the order.
 */
export function marchErrands(state: GameState): { id: string; path: Point[] }[] {
  const went: { id: string; path: Point[] }[] = [];
  for (const u of state.units) {
    const to = u.side === state.active ? u.errand : undefined;
    if (!to) continue;
    delete u.errand;
    const path = marchPath(state, u, to);
    if (!path?.length) continue;
    const stop = marchStop(state, u, path, reachableTiles(state, u));
    if (stop < 0) continue;
    const leg = path.slice(0, stop + 1);
    const from = { x: u.x, y: u.y };
    moveUnit(state, u, leg[stop].x, leg[stop].y);
    settleFacing(state, u, from);
    went.push({ id: u.id, path: leg });
    state.log.push(`${u.name} ${state.scenario.errand?.goes ?? 'marches off, as ordered'}.`);
  }
  return went;
}
