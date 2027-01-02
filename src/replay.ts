// Replays. A battle follows from how it began, its seed and what was done in it, so a replay keeps those and plays
// them through the game's own rules again. It keeps what every step did to the units' strength as well: after a change
// to the rules or to a battle, an old replay still shows the fight that was fought.

import { performAction, type ActionOutcome, type UnitAction } from './engine/actions';
import { getDifficulty, type Difficulty } from './engine/difficulty';
import { crabTurn, liveCrabs, spawnCrab } from './engine/crab';
import { hasPart } from './engine/commander';
import { createGame, endTurn, type AdvancedRule } from './engine/rules';
import { faceAll, FACINGS } from './engine/facing';
import { otherSide } from './engine/sides';
import type { Design, GameResult, GameState, Scenario, Side, Task, Unit, UnitSpec } from './engine/types';
import { annihilationVersion } from './war/annihilation';
import { battleBefore as scenarioBefore, waitingBefore } from '@setting/scenario/before';
import { FALLS_SINCE, HITS_SINCE } from '@setting/units';
import { findBattle } from '@setting/scenario/index';
import { ARENA, arenaBattle, readSetup, type Setup } from './war/arena';


/** The battle as it was at a level of the rules. Before 70 every place had the same capture points. */
export const battleBefore = (sc: Scenario, rules: number): Scenario => {
  const then = scenarioBefore(sc, rules);
  return rules < 70 && then.objectives.some((o) => o.whole) ? { ...then, objectives: then.objectives.map((o) => ({ ...o, whole: undefined })) } : then;
};
import { withClimate } from '@setting/scenario/climate';

/** The nights of 0.3.6, where they were changed since. */
const NIGHTS_BEFORE: Record<string, number[]> = { 'chickamauga-1863': [7, 14], 'atlanta-1864': [14] };

/** Where Kirby Smith's men came in at First Bull Run before there was a train for them to come on. */
const beforeTrains = (sc: Scenario): Scenario =>
  sc.id !== 'bull-run-1861' ? sc : { ...sc, trains: undefined, reinforcements: sc.reinforcements.map((r) => (r.units[0].id === 'c_smith' ? { ...r, turn: 5, units: [{ ...r.units[0], x: 0, y: 13 }] } : r)) };

/** Fredericksburg when it began on December 13, with the bridges built and everybody over the river. Where each unit stood is in the replay. */
const beforeBridges = (sc: Scenario): Scenario => {
  if (sc.id !== 'fredericksburg-1862') return sc;
  const [over, ...later] = sc.reinforcements;
  return { ...sc, bridgeSite: undefined, nights: [14], units: [...sc.units, ...over.units], reinforcements: later.map((r) => ({ ...r, turn: r.turn - 4 })) };
};

/** What changed the battle: a unit's action, the end of a side's turn, a crab called up, its turn, or one sent home. */
export type StepKind = 'a' | 'e' | 'c' | 't' | 'd';

/** The kind, the action if it is one, and the units whose strength it changed: number, strength, ... with 0 for gone. */
type Step = [StepKind, number[], number[]];

/** What an army was about: the turn, the plan, the main objective ('' for none), whether it goes in, and each unit's number, task and place. */
type Head = [number, number, string, number, [number, number, string][], ([string, number] | null)?, [string, number, string?]?]; // the last two: the strategy, if there is one, and whether its second part has begun; and what he thinks the other side is up to, and how sure he is
/** What the computer's commander had ordered when this step was done: null if only targets changed, and whom units go for since: number, number + 1, ... with 0 for nobody. */
type Ordered = [number, Side, Head | null, number[]];

export interface Replay {
  v: 1;
  /** When it ended, in milliseconds, and the version of the game it was fought in. */
  when: number;
  build: string;
  battle: string;
  mode: Side | 'hotseat' | 'watch';
  /** Fought since cover blocks a shot, and guns can stun and start fires (December 24, 2026). One without it is played without any of that. 2: muskets start fires too. 3: nothing catches fire in the rain, and random battles have weather. 4: night falls in the longer battles. 5: random battles start at any time of day, and Chickamauga and Atlanta stay dark to the end. 6: rain puts fires out, and random battles can start with one. 7: the weather changes. 8: an ambulance's supplies go by the size of its army. 9: men in stumps and wire are hit harder. 10: the weather on turns 5 to 7 at Fort Sumter is what it was. 11: a fire in the barracks there spreads at the end of the fort's turn, and not in the rain. 12: a train brings Kirby Smith's men at First Bull Run. 13: Fredericksburg begins on December 11, with the bridges still to build. 14: Jackson's men throw rocks at Second Bull Run. 15: bayonet charges. 16: the cannonade and the charges at Gettysburg. 17: those at Spotsylvania, and Lee's guns on the road. 18: infantry digs in at Cold Harbor. 19: nobody in command at Five Forks. 20: an army cannot break while every objective it has to keep is at 20/20. 21: at Chancellorsville the Confederates cannot break before Jackson is up. 22: nor at Gettysburg before Pickett is, nor at Antietam before A. P. Hill is. 23: units that are not ready for an attack do not fire back (Chancellorsville). 24: rifle pits dug before the battle (Chancellorsville). 25: units sent away by an order nobody can countermand (Chickamauga). 26: Sailor's Creek and Appomattox Court House can be won by getting men away as they are now. 27: firing back takes nerve after the first time in a turn. 28: rifle pits and walls count for Nerve, a unit falls back through a friend, and a place is not taken in the turn its holder was driven off. 29: an army with most of its men still to come is not wiped out. 30: a commander counts for the Nerve of their units, and units that do not fight have one. 33: at Brandy Station Gregg's wing comes onto the map three turns later, and two Confederate detachments are units of their own. 34: Gettysburg has four more Union brigades. 35: at Chantilly a Union regiment starts at 7/10. 36: Seven Pines has three more Confederate brigades. 37: at Seven Pines the Confederates have to take the crossroads and Fair Oaks Station, not Savage's Station. 38: a unit gets away in the turn it is routed, from all but cavalry. 39: a unit turns to face the first attack on it in a turn. 40: at Gaines's Mill the Union army cannot break. 41: at Second Bull Run the Union wins when time runs out, and can break while it holds Henry Hill. 42: at Antietam the Confederate brigades are small. 43: at Chancellorsville the Union army can break while it holds the crossroads, and General Reynolds's two brigades do not come. 44: at Brandy Station neither side can break, and six Union cavalry brigades are small. 45: guns fire over earthworks, trenches and fort walls. 46: at the Wilderness the Union can break at 20/20, Burnside is late, and Longstreet's flank attack is a charge. 47: cavalry on horseback does twice the extra damage at a side and from behind. 48: at Appomattox Court House six units must get away, not five. 49: at Sailor's Creek seven, not six. 50: a unit is tended by one ambulance a turn. 55: in Rather Ancient a star of cover takes off as much however little health the target has left. 56: there a unit loses its attack power in fifths. 57: a unit gives ground only before an attack on the front it had before it turned. A game counts by HITS from its HITS_SINCE on (units.ts). 58: the first game does. 59: men on foot and horses go as far in both games, siege engines and siege ships stun, and the units of a commander who falls check their nerve in both (FALLS_SINCE). 60: a routed unit runs half as far as it can march. 61: a unit that is hemmed in surrenders. 62: an attack from a hill does more damage to whoever stands lower beside it. 63: Hasdrubal has a fourth unit of cavalry at Cannae. 64: units are green, regular or veteran. 67: five kinds of unit have another armor or toughness. 70: some places have 300 capture points. 74: a galley attacks at the corners of its tile too. 75: routed troops run toward their own side's edge of the map. 76: a unit does not fire back at an enemy at its side toward whom it can't turn. 77: everybody who fights on foot can take an objective. 78: javelineers and horse archers reach 3 tiles. */
  fires?: boolean | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 | 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63 | 64 | 65 | 66 | 67 | 68 | 69 | 70 | 71 | 72 | 73 | 74 | 75 | 76 | 77 | 78;
  /** Fought since a unit that got away counts as still in its army. */
  away?: boolean;
  /** Watched in historical mode, by its rules for fires. */
  historical?: boolean;
  /** The name of the campaign it was part of. */
  campaign?: string;
  /** A game of the arena: how it was set up, and which game of its run it was. */
  arena?: { setup: Setup; game: number };
  annihilation: boolean;
  advanced: AdvancedRule[];
  difficulty: Difficulty;
  /** Changes of difficulty in the middle of the battle: before which step, and to what. */
  changed?: [number, Difficulty][];
  seed: number;
  /** The ground it was fought on, in case the battle's map is changed later. */
  map: string[];
  labels: Scenario['labels'];
  objectives: Scenario['objectives'];
  turnLimit: number;
  computer?: Side;
  /** From which step the computer led another side, where somebody took the battle up in the middle of a replay. */
  taken?: [number, Side][];
  /** What a campaign added: a unit won, veterans' stars and careers. */
  extra?: UnitSpec[];
  veterans?: Scenario['veterans'];
  careers?: Scenario['careers'];
  /** Every unit's id. The rest of the replay names units by their place in this list. */
  ids: string[];
  /** The units at the start, the first ones in `ids`: x, y, strength, for each. */
  start: number[];
  fielded: Record<Side, number>;
  steps: Step[];
  /** The orders of the computer's commander (engine/commander.ts), as he gave them. A replay from before 1.30.1 has none. */
  orders?: Ordered[];
  /** How it ended. Null while it goes on, or when the giant crab won. */
  result: GameResult | null;
  turn: number;
  crab?: boolean;
}

const DOES: UnitAction['then'][] = ['attack', 'capture', 'wait', 'work'];
export const WORKS = ['bridge', 'burn', 'dig', 'mine', 'tend', 'douse', 'dismount', 'mount', 'spike', 'clear', 'pit', 'batter', 'land', 'relieve', 'give'] as const;

export const PLANS: Design['plan'][] = ['take', 'keep', 'fight', 'siege', 'leave'];
export const TASKS: Task['as'][] = ['take', 'keep', 'reserve', 'help', 'strike', 'fight', 'flank', 'bait', 'back'];

/** What each side's commander had ordered by this step, as Show commander orders draws it. */
export function ordersAt(replay: Replay, step: number): Partial<Record<Side, Design>> {
  const { ids } = replay;
  const out: Partial<Record<Side, Design>> = {};
  for (const [at, side, head, targets] of replay.orders ?? []) {
    if (at > step) break;
    if (head) {
      const [turn, plan, main, go, tasks, strategy, hunch] = head;
      const goesOn = out[side]?.turn === turn;
      out[side] = { turn, plan: PLANS[plan], main: main || null, go: !!go, ...(strategy ? { strategy: { id: strategy[0], go: !!strategy[1], since: turn } } : {}), ...(hunch ? { hunch: { id: hunch[0], sure: hunch[1], ...(hunch[2] ? { at: hunch[2] } : {}), seen: {}, stood: {} } } : {}), since: turn, sent: 0, tasks: Object.fromEntries(tasks.map(([u, as, place]) => [ids[u], { as: TASKS[as], place }])), targets: goesOn ? out[side]!.targets : {} };
    }
    const now = out[side]?.targets;
    if (now)
      for (let i = 0; i < targets.length; i += 2)
        if (targets[i + 1]) now[ids[targets[i]]] = ids[targets[i + 1] - 1];
        else delete now[ids[targets[i]]];
  }
  return out;
}

export interface HowFought {
  battle: string;
  mode: Replay['mode'];
  campaign?: string;
  arena?: Replay['arena'];
  annihilation: boolean;
  advanced: AdvancedRule[];
  historical?: boolean;
  extra?: UnitSpec[];
  build: string;
}

/** The strategy and what he thinks, as far as there are any. */
const lastOf = (d: Design): [] | [Head[5]] | [Head[5], Head[6]] => {
  const strategy: Head[5] = d.strategy ? [d.strategy.id, d.strategy.go ? 1 : 0] : null;
  if (!d.hunch?.id) return strategy ? [strategy] : [];
  const { id, at } = d.hunch;
  const sure = Math.round(d.hunch.sure * 100) / 100;
  return [strategy, at ? [id, sure, at] : [id, sure]];
};

/** Writes a replay down as the battle is fought. */
export class Recorder {
  readonly replay: Replay;
  private known = new Map<string, number>();
  private number = new Map<string, number>();
  private difficulty: Difficulty;
  /** The orders as they are written down so far. */
  private ordered: Partial<Record<Side, Design>> = {};

  /** From the start of a battle, or going on with the replay in a saved one. */
  constructor(state: GameState, how: HowFought, soFar?: Replay) {
    this.difficulty = getDifficulty();
    this.replay = soFar ?? {
      v: 1, when: 0, fires: state.sky ? 78 : 6, away: !state.scenario.oldAway, ...how, difficulty: this.difficulty, seed: state.rngState, map: state.scenario.map, labels: state.scenario.labels, objectives: state.scenario.objectives, turnLimit: Number.isFinite(state.scenario.turnLimit) ? state.scenario.turnLimit : 0, computer: state.computer,
      veterans: state.scenario.veterans, careers: state.scenario.careers, ids: state.units.map((u) => u.id), start: state.units.flatMap((u) => [u.x, u.y, u.hp]), fielded: { ...state.fielded }, steps: [], result: null, turn: 1,
    };
    this.replay.ids.forEach((id, i) => this.number.set(id, i));
    for (const u of state.units) this.known.set(u.id, u.hp);
    if (soFar) this.difficulty = soFar.changed?.at(-1)?.[1] ?? soFar.difficulty;
    this.ordered = ordersAt(this.replay, Infinity);
  }

  private numberOf(id: string): number {
    let n = this.number.get(id);
    if (n === undefined) {
      n = this.replay.ids.push(id) - 1;
      this.number.set(id, n);
    }
    return n;
  }

  /** Note a step that has just been done. */
  note(state: GameState, kind: StepKind, action?: UnitAction) {
    const d = getDifficulty();
    if (d !== this.difficulty) {
      (this.replay.changed ??= []).push([this.replay.steps.length, d]);
      this.difficulty = d;
    }
    const changes: number[] = [];
    const here = new Set<string>();
    for (const u of state.units) {
      here.add(u.id);
      if (this.known.get(u.id) === u.hp) continue;
      changes.push(this.numberOf(u.id), u.hp);
      this.known.set(u.id, u.hp);
    }
    for (const id of this.known.keys())
      if (!here.has(id)) {
        changes.push(this.numberOf(id), 0);
        this.known.delete(id);
      }
    if (action) this.noteOrders(state);
    this.replay.steps.push([kind, action ? this.write(action) : [], changes]);
    this.replay.turn = state.turn;
    if (state.crabbed) this.replay.crab = true;
  }

  /** Note what the commander of the side to move, if it has one, had ordered for the step about to be written: only what is new. */
  private noteOrders(state: GameState) {
    const side = state.active;
    const design = state.designs?.[side];
    if (design?.turn !== state.turn) return;
    const headOf = (d: Design): Head => [d.turn, PLANS.indexOf(d.plan), d.main ?? '', d.go ? 1 : 0, Object.entries(d.tasks).filter(([, t]) => hasPart(t)).map(([id, t]) => [this.numberOf(id), TASKS.indexOf(t.as), t.place]), ...lastOf(d)];
    const was = this.ordered[side];
    const head = headOf(design);
    const fresh = !was || JSON.stringify(headOf(was)) !== JSON.stringify(head);
    const [before, now] = [was?.turn === design.turn ? (was.targets ?? {}) : {}, design.targets ?? {}];
    const targets: number[] = [];
    for (const id of new Set([...Object.keys(before), ...Object.keys(now)])) if (before[id] !== now[id]) targets.push(this.numberOf(id), now[id] ? this.numberOf(now[id]) + 1 : 0);
    if (!fresh && !targets.length) return;
    (this.replay.orders ??= []).push([this.replay.steps.length, side, fresh ? head : null, targets]);
    this.ordered[side] = { ...design, tasks: { ...design.tasks }, targets: { ...now } };
  }

  /** unit, x, y, what it does, target (a unit's number, or below 0 for a crab), flags, work, x and y of the work */
  private write(a: UnitAction): number[] {
    const target = !a.targetId ? 0 : a.targetId.startsWith('crab:') ? -Number(a.targetId.slice(5)) : this.numberOf(a.targetId) + 1;
    // from 8 up: the way it was told to face, and whether it stays on guard, which decide how it stands when it is attacked (engine/facing.ts)
    const flags = (a.outright ? 1 : 0) + (a.torpedoed === undefined ? 0 : a.torpedoed ? 2 : 4) + (a.face ? (FACINGS.indexOf(a.face) + 1) * 8 : 0) + (a.guard ? 64 : 0);
    const out = [this.numberOf(a.unitId), a.to.x, a.to.y, DOES.indexOf(a.then), target, flags, ...(a.work && a.at ? [WORKS.indexOf(a.work) + 1, a.at.x, a.at.y] : [])];
    while (out.length > 4 && !out.at(-1)) if (a.work) break; else out.pop();
    return out;
  }

  /** Remember how far it is written. What this returns takes back everything noted since, and returns in turn what writes all of that down again. */
  mark(): () => () => void {
    const r = this.replay;
    const [steps, ids, changed, turn, crab] = [r.steps.length, r.ids.length, r.changed?.length ?? 0, r.turn, r.crab];
    const known = new Map(this.known);
    const orders = r.orders?.length ?? 0;
    const { difficulty } = this;
    return () => {
      const off = { steps: r.steps.slice(steps), orders: r.orders?.slice(orders), ids: r.ids.slice(ids), changed: r.changed?.slice(changed), turn: r.turn, crab: r.crab, known: new Map(this.known), difficulty: this.difficulty };
      r.steps.length = steps;
      if (orders) r.orders!.length = orders;
      else delete r.orders;
      this.ordered = ordersAt(r, Infinity);
      for (const id of r.ids.splice(ids)) this.number.delete(id);
      if (changed) r.changed!.length = changed;
      else delete r.changed;
      r.turn = turn;
      if (!crab) delete r.crab;
      this.known = new Map(known);
      this.difficulty = difficulty;
      return () => {
        r.steps = [...r.steps, ...off.steps];
        if (off.orders) r.orders = [...(r.orders ?? []), ...off.orders];
        if (off.changed) r.changed = [...(r.changed ?? []), ...off.changed];
        for (const id of off.ids) this.numberOf(id);
        r.turn = off.turn;
        if (off.crab) r.crab = off.crab;
        this.known = new Map(off.known);
        this.difficulty = off.difficulty;
        this.ordered = ordersAt(r, Infinity);
      };
    };
  }

  finish(result: GameResult | null, when: number): Replay {
    this.replay.result = result && { winner: result.winner, reason: result.reason, detail: result.detail };
    this.replay.when = when;
    return this.replay;
  }
}

/** A short name for a map, the same each time. */
function stamp(text: string): string {
  let h = 7;
  for (const c of text) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

/** Play a whole replay at once: the battle as it stood at the end, or null if it cannot be played. */
export function endOf(replay: Replay): GameState | null {
  const p = new Player(replay);
  const state = p.begin();
  if (state) p.skipTo(state, replay.steps.length);
  return state;
}

/** The step each turn begins with: the first, and the one after both sides have ended theirs. */
export function turnsOf(replay: Replay): number[] {
  const ends = replay.steps.flatMap(([kind], i) => (kind === 'e' ? [i + 1] : []));
  return [0, ...ends.filter((at, i) => i % 2 === 1 && at < replay.steps.length)];
}

/** The turn that a step belongs to, from 1. */
export const turnAt = (turns: number[], step: number): number => Math.max(1, turns.filter((t) => t <= step).length);

/** Whether the side that moves first is at it before this step, or the other: each ends its turn with an `e`. */
export const firstMoves = (replay: Replay, step: number): boolean => replay.steps.slice(0, step).filter(([kind]) => kind === 'e').length % 2 === 0;

/** Where a press of the button for a turn back (-1) or on (1) goes. Back goes to the start of the turn first, unless it has only just begun. */
export function turnOver(turns: number[], steps: number, at: number, by: 1 | -1): number {
  if (by > 0) return turns.find((t) => t > at) ?? steps;
  return turns.filter((t) => t < at - 2).at(-1) ?? 0;
}

/**
 * The battle a saved one goes on as: as it was when it began, by the level of its replay so far. One without a replay is from
 * before there were replays, unless its objectives are those the battle has today.
 */
export function battleAsSaved(sc: Scenario, saved: { state: { objectives?: unknown }; replay?: unknown }): Scenario {
  const r = saved.replay;
  if (r && typeof r === 'object') {
    // on the ground that it began on: what has been a mountain since may have a unit standing on it
    const { map, labels, fires } = r as Partial<Replay>;
    const then = battleBefore(sc, Number(fires ?? 0));
    if (!Array.isArray(map) || !map.length || map.join() === sc.map.join() || map.length !== sc.height || map.some((row) => typeof row !== 'string' || row.length !== sc.width)) return then;
    return { ...then, map, labels: Array.isArray(labels) ? labels : then.labels, oldMap: stamp(map.join()) };
  }
  const ids = Array.isArray(saved.state.objectives) ? saved.state.objectives.map((o) => (o as { id?: unknown } | null)?.id) : [];
  return ids.length === sc.objectives.length && ids.every((id, i) => id === sc.objectives[i].id) ? sc : battleBefore(sc, 0);
}

/**
 * The battle of a replay as it stood before step `at`, to be played on by `side` against the computer, by the rules it was fought by.
 * With it a copy of the replay up to there, for the recorder to go on with. The replay itself stays as it is. Null if this version of the
 * game does not have the battle.
 */
export function playFrom(replay: Replay, at: number, side: Side): { state: GameState; replay: Replay } | null {
  const { campaign: _, orders, changed, taken, crab: __, ...whole } = structuredClone(replay);
  // the last step ended the battle
  const steps = whole.steps.slice(0, Math.max(0, Math.min(at, whole.steps.length - (whole.result ? 1 : 0))));
  const before = <T extends { 0: number }>(list?: T[]) => list?.filter((x) => x[0] < steps.length);
  const cut: Replay = { ...whole, mode: side, steps, result: null };
  const [told, levels] = [before(orders), before(changed)];
  if (told?.length) cut.orders = told;
  if (levels?.length) cut.changed = levels;
  const player = new Player(cut);
  const state = player.begin();
  if (!state) return null;
  player.skipTo(state, steps.length);
  state.result = null;
  state.computer = otherSide(side);
  cut.taken = [...(before(taken) ?? []), [steps.length, state.computer]];
  // from here on it is played at the level that is set now, and the computer makes its own plans
  delete state.difficulty;
  delete state.designs;
  cut.turn = state.turn;
  if (state.crabbed) cut.crab = true;
  return { state, replay: cut };
}

/** Plays a replay, step by step. */
export class Player {
  /** The step to do next. */
  at = 0;
  /** Steps that went otherwise by today's rules than they did then, and were put right. */
  drifted = 0;
  private hp = new Map<string, number>();

  constructor(readonly replay: Replay) {}

  /** The battle as it began, or null if this version of the game does not have it. */
  begin(): GameState | null {
    const r = this.replay;
    let sc = r.battle === ARENA ? r.arena && arenaBattle(readSetup(r.arena.setup), r.arena.game) : findBattle(r.battle);
    if (!sc) return null;
    if (r.annihilation) sc = annihilationVersion(sc);
    if (r.advanced.length) sc = { ...sc, advanced: r.advanced };
    // a picture of the ground as it was then must not be taken for the one of today
    const moved = r.map.join() !== sc.map.join();
    if (moved) sc = { ...sc, map: r.map, width: r.map[0].length, height: r.map.length, labels: r.labels, objectives: r.objectives, trains: undefined, oldMap: stamp(r.map.join()) };
    const rules = Number(r.fires ?? 0);
    if (rules >= 7) sc = withClimate(sc);
    if (rules < 5 && NIGHTS_BEFORE[r.battle]) sc = { ...sc, nights: NIGHTS_BEFORE[r.battle] };
    if (rules < 4) sc = { ...sc, nights: undefined };
    if (rules < 64) sc = { ...sc, quality: undefined };
    sc = battleBefore(sc, rules);
    if (rules < 49 && sc.id === 'sailors-creek-1865' && sc.exit) sc = { ...sc, exit: { ...sc.exit, need: rules < 26 ? 8 : 6 } };
    if (rules < 26 && sc.id === 'appomattox-1865') sc = { ...sc, exit: undefined };
    else if (rules < 48 && sc.id === 'appomattox-1865' && sc.exit) sc = { ...sc, exit: { ...sc.exit, need: 5 } };
    if (rules < 25 || (rules < 31 && sc.id === 'crater-1864') || (rules < 32 && sc.id === 'gettysburg-1863')) sc = { ...sc, errand: undefined };
    if (rules < 24) sc = { ...sc, pits: undefined };
    if (rules < 23) sc = { ...sc, unready: undefined };
    sc = waitingBefore(sc, rules);
    if (rules < 19) sc = { ...sc, leaderless: undefined };
    if (rules < 18) sc = { ...sc, allDig: undefined };
    if (rules < 17) sc = { ...sc, hitched: undefined, charges: sc.id === 'spotsylvania-1864' ? undefined : sc.charges };
    if (rules < 16) sc = { ...sc, cannonade: undefined, charges: sc.id === 'gettysburg-1863' ? undefined : sc.charges };
    if (rules < 15) sc = { ...sc, charges: undefined };
    if (rules < 14) sc = { ...sc, rocks: undefined };
    if (rules < 13) sc = beforeBridges(sc);
    if (rules < 12) sc = beforeTrains(sc);
    sc = { ...sc, asItWas: r.historical, oldAid: rules < 8 || undefined, oldCorners: rules < 74 || undefined, oldFlight: rules < 75 || undefined, oldSide: rules < 76 || undefined, oldTakers: rules < 77 || undefined, oldReach: rules < 78 || undefined, oldAway: !r.away || undefined, oldWire: rules < 9 || undefined, oldShower: rules < 10 || undefined, oldBlaze: rules < 11 || undefined, oldBreak: rules < 20 || undefined, oldReply: rules < 27 || undefined, oldNerve: rules < 28 || undefined, oldWipe: rules < 29 || undefined, oldLead: rules < 30 || undefined, oldRout: rules < 38 || undefined, oldRun: rules < 60 || undefined, oldYield: rules < 61 || undefined, oldQuality: rules < 64 || undefined, oldHeld: rules < 65 || undefined, oldPoints: rules < 66 || undefined, oldGrit: rules < 67 || undefined, oldZone: rules < 68 || undefined, oldGround: rules < 72 || undefined, oldClosing: rules < 69 || undefined, oldFront: rules < 39 || undefined, oldWalls: rules < 45 || undefined, oldRide: rules < 47 || undefined, oldTend: rules < 50 || undefined, oldPivot: rules < 51 || undefined, oldHits: rules < HITS_SINCE || undefined, oldCharge: rules < 53 || undefined, oldFall: rules < 54 || undefined, noFalls: rules < FALLS_SINCE || undefined, oldPace: rules < 59 || undefined, oldCover: rules < 55 || undefined, oldPower: rules < 56 || undefined, oldGive: rules < 57 || undefined, oldSlope: rules < 62 || undefined, oldTaken: rules < 73 || undefined, fireRules: rules >= 6 ? undefined : (Math.min(rules, 3) as 0 | 1 | 2 | 3), ...(rules < 6 ? { startFires: undefined } : {}), turnLimit: r.turnLimit || Infinity, veterans: r.veterans, careers: r.careers };
    let state: GameState;
    try {
      state = createGame(sc, r.seed, r.extra ?? []);
    } catch {
      return null; // a map with something on it that this version does not know
    }
    state.units = state.units.filter((u) => {
      const i = r.ids.indexOf(u.id);
      if (i < 0 || i * 3 >= r.start.length) return false;
      [u.x, u.y, u.hp] = r.start.slice(i * 3, i * 3 + 3);
      u.start = u.hp;
      u.home = { x: u.x, y: u.y };
      this.hp.set(u.id, u.hp);
      return true;
    });
    faceAll(state); // from where they really began
    state.fielded = { ...r.fielded };
    state.computer = r.computer;
    state.difficulty = r.difficulty;
    return state;
  }

  /** Play on to this step at once, or to the end of the crabs' turn if it is in the middle of that. */
  skipTo(state: GameState, step: number) {
    while (this.next && this.at < step) {
      const { next, action } = this;
      if (next === 'a') this.run(state, 'a', () => performAction(state, action!));
      else if (next === 'c') this.run(state, 'c', () => spawnCrab(state));
      else if (next === 'e') this.run(state, 'e', () => endTurn(state));
      else if (next === 'd') this.run(state, 'd', () => this.sendHome(state));
      else {
        for (const c of liveCrabs(state)) if (this.next === 't') this.run(state, 't', () => crabTurn(state, c));
        this.passCrabs(state);
      }
    }
  }

  /** How many steps of a kind come next. */
  ahead(kind: StepKind): number {
    let n = 0;
    while (this.replay.steps[this.at + n]?.[0] === kind) n++;
    return n;
  }

  /** The newest crab goes home. */
  sendHome(state: GameState) {
    const c = liveCrabs(state).pop();
    if (c) c.hp = 0;
  }

  /** Do what is left of the crabs' turn without them, if by today's rules they are dead already. */
  passCrabs(state: GameState) {
    while (this.next === 't' || this.next === 'd') this.run(state, this.next, () => undefined);
  }

  get next(): StepKind | null {
    return this.replay.steps[this.at]?.[0] ?? null;
  }

  /** The action to do next, if that is what comes next. */
  get action(): UnitAction | null {
    const step = this.replay.steps[this.at];
    if (step?.[0] !== 'a') return null;
    const { ids } = this.replay;
    const [unit, x, y, does, target = 0, flags = 0, work = 0, wx = 0, wy = 0] = step[1];
    return {
      unitId: ids[unit],
      to: { x, y },
      then: DOES[does],
      ...(target ? { targetId: target < 0 ? `crab:${-target}` : ids[target - 1] } : {}),
      ...(flags & 1 ? { outright: true } : {}),
      ...(flags & 6 ? { torpedoed: !!(flags & 2) } : {}),
      ...(flags & 56 ? { face: FACINGS[((flags & 56) >> 3) - 1] } : {}),
      ...(flags & 64 ? { guard: true } : {}),
      ...(work ? { work: WORKS[work - 1], at: { x: wx, y: wy } } : {}),
    };
  }

  /** Do the next step with `act`, and see that it ends as it did then. */
  run<T>(state: GameState, kind: StepKind, act: () => T): T {
    const step = this.replay.steps[this.at];
    if (step?.[0] !== kind) return act();
    for (const [i, d] of this.replay.changed ?? []) if (i === this.at) state.difficulty = d;
    for (const [i, side] of this.replay.taken ?? []) if (i === this.at) state.computer = side;
    if (step[0] === 'a') {
      const u = state.units.find((v) => v.id === this.replay.ids[step[1][0]]);
      if (u) u.acted = false;
    }
    state.result = null;
    const before = new Map(state.units.map((u) => [u.id, { ...u }]));
    const out = act();
    this.at++;
    // not allowed any more: the unit goes where it went all the same
    if (step[0] === 'a' && !(out as ActionOutcome | undefined)?.ok) {
      const u = state.units.find((v) => v.id === this.replay.ids[step[1][0]]);
      if (u && !state.units.some((v) => v !== u && v.x === step[1][1] && v.y === step[1][2])) [u.x, u.y] = [step[1][1], step[1][2]];
    }
    for (let i = 0; i < step[2].length; i += 2) {
      const id = this.replay.ids[step[2][i]];
      if (step[2][i + 1]) this.hp.set(id, step[2][i + 1]);
      else this.hp.delete(id);
    }
    if (this.settle(state, before, kind === 'a' ? this.replay.steps[this.at - 1][1] : null)) {
      this.drifted++;
      this.correct(out as ActionOutcome | undefined, before, kind);
    }
    if (this.at >= this.replay.steps.length) state.result = this.replay.result;
    else state.result = null;
    return out;
  }

  /** Give every unit the strength it had then. Whether that changed anything. */
  private settle(state: GameState, before: Map<string, Unit>, action: number[] | null): boolean {
    let changed = false;
    const here = new Set(state.units.map((u) => u.id));
    for (const [id, hp] of this.hp) {
      const was = before.get(id);
      if (here.has(id) || !was) continue;
      const [x, y] = action && this.replay.ids[action[0]] === id ? action.slice(1) : [was.x, was.y];
      state.units.push({ ...was, x, y, hp, acted: true });
      changed = true;
    }
    state.units = state.units.filter((u) => {
      const hp = this.hp.get(u.id);
      if (hp === u.hp) return true;
      changed = true;
      if (hp) u.hp = hp;
      return !!hp;
    });
    return changed;
  }

  /** The numbers shown over an attack, when they were others then. */
  private correct(out: ActionOutcome | undefined, before: Map<string, Unit>, kind: StepKind) {
    const action = this.replay.steps[this.at - 1][1];
    if (kind !== 'a' || !out?.attack || !action[4]) return;
    const lost = (n: number) => {
      const id = this.replay.ids[n];
      return Math.max(0, (before.get(id)?.hp ?? 0) - (this.hp.get(id) ?? 0));
    };
    out.attack.damage = lost(action[4] - 1);
    out.attack.counter = lost(action[0]);
    out.attack.defenderDestroyed = !this.hp.has(this.replay.ids[action[4] - 1]);
    out.attack.attackerDestroyed = !this.hp.has(this.replay.ids[action[0]]);
  }
}
