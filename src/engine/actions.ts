// One entry point for applying a unit's full action (move + act), used by the
// player UI, the AI and the headless simulator alike, so scripted events fire
// the same way everywhere.

import { crabById, fireTick, strikeCrab, type Burn, type CrabHit } from './crab';
import { can } from './kinds';
import { attack, capture, checkVictory, escape, fireEvents, followUnits, getUnit, leavesMap, missed, moveUnit, ridesBack, strayTile, strikeMine, unitAt, wait } from './rules';
import { scout } from './plans';
import { errandsAfterMine } from './errand';
import { settleFacing, type Facing } from './facing';
import { commandersFall, commandersNow, type Fall } from './fall';
import { leadNews } from './morale';
import type { ActionContext, AttackResult, GameState, MineHit, Point, ScenarioEvent, Work } from './types';
import { batterOf, batterWall, doWork, strikesWall, wallLeft, type WorkKind } from './works';

export interface UnitAction {
  unitId: string;
  to: Point;
  then: 'attack' | 'capture' | 'wait' | 'work';
  /** With 'wait': stay there on guard, on the turns after this one too. With 'attack': still on guard after it. */
  guard?: boolean;
  /** With anything but an attack on a unit: the way it faces afterward (facing.ts). Left out, it turns by itself. */
  face?: Facing;
  /** A unit's id, or crabTarget(id) for a giant crab. */
  targetId?: string;
  /** Capture, or sink the target, in one go, when replaying history. */
  outright?: boolean;
  /** Engineers' work (engine/works.ts), and the tile it is done on. */
  work?: WorkKind;
  at?: Point;
  /** When replaying history: whether a torpedo sinks the ship here. Left to chance otherwise. */
  torpedoed?: boolean;
}

export interface ActionOutcome {
  ok: boolean;
  attack?: AttackResult;
  /** Where the shot came down, when not on the target: `attack` is then on whoever was there, and left out if nobody was. */
  stray?: Point;
  /** A wall that was battered by an attack on the unit that stands on it, or by a stone that came down on it. */
  wall?: Work;
  /** A strike at the giant crab. */
  crab?: CrabHit;
  /** Commanders who fell or fled by the attack, and what became of their men. */
  falls?: Fall[];
  captured?: boolean;
  /** A torpedo that went off under the unit when it moved. */
  mine?: MineHit;
  /** A tile the engineers changed. */
  work?: Work;
  /** The unit left the map by the way off. */
  escaped?: boolean;
  /** Fire from a crab's breath, after the action (engine/crab.ts fireTick). */
  burns?: Burn[];
  events: ScenarioEvent[];
}

/** The target id that means giant crab number `id`. */
export const crabTarget = (id: number): string => `crab:${id}`;

/** The crab a target id names, or null if it names a unit. */
export const crabIdOf = (targetId: string | undefined): number | null => (targetId?.startsWith('crab:') ? Number(targetId.slice(5)) : null);

export function performAction(state: GameState, action: UnitAction): ActionOutcome {
  const outcome = perform(state, action);
  followUnits(state); // whoever moved or was pushed back may be an objective himself
  return outcome;
}

function perform(state: GameState, action: UnitAction): ActionOutcome {
  const unit = getUnit(state, action.unitId);
  if (!unit || unit.acted || unit.side !== state.active || state.result) return { ok: false, events: [] };

  const events: ScenarioEvent[] = [];
  delete unit.guard; // any order ends it
  delete unit.taking;
  const startedAt = { x: unit.x, y: unit.y };
  const quarry = action.then === 'attack' && !action.outright && action.targetId ? getUnit(state, action.targetId) : undefined;
  const back = !!quarry && ridesBack(state, unit, action.to, quarry);
  moveUnit(state, unit, action.to.x, action.to.y);
  scout(state); // from there it may see more of the enemy's plans
  if (startedAt.x !== unit.x || startedAt.y !== unit.y) {
    events.push(...fireEvents(state, 'afterAction', { kind: 'move', unit }));
  }

  let ctx: ActionContext = { kind: 'wait', unit };
  let struck: Point | undefined;
  const commanders = action.then === 'attack' ? commandersNow(state) : [];
  const outcome: ActionOutcome = { ok: true, events };

  const mine = action.torpedoed || startedAt.x !== unit.x || startedAt.y !== unit.y ? strikeMine(state, unit, action.torpedoed) : null;
  if (mine) {
    outcome.mine = mine;
    events.push(...fireEvents(state, 'afterAction', { kind: 'move', unit, mine }));
    if (mine.sunk || state.result) return outcome;
  }

  // an attack on a city wall and one on whoever stands on it are the same attack: it hits both, and it cannot go wide
  const aimed = action.then === 'attack' && action.targetId ? getUnit(state, action.targetId) : undefined;
  const wallAt = action.outright ? undefined : aimed ? { x: aimed.x, y: aimed.y } : action.then === 'work' && action.work === 'batter' ? action.at : undefined;
  const onWall = wallAt && strikesWall(state, unit, wallAt) ? unitAt(state, wallAt.x, wallAt.y) : undefined;

  const crab = crabIdOf(action.targetId);
  if (action.then === 'attack' && crab !== null) {
    const c = crabById(state, crab);
    if (c) {
      outcome.crab = strikeCrab(state, unit, c);
      if (outcome.crab.killed) checkVictory(state); // the war takes up where it left off
    } else wait(state, unit);
  } else if (wallAt && onWall) {
    struck = { x: wallAt.x, y: wallAt.y };
    const blow = batterOf(state, unit);
    const res = attack(state, unit, onWall);
    outcome.attack = res;
    ctx = { kind: 'attack', unit, target: onWall, attackResult: res };
    outcome.wall = batterWall(state, unit, wallAt, blow);
  } else if (action.then === 'attack' && action.targetId) {
    const target = getUnit(state, action.targetId);
    if (target) {
      struck = { x: target.x, y: target.y };
      const stray = action.outright ? null : strayTile(state, unit, target);
      const hit = stray ? unitAt(state, stray.x, stray.y) : target;
      if (stray) outcome.stray = stray;
      if (hit) {
        const res = attack(state, unit, hit, action.outright, !!stray);
        outcome.attack = res;
        // it went after a unit that gave ground: it looks the way it went
        if (res.gave?.followed) struck = { x: res.gave.from.x * 2 - action.to.x, y: res.gave.from.y * 2 - action.to.y };
        ctx = { kind: 'attack', unit, target: hit, attackResult: res };
      } else missed(state, unit, target);
      // a stone that comes down on a wall batters it, whoever it was thrown at
      if (can(unit.type, 'scatters') && can(unit.type, 'batters') && wallLeft(state, stray ?? struck) > 0) outcome.wall = batterWall(state, unit, stray ?? struck);
    } else {
      wait(state, unit);
    }
  } else if (action.then === 'capture') {
    const res = capture(state, unit, action.outright);
    outcome.captured = res.done;
    if (!res.done && res.left && !state.scenario.tutorial) unit.taking = true; // in a lesson every step is the player's
    ctx = { kind: 'capture', unit };
  } else if (action.then === 'work' && action.work && action.at) {
    const done = doWork(state, unit, action.work, action.at);
    if (done) outcome.work = done;
    else wait(state, unit);
    if (done && action.work === 'mine') {
      ctx = { kind: 'mine', unit };
      errandsAfterMine(state);
    }
  } else {
    wait(state, unit);
  }
  const falls = outcome.attack ? commandersFall(state, commanders) : [];
  if (falls.length) outcome.falls = falls;
  // whoever shoots from the saddle is gone again before anybody can come at them
  if (back && outcome.attack && !outcome.mine && !state.result && unit.hp > 0 && !unit.routed && !unitAt(state, startedAt.x, startedAt.y)) {
    outcome.attack.rode = { from: { x: unit.x, y: unit.y }, to: startedAt };
    Object.assign(unit, startedAt);
    state.log.push(`${unit.name} rides back out of reach.`);
  }
  if (action.guard && !unit.routed) unit.guard = true;
  settleFacing(state, unit, startedAt, action.face, struck);

  if (!state.result) events.push(...fireEvents(state, 'afterAction', ctx));
  const still = getUnit(state, unit.id);
  if (still && !state.result && leavesMap(state, still)) {
    escape(state, still);
    outcome.escaped = true;
  }
  if (state.fires?.length || state.units.some((u) => u.burning)) {
    outcome.burns = fireTick(state, unit.id);
    if (outcome.burns.some((b) => b.destroyed) && !state.result) checkVictory(state);
  }
  leadNews(state); // a commander who has left the field by this, into the log
  return outcome;
}
