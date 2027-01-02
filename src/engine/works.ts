// Engineers' work: laying bridges, burning them, digging earthworks, and setting and clearing spiked logs. And the ambulances', tending the wounded,
// and the cavalry's, getting off their horses and on again. The engineers' is a turn's work for those who have not moved, on a tile next to them
// (or, for earthworks, the tile they stand on). The changes are kept in
// state.works, so a saved battle can put them back on the map.

import { blazing, fireNear } from './blaze';
import { crabAlive } from './crab';
import { ablazeAt } from './wildfire';
import { recordLoss } from './casualties';
import { AID_SHARE, AID_STRENGTH, BLAST_DAMAGE, BLAST_EDGE_DAMAGE, BLAST_REACH, GIVE_CUT, UNIT_STATS } from './data';
import { checkVictory, coverAt, fights, groundAt, hasRule, inBounds, inLine, isBoat, key, manhattan, MAX_COVER, neighbors, pitAt, terrainAt, unitAt } from './rules';
import type { GameState, Point, Side, Terrain, Unit, UnitType, Work } from './types';
import { can } from './kinds';
import { powerOf } from './hits';
import { HITS } from '@setting/units';

export type WorkKind = 'bridge' | 'burn' | 'dig' | 'pit' | 'mine' | 'tend' | 'douse' | 'dismount' | 'mount' | 'spike' | 'clear' | 'batter' | 'land' | 'relieve' | 'give';

/** Water a bridge can be laid over. */
const BRIDGEABLE: Terrain[] = ['river', 'water'];
/** Open ground, trees or a road that earthworks can be dug across. */
const DIGGABLE: Terrain[] = ['plain', 'woods', 'corn', 'stubble', 'road'];
/** Open ground that spiked logs can be set on. */
const SPIKABLE: Terrain[] = ['plain', 'road'];

/** What a ram at full strength knocks off a wall in a turn. One at half strength does half of it, and never less than 1. */
export const BATTER = 5;

export const WORK_LABEL: Record<WorkKind, string> = { bridge: 'Lay bridge', burn: 'Burn bridge', dig: 'Dig in', pit: 'Dig rifle pits', mine: 'Fire mine', tend: 'Tend wounded', douse: 'Put out fire', dismount: 'Dismount', mount: 'Mount up', spike: 'Spiked Logs', clear: 'Clear logs', batter: 'Attack', land: 'Land troops', relieve: 'Relieve', give: 'Give ground' };

export const WORK_HELP: Record<WorkKind, string> = {
  bridge: 'Lay a pontoon bridge on the creek or deep water next to the engineers. Anyone can cross it from next turn. Wide water takes a bridge a tile at a time: drag over all of it, and they build it by themselves.',
  burn: 'Burn the bridge next to the engineers, so no one can cross there. It cannot have anyone on it.',
  dig: 'Dig earthworks here or next door, in fields, woods or across a road: 3 stars of cover, like a sunken road. Friends can be standing there.',
  pit: 'Dig rifle pits where the unit stands, in fields, corn or woods, or on a road: 1 star of cover more, for whoever stands there. It takes the whole turn, and cannot be done with an enemy next to the unit.',
  mine: 'Light the fuse. The enemy on top of the mine is all but wiped out, those beside it are hurt, and all within 3 tiles are stunned: they cannot fire back, or do anything on their next turn. It leaves a deep crater, which is a bad place to stop.',
  tend: `Bring wounded men of a unit beside the ambulance back to the ranks: up to ${AID_STRENGTH} health, never more than it started with. It must not have attacked this turn, nor been tended in it, and it rests until the next. An ambulance has supplies for ${Math.round(AID_SHARE * 100)}% of the health its army has brought to the field.`,
  douse: 'Put out a fire in the barracks, here or next door. Infantry and engineers can do it after moving. If too much burns at once, the fire reaches the powder magazine.',
  spike: 'Set logs with sharpened stakes on a free tile of field or road next door. Men on foot push through slowly and are hit 20% harder there, and horses, guns and wagons cannot cross: not the enemy\'s, and not yours.',
  clear: 'Clear away spiked logs next door, or where the engineers stand, whoever set them. The ground is as it was before.',
  dismount: 'Dismount and fight on foot from next turn: slower, but able to take objectives. The unit is done for this turn.',
  batter: `Attack a city wall next to the unit, diagonally too for a ship, or within its range if it throws stones: up to ${BATTER} off the wall's strength, which is shown on its bar, less if the unit is hurt, and its full damage to whoever stands on that part of the wall. At 0 the wall is a breach, which men on foot can climb.`,
  land: 'Put the troops aboard ashore on a free tile next to the ship: a breach, a quay or a beach. From then on the unit is those troops, and the ship is gone. They are done for this turn.',
  relieve: 'Change places with a worn unit of the same army\'s lines next door, which may have attacked this turn already: this one goes into the line, and the worn one comes back to where this one stood. Both are done for this turn.',
  give: `Be ready to step back. Until your next turn, an attack on the unit's front does ${Math.round(GIVE_CUT * 100)}% less damage and never tests its nerve. The unit goes back a tile, and the attacker has to follow it. That can draw the enemy in between your other units. It does not work at the side, from behind, or with no free tile to go to.`,
  mount: 'Back on the horses: from next turn the unit rides again, and can no longer take objectives. It is done for this turn.',
};

/** The strength a tile of city wall starts with: the battle's, or that of the stretch it belongs to. 0 where there is no wall. */
export function wallFull(state: GameState, at: Point): number {
  const walls = state.scenario.walls;
  if (!walls) return 0;
  const part = walls.parts?.find(({ area: [x0, y0, x1, y1] }) => at.x >= x0 && at.x <= x1 && at.y >= y0 && at.y <= y1);
  return part?.strength ?? walls.strength;
}

/** The strength a tile of city wall has left. 0 where no wall stands. */
export function wallLeft(state: GameState, at: Point): number {
  if (terrainAt(state, at.x, at.y) !== 'wall') return 0;
  return state.works?.filter((w) => w.x === at.x && w.y === at.y && w.wall !== undefined).pop()?.wall ?? wallFull(state, at);
}

/** What this unit would knock off a wall now. */
export const batterOf = (state: GameState, u: Pick<Unit, 'hp'>): number => Math.max(1, Math.round(BATTER * (HITS && !state.scenario.oldPower ? powerOf(state, u.hp) : u.hp / 100)));

/** Every tile up to `range` tiles from `p`, itself too. */
export function tilesWithin(state: GameState, p: Point, range: number): Point[] {
  const tiles: Point[] = [];
  for (let y = Math.max(0, p.y - range); y <= Math.min(state.scenario.height - 1, p.y + range); y++)
    for (let x = Math.max(0, p.x - range); x <= Math.min(state.scenario.width - 1, p.x + range); x++) if (manhattan(p, { x, y }) <= range) tiles.push({ x, y });
  return tiles;
}

/** The tiles around `p` that a kind which batters gets at without throwing: those beside it, and for a ship, which can lie across a corner, the diagonal ones. */
export function ramTiles(state: GameState, type: UnitType, p: Point): Point[] {
  const { width, height } = state.scenario;
  const corners = can(type, 'sails') ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => ({ x: p.x + x, y: p.y + y })) : [];
  return [...neighbors(state, p.x, p.y), ...corners.filter((c) => c.x >= 0 && c.y >= 0 && c.x < width && c.y < height)];
}

/**
 * The walls a ram could batter from `from`: those around it (`ramTiles`), and it can move up to them first. A kind that throws from a distance
 * also batters any wall within its range, from where it stands if it cannot move and fire. Only where the battle's walls can fall, and never a wall of its own side's.
 */
function wallsNear(state: GameState, u: Unit, from: Point): Point[] {
  if (!can(u.type, 'batters') || u.acted || u.routed || !state.scenario.walls || state.scenario.walls.side === u.side || crabAlive(state)) return [];
  const beside = ramTiles(state, u.type, from).filter((p) => wallLeft(state, p) > 0);
  const { minRange, maxRange, indirect } = UNIT_STATS[u.type];
  if (maxRange < 2 || (indirect && (from.x !== u.x || from.y !== u.y))) return beside;
  return [...beside, ...tilesWithin(state, from, maxRange).filter((p) => manhattan(from, p) >= Math.max(2, minRange) && wallLeft(state, p) > 0)];
}

/** Whether an attack by this unit from where it stands on whoever is at `at` is an attack on the wall under them: then it cannot go wide, and it batters the wall too. */
export const strikesWall = (state: GameState, u: Unit, at: Point): boolean => can(u.type, 'batters') && !u.routed && wallsNear(state, { ...u, acted: false }, u).some((p) => p.x === at.x && p.y === at.y);

/** This unit's blow at the wall at `at`, whether it was aimed there or came down there. */
export function batterWall(state: GameState, u: Unit, at: Point, blow = batterOf(state, u)): Work {
  const left = Math.max(0, wallLeft(state, at) - blow);
  // a wall that still stands is the same ground with less of it: the grid is replaced all the same, so that its picture is drawn again
  const work: Work = left ? { x: at.x, y: at.y, terrain: 'wall', was: 'wall', wall: left } : { x: at.x, y: at.y, terrain: 'breach', was: 'wall' };
  (state.works ??= []).push(work);
  setTerrain(state, at, work.terrain);
  state.log.push(left ? `${u.name} batters the wall: ${left} of its ${wallFull(state, at)} strength left.` : `${u.name} breaks the wall!`);
  return work;
}

/** Where a ship could put its troops ashore from `from`: a free tile next to it that they can stand on. It can move there first. */
function landings(state: GameState, u: Unit, from: Point): Point[] {
  const troops = u.carries;
  if (!troops || u.acted || u.routed || crabAlive(state)) return [];
  return neighbors(state, from.x, from.y).filter((p) => isFinite(groundAt(state, p.x, p.y).cost[troops]) && !unitAt(state, p.x, p.y) && !ablazeAt(state, p));
}

/** Whether a unit is one of those that change places in the line, and stands ready to be moved. */
const inLines = (u: Unit): boolean => can(u.type, 'relieves') && !u.routed && !u.errand;

/** The worn units that this one could relieve from `from`: its own kind of men next to it, with less health than it has. It can move there first. */
function worn(state: GameState, u: Unit, from: Point): Point[] {
  if (!inLines(u) || u.acted || crabAlive(state)) return [];
  return neighbors(state, from.x, from.y).filter((p) => {
    const v = unitAt(state, p.x, p.y);
    return !!v && v.id !== u.id && v.side === u.side && inLines(v) && v.hp < u.hp;
  });
}

/** Two units change places in the line, and with them what the computer has them do there. */
function relieve(state: GameState, u: Unit, v: Unit): void {
  [u.x, u.y, v.x, v.y] = [v.x, v.y, u.x, u.y];
  [u.order, v.order] = [v.order, u.order];
  [u.home, v.home] = [v.home, u.home];
  for (const w of [u, v]) {
    delete w.guard;
    delete w.taking;
    delete w.march;
    delete w.via;
    w.acted = w.moved = true;
  }
  state.log.push(`${u.name} relieves ${v.name}.`);
}

/** Whether this unit can work this turn from `from`: engineers who have not moved and stay put. */
export function canWorkFrom(state: GameState, u: Unit, from: Point): boolean {
  return can(u.type, 'builds') && !u.moved && !u.acted && from.x === u.x && from.y === u.y && !crabAlive(state);
}

/** Strength an ambulance could bring back in the whole battle: it grows as its side's reinforcements arrive. In whole health, as the player counts. */
export const aidTotal = (state: GameState, u: Unit): number => Math.round((AID_SHARE * state.fielded[u.side]) / 10) * 10;

/** Strength an ambulance still has supplies for. */
export const aidLeft = (state: GameState, u: Unit): number => Math.max(0, aidTotal(state, u) - (u.tended ?? 0));

/** Strength this unit would get back if the ambulance `u` tended it now; 0 if it cannot be tended. */
export const aidFor = (state: GameState, u: Unit, v: Unit): number =>
  fights(v) && !isBoat(v) && !v.fired && !v.stunned && (!v.nursed || !!state.scenario.oldTend) ? Math.max(0, Math.min(state.scenario.oldAid ? 10 : AID_STRENGTH, aidLeft(state, u), (v.start ?? 100) - v.hp)) : 0;

/** The units an ambulance could tend from `from`: it can move first, unlike engineers. */
function patients(state: GameState, u: Unit, from: Point): Point[] {
  if (!can(u.type, 'heals') || u.acted || u.routed || !aidLeft(state, u) || crabAlive(state)) return [];
  return neighbors(state, from.x, from.y).filter((p) => {
    const v = unitAt(state, p.x, p.y);
    return !!v && v.side === u.side && aidFor(state, u, v) > 0;
  });
}

/** Whether this is a rider who can get down in this battle, and take a place on foot. */
export const getsDown = (state: GameState, u: Unit): boolean => !!UNIT_STATS[u.type].afoot && hasRule(state, 'dismount');

/** The kind it is again once it mounts: what it got down as, or what its kind rides, or nothing for who has no horse. */
export const mountOf = (u: Unit): UnitType | undefined => u.rode ?? UNIT_STATS[u.type].mounted;

/** Whether this unit could get off its horses, or on them, at `at`: after moving too, and only where it can be both. */
const canChange = (state: GameState, u: Unit, at: Point, to: UnitType | undefined): boolean =>
  !!to && !u.acted && hasRule(state, 'dismount') && !crabAlive(state) && [u.type, to].every((t) => isFinite(groundAt(state, at.x, at.y).cost[t]));

/** Whether this is infantry that can dig itself in without engineers (Scenario.allDig): it has to stay where it is, like them. */
const digsItself = (state: GameState, u: Unit, from: Point): boolean =>
  can(u.type, 'digs') && state.turn >= (state.scenario.allDig ?? Infinity) && !u.moved && !u.acted && from.x === u.x && from.y === u.y && !crabAlive(state);

/**
 * Whether infantry could dig rifle pits where it stands: it must not have moved or acted, no enemy that can fight may be next to it,
 * and the ground must be such as a spade goes into, with no pits in it yet and less than 3 stars of cover.
 */
function pitsHere(state: GameState, u: Unit, from: Point): boolean {
  if (!can(u.type, 'digs') || u.moved || u.acted || from.x !== u.x || from.y !== u.y || crabAlive(state)) return false;
  if (state.scenario.tutorial || digsItself(state, u, from)) return false;
  if (!DIGGABLE.includes(terrainAt(state, u.x, u.y)) || pitAt(state, u.x, u.y) || coverAt(state, u.x, u.y) >= MAX_COVER || ablazeAt(state, u)) return false;
  return !neighbors(state, u.x, u.y).some((p) => {
    const v = unitAt(state, p.x, p.y);
    return !!v && v.side !== u.side && fights(v);
  });
}

/** The tiles this unit could do this kind of work on from `from`. */
export function workTiles(state: GameState, u: Unit, from: Point, kind: WorkKind): Point[] {
  if (kind === 'tend') return patients(state, u, from);
  if (kind === 'batter') return wallsNear(state, u, from);
  if (kind === 'land') return landings(state, u, from);
  if (kind === 'relieve') return worn(state, u, from);
  if (kind === 'give') return can(u.type, 'givesGround') && !u.acted && !u.routed && !crabAlive(state) ? [{ x: from.x, y: from.y }] : [];
  if (kind === 'dismount' || kind === 'mount') return canChange(state, u, from, kind === 'mount' ? mountOf(u) : UNIT_STATS[u.type].afoot) ? [from] : [];
  if (kind === 'douse') return crabAlive(state) ? [] : fireNear(state, u, from);
  if (kind === 'pit') return pitsHere(state, u, from) ? [{ x: from.x, y: from.y }] : [];
  if (kind === 'dig' && digsItself(state, u, from)) return worksHere(state, u, from, 'dig', from) ? [{ x: from.x, y: from.y }] : [];
  if (!canWorkFrom(state, u, from)) return [];
  if (kind !== 'mine' && kind !== 'bridge' && kind !== 'burn') return groundWork(state, u, from, kind).filter((p) => !ablazeAt(state, p));
  const around = neighbors(state, from.x, from.y);
  if (kind === 'bridge') return around.filter((p) => worksHere(state, u, from, kind, p)); // from dry land or a bridge, out over the water
  if (kind === 'mine') return mineReady(state, u.side) && from.x === state.scenario.mine!.from.x && from.y === state.scenario.mine!.from.y ? [from] : [];
  if (kind === 'burn') return around.filter((p) => terrainAt(state, p.x, p.y) === 'bridge' && !unitAt(state, p.x, p.y));
  return [];
}

/** Where engineers could set or clear logs, or dig. */
function groundWork(state: GameState, u: Unit, from: Point, kind: WorkKind): Point[] {
  const around = neighbors(state, from.x, from.y);
  if (kind === 'spike') return around.filter((p) => worksHere(state, u, from, kind, p));
  if (kind === 'clear') return [from, ...around].filter((p) => terrainAt(state, p.x, p.y) === 'spikes' && (unitAt(state, p.x, p.y)?.side ?? u.side) === u.side);
  return [from, ...around].filter((p) => worksHere(state, u, from, 'dig', p));
}

/** Work that can be ordered along a line (line.ts). */
export type LineWork = 'dig' | 'spike' | 'bridge';
const GROUND: Record<LineWork, Terrain[]> = { dig: DIGGABLE, spike: SPIKABLE, bridge: BRIDGEABLE };

/** Whether `p` can be dug, have logs set on it or be bridged, whoever is there. Nobody bridges a harbor under fire. */
export const couldWork = (state: GameState, kind: LineWork, p: Point): boolean => GROUND[kind].includes(terrainAt(state, p.x, p.y)) && !(kind === 'bridge' && state.scenario.barracks);

/** Whether engineers could dig, set logs or lay a bridge at `p` now, were they at `from`: logs and bridges need the place free, and trenches need it free of the enemy. */
export function worksHere(state: GameState, u: Unit, from: Point, kind: LineWork, p: Point): boolean {
  if (!couldWork(state, kind, p) || ablazeAt(state, p)) return false;
  const other = p.x === from.x && p.y === from.y ? u : unitAt(state, p.x, p.y);
  if (other?.id === u.id && (p.x !== from.x || p.y !== from.y)) return true; // where they stand now, once they have left
  return !other || (kind === 'dig' && other.side === u.side);
}

/** Whether a side's mine has yet to go off. */
export const mineReady = (state: GameState, side: Side): boolean => state.scenario.mine?.side === side && !state.works?.some((w) => w.terrain === 'crater');

/** The mine goes off: the pit, and what it does to everyone near. Returns the first tile's change, with who was hurt. */
function fireMine(state: GameState, u: Unit): Work {
  const { crater, side } = state.scenario.mine!;
  const pits: Work[] = crater.map((p) => ({ x: p.x, y: p.y, terrain: 'crater', was: terrainAt(state, p.x, p.y), turn: state.turn }));
  for (const w of pits) setTerrain(state, w, 'crater');
  (state.works ??= []).push(...pits);
  u.acted = true;
  u.moved = true;
  state.log.push(`${u.name} fires the mine!`);
  const blast: NonNullable<Work['blast']> = [];
  for (const v of state.units) {
    const near = Math.min(...crater.map((p) => manhattan(p, v)));
    if (near <= BLAST_REACH && v.side !== side) v.stunned = true;
    const damage = Math.min(v.hp, near === 0 ? BLAST_DAMAGE : near === 1 ? BLAST_EDGE_DAMAGE : 0);
    if (!damage) continue;
    v.hp -= damage;
    if (v.side !== side) state.dealt[u.id] = (state.dealt[u.id] ?? 0) + damage;
    recordLoss(state, v.side, v.type, damage, v.hp <= 0);
    blast.push({ id: v.id, x: v.x, y: v.y, damage, destroyed: v.hp <= 0 });
  }
  state.units = state.units.filter((v) => v.hp > 0);
  checkVictory(state);
  return { ...pits[0], blast };
}

/** Every kind of work the unit could do from `from`, with its tiles. */
export function workOptions(state: GameState, u: Unit, from: Point): { kind: WorkKind; tiles: Point[] }[] {
  return (['douse', 'tend', 'mine', 'batter', 'land', 'relieve', 'give', 'bridge', 'burn', 'dig', 'pit', 'spike', 'clear', 'dismount', 'mount'] as WorkKind[]).map((kind) => ({ kind, tiles: workTiles(state, u, from, kind) })).filter((o) => o.tiles.length);
}

/** What a burned bridge leaves: deep water if it was laid on it or stands in it, else a creek. */
function underBridge(state: GameState, at: Point): Terrain {
  const laid = state.works?.filter((w) => w.x === at.x && w.y === at.y && w.terrain === 'bridge').pop();
  if (laid) return laid.was;
  const wide = neighbors(state, at.x, at.y).filter((p) => terrainAt(state, p.x, p.y) === 'water').length;
  return wide ? 'water' : 'river';
}

/** What was there before the spiked logs: fields, if they were on the map from the start. */
export const underLogs = (state: GameState, at: Point): Terrain => state.works?.filter((w) => w.x === at.x && w.y === at.y && w.terrain === 'spikes').pop()?.was ?? 'plain';

/** Change one tile. The terrain grid is replaced, not changed in place, so anything cached by it is worked out again. */
export function setTerrain(state: GameState, at: Point, t: Terrain): void {
  state.terrain = state.terrain.map((row, y) => (y === at.y ? row.map((c, x) => (x === at.x ? t : c)) : row));
}

/** An ambulance sees to a unit's wounded. The ground stays as it is, so this is not kept in state.works. */
function tend(state: GameState, u: Unit, v: Unit, ground: Terrain): Work {
  const healed = aidFor(state, u, v);
  v.hp += healed;
  // it rests for the turn, or a tended unit could go straight back into the fight
  v.acted = v.moved = true;
  v.nursed = true; // and one ambulance a turn is all it gets
  u.acted = u.moved = true;
  u.tended = (u.tended ?? 0) + healed;
  state.log.push(`${u.name} tends ${v.name}: +${healed}%`);
  return { x: v.x, y: v.y, terrain: ground, was: ground, healed };
}

/** Do the work, if it can be done. Returns the change, or null. */
export function doWork(state: GameState, u: Unit, kind: WorkKind, at: Point): Work | null {
  if (!inBounds(state, at.x, at.y) || !workTiles(state, u, { x: u.x, y: u.y }, kind).some((p) => p.x === at.x && p.y === at.y)) return null;
  if (kind === 'mine') return fireMine(state, u);
  const was = terrainAt(state, at.x, at.y);
  if (kind === 'dismount' || kind === 'mount') {
    const before = u.type;
    u.type = (kind === 'mount' ? mountOf(u) : UNIT_STATS[u.type].afoot) ?? u.type;
    u.rode = kind === 'mount' ? undefined : before;
    u.acted = u.moved = true;
    state.log.push(`${u.name} ${kind === 'mount' ? 'mounts up' : 'dismounts'}.`);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'douse') {
    // the ground stays as it is, so this is not kept in state.works
    state.blaze = blazing(state).filter((b) => b.x !== at.x || b.y !== at.y);
    u.acted = u.moved = true;
    state.log.push(`${u.name} puts out a fire.`);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'tend') return tend(state, u, unitAt(state, at.x, at.y)!, was);
  if (kind === 'batter') {
    u.acted = u.moved = true;
    return batterWall(state, u, at);
  }
  if (kind === 'relieve') {
    relieve(state, u, unitAt(state, at.x, at.y)!);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'give') {
    u.yields = u.acted = u.moved = true;
    state.log.push(`${u.name} is ready to give ground.`);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'land') {
    const troops = u.carries!;
    const counted = inLine(u, state.scenario);
    u.type = troops;
    delete u.carries;
    u.x = at.x;
    u.y = at.y;
    u.acted = u.moved = true;
    // men who were cargo are in the line from now on
    if (!counted && inLine(u, state.scenario)) state.fielded[u.side] += u.hp;
    state.log.push(`${u.name}: ashore.`);
    return { x: at.x, y: at.y, terrain: was, was };
  }
  if (kind === 'pit') {
    // the ground is what it was, with pits in it: the grid is replaced all the same, so that the cover is worked out again
    const pit: Work = { x: at.x, y: at.y, terrain: was, was, pit: true };
    (state.works ??= []).push(pit);
    setTerrain(state, at, was);
    u.acted = u.moved = true;
    state.log.push(`${u.name} digs rifle pits.`);
    return pit;
  }
  const work: Work =
    kind === 'bridge'
      ? { x: at.x, y: at.y, terrain: 'bridge', was, eastWest: at.y === u.y }
      : kind === 'burn'
        ? { x: at.x, y: at.y, terrain: underBridge(state, at), was }
        : { x: at.x, y: at.y, terrain: kind === 'spike' ? 'spikes' : kind === 'clear' ? underLogs(state, at) : 'works', was };
  setTerrain(state, at, work.terrain);
  (state.works ??= []).push(work);
  u.acted = true;
  u.moved = true;
  state.log.push(
    kind === 'bridge' ? `${u.name} lays a bridge.` : kind === 'burn' ? `${u.name} burns the bridge!` : kind === 'spike' ? `${u.name} sets spiked logs.` : kind === 'clear' ? `${u.name} clears the spiked logs.` : `${u.name} digs earthworks.`,
  );
  return work;
}

/** Put saved work back on a freshly made map. */
export function restoreWorks(state: GameState, works: Work[] | undefined): void {
  state.works = works?.map((w) => ({ ...w })) ?? [];
  for (const w of state.works) setTerrain(state, w, w.terrain);
}

/** Whether a bridge here was laid in the battle, and which way it runs. */
export function laidBridge(state: GameState, x: number, y: number): Work | undefined {
  return state.works?.filter((w) => w.x === x && w.y === y).pop()?.terrain === 'bridge'
    ? state.works.filter((w) => w.x === x && w.y === y).pop()
    : undefined;
}

/** A short stamp of the changes so far, so a picture of the map can be redrawn when it changes. */
export const worksStamp = (state: GameState): string =>
  state.works?.length ? `-w${[...state.works.map((w) => `${w.x},${w.y},${w.terrain}${w.pit ? 'p' : ''}`).join()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)}` : '';

/** Keys of tiles changed in the battle. */
export const workedTiles = (state: GameState): Set<string> => new Set((state.works ?? []).map((w) => key(w.x, w.y)));
