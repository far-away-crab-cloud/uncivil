import { NEWS } from '@setting/scenario/news';
import { BAYONET, isOut, resupply, spendVolley, withOrdnance } from './ammo';
import { ATTACK_BONUS, careerFactor, chargeOf, DEFEND_BONUS, hasBonus, moveOf, standsFirm } from './bonus';
import { qualityWith, veteranFactor } from './veterans';
import { inSquare, squareAtFirst, squareFactor } from './squares';
import { drink, dryAtFirst, THIRST_CUT, thirstOf } from './thirst';
import { GIVE_CUT, giveGround, givesTo, gotAway, hasMorale, leadNews, nerveReplies, replyChance, routedTurn, testMorale } from './morale';
import { beginErrand, marchErrands } from './errand';
import { look } from './hunch';
import { type Mind, contingentOf, makeUpMinds } from './wavering';
import { angleAsItStands, angleDamage, angleOf, faceAll, faceAtFirst, guardsFace, meetAttack, meetsPikes } from './facing';
import { noLosses, recordLoss } from './casualties';
import { hazeNow, isBlinding, isHarsh, mire, openSky, turnWeather, wetPowder } from './weather';
import { timeOf } from './clock';
import { setTerrain, strikesWall } from './works';
import { isStill } from './uniform';
import { ablazeAt, BURN_ROUNDS, burnDown, catchFire, scorch, shutByFire, type Scorched } from './wildfire';
import { blazeSpreads, blazeTurn, blazing, hotShot, powderLeft, usesPowder } from './blaze';
import { crabAlive, crabOn } from './crab';
import { difficultyFactor } from './difficulty';
import { hitOf, openHit, throwsLeft, wholeHit, powerOf, shoots } from './hits';
import { wholeOf, MAP_LEGEND, MORTAR_RANGE, MINE_CHANCE, MINE_DAMAGE, NIGHT_CUT, PLUNGING, SIMULTANEOUS_FIRE, TERRAIN, type TerrainInfo, trapped, UNIT_STATS } from './data';
import {
  otherSide,
  type ActionContext,
  type AttackResult,
  type DialogLine,
  type Edge,
  type Reinforcement,
  type GameEventTrigger,
  type GameState,
  type MineHit,
  type Objective,
  type Point,
  type Scenario,
  type ScenarioEvent,
  type Side,
  type Terrain,
  type Unit,
  type UnitSpec,
  type UnitType,
} from './types';
import { SIDES, FIRST, SECOND, enterEra, forBoth, sideIn, TheyIn, oneOrManyIn } from './sides';
import { can } from './kinds';
import { canAny, kindsThat, FOOT } from './kinds';
import { GROUND_BEFORE, HITS, WET } from '@setting/units';
import { groundBefore } from './ground';

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

export function parseMap(scenario: Scenario): Terrain[][] {
  if (scenario.map.length !== scenario.height) {
    throw new Error(`Map has ${scenario.map.length} rows, expected ${scenario.height}`);
  }
  return scenario.map.map((row, y) => {
    if (row.length !== scenario.width) {
      throw new Error(`Map row ${y} has ${row.length} columns, expected ${scenario.width}`);
    }
    return [...row].map((ch, x) => {
      const t = MAP_LEGEND[ch];
      if (!t) throw new Error(`Unknown map character '${ch}' at ${x},${y}`);
      return t;
    });
  });
}

function makeUnit(spec: UnitSpec, scenario: Scenario): Unit {
  const quality = qualityWith(scenario, spec);
  const dry = dryAtFirst(scenario.thirst, spec.side);
  return {
    id: spec.id,
    side: spec.side,
    type: spec.type,
    name: spec.name,
    leader: spec.leader,
    x: spec.x,
    y: spec.y,
    hp: spec.hp ?? 100,
    start: spec.hp ?? 100,
    ...(quality && { quality }),
    ...(dry && { dry }),
    ...(squareAtFirst(scenario.squares, spec) && { square: true }),
    ...(spec.under && { under: spec.under }),
    ...(spec.carries && { carries: spec.carries }),
    ...(spec.people && { people: spec.people }),
    ...(spec.dress && { dress: spec.dress }),
    ...(contingentOf(scenario, spec.id) && { waits: true as const }),
    moved: false,
    acted: false,
    order: spec.order ?? { kind: 'attack' },
    home: { x: spec.x, y: spec.y },
  };
}

/** Whether its loss loses the battle: that unit, or a flagship. */
export const isVital = (state: GameState, u: Pick<Unit, 'id' | 'side'>): boolean => isHeart(state, u) || (!state.scenario.annihilation && state.scenario.flagship?.unit === u.id);

/** `extra`: units on top of the scenario's own, such as a campaign bonus. */
export function createGame(plain: Scenario, seed = Date.now(), extra: UnitSpec[] = []): GameState {
  enterEra(plain.firstSide);
  const terrain = parseMap(plain);
  const scenario = withOrdnance(plain, terrain);
  const state: GameState = {
    scenario,
    terrain,
    units: [],
    objectives: scenario.objectives.map((o) => ({ ...o, capturePoints: wholeOf(o) })),
    ...(scenario.pits ? { works: scenario.pits.map(([x, y]) => ({ x, y, terrain: terrain[y][x], was: terrain[y][x], pit: true })) } : {}),
    ...(scenario.startFires ? { ablaze: scenario.startFires.map((p) => ({ ...p, turns: BURN_ROUNDS, side: scenario.firstSide })) } : {}),
    turn: 1,
    active: scenario.firstSide,
    fielded: forBoth(() => 0),
    firedEvents: new Set(),
    escaped: [],
    losses: noLosses(),
    dealt: {},
    result: null,
    rngState: seed >>> 0 || 1,
    nextUnitSerial: 1,
    log: [],
  };
  for (const spec of [...scenario.units, ...extra]) {
    // a campaign's bonus unit may have been given a place that somebody already has
    const spot = unitAt(state, spec.x, spec.y) && freeTileNear(state, spec.x, spec.y, spec.type);
    const u = makeUnit({ ...spec, ...spot }, scenario);
    state.units.push(u);
  }
  state.fielded = forBoth((side) => state.units.reduce((n, u) => n + (u.side === side && inLine(u, scenario) ? u.hp : 0), 0));
  for (const u of state.units) {
    if (u.side !== state.active) continue;
    u.began = { x: u.x, y: u.y };
    beginErrand(state, u);
    if (takesNoOrders(state, u)) u.moved = u.acted = true;
  }
  faceAll(state);
  const sky = openSky(state);
  if (sky) state.sky = sky;
  return state;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/** The names of the tiles, each made once: they are asked for millions of times while the computer thinks. */
const KEYS: string[] = [];
const KEYS_WIDE = 128;
/** The name of a tile, as "3,12". */
export function key(x: number, y: number): string {
  if (x !== (x & (KEYS_WIDE - 1)) || y !== (y & (KEYS_WIDE - 1))) return `${x},${y}`; // off the map, and so seldom
  return (KEYS[y * KEYS_WIDE + x] ??= `${x},${y}`);
}

export function rand(state: GameState): number {
  // mulberry32: small, fast, seedable
  let t = (state.rngState = (state.rngState + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** What a unit counts for on an objective in one turn: its health. In a replay from before it was shown out of 100, that rounded up to the next ten. */
export const holdingPoints = (state: Pick<GameState, 'scenario'>, u: { hp: number }): number => (state.scenario.oldPoints ? Math.ceil(u.hp / 10) * 10 : u.hp);

export function inBounds(state: GameState, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < state.scenario.width && y < state.scenario.height;
}

export function terrainAt(state: GameState, x: number, y: number): Terrain {
  return state.terrain[y][x];
}

/** Tiles with rifle pits, by the terrain grid they were worked out for: the grid is replaced whenever the ground changes (setTerrain in works.ts). */
const PITS = new WeakMap<Terrain[][], Set<string>>();

/** Whether infantry has dug rifle pits here. */
export function pitAt(state: GameState, x: number, y: number): boolean {
  if (!state.works?.length) return false;
  let pits = PITS.get(state.terrain);
  if (!pits) PITS.set(state.terrain, (pits = new Set(state.works.filter((w) => w.pit).map((w) => key(w.x, w.y)))));
  return pits.has(key(x, y));
}

/** Most stars of cover a tile can have. */
export const MAX_COVER = 3;

let then: { now: typeof TERRAIN; was: typeof TERRAIN } | undefined;
/** What the ground does on a tile: as it is in every war, or in an old replay as it was in this one. */
export function groundAt(state: GameState, x: number, y: number): TerrainInfo {
  const t = terrainAt(state, x, y);
  if (!state.scenario.oldGround) return TERRAIN[t];
  if (then?.now !== TERRAIN) then = { now: TERRAIN, was: groundBefore(TERRAIN, GROUND_BEFORE) };
  return then.was[t];
}

/** Stars of cover on a tile: the ground's, and one more for rifle pits, up to 3. A trap has none to add to. Against what is shot or thrown: see coverFrom. */
export function coverAt(state: GameState, x: number, y: number): number {
  const ground = groundAt(state, x, y);
  return ground.trap || !pitAt(state, x, y) ? ground.defense : Math.min(MAX_COVER, ground.defense + 1);
}

/** The same hand to hand, where the folds of an open field are of no use. */
export const coverClose = (state: GameState, x: number, y: number): number => coverAt(state, x, y) - (groundAt(state, x, y).shots ? groundAt(state, x, y).defense : 0);

/** The same against one attack: hand to hand the folds of an open field are of no use, nor against a stone that comes down from above. */
export const coverFrom = (state: GameState, attacker: Pick<Unit, 'type' | 'x' | 'y'>, at: Point): number =>
  shoots(attacker.type, manhattan(attacker, at) > 1) && !hitOf(attacker.type)?.crushes ? coverAt(state, at.x, at.y) : coverClose(state, at.x, at.y);

/** The most cover that still counts as open ground for a charge: that of an open field, where he stands in one. */
const openCover = (state: GameState, at: Point): number => (state.scenario.oldGround ? (GROUND_BEFORE.plain?.defense ?? TERRAIN.plain.defense) : groundAt(state, at.x, at.y).shots ? TERRAIN.plain.defense : 0);

/** Whether the rifle pits here give their star: not under earthworks dug later, nor in a trap. */
export const pitsCount = (state: GameState, p: Point): boolean => coverAt(state, p.x, p.y) > groundAt(state, p.x, p.y).defense;

export function unitAt(state: GameState, x: number, y: number): Unit | undefined {
  return state.units.find((u) => u.x === x && u.y === y);
}

export function getUnit(state: GameState, id: string): Unit | undefined {
  return state.units.find((u) => u.id === id);
}

export function objectiveAt(state: GameState, x: number, y: number) {
  return state.objectives.find((o) => !o.unit && o.x === x && o.y === y);
}

/** An objective that is a unit goes where the unit goes, and has as many capture points left as the unit has health. */
export function followUnits(state: GameState): void {
  for (const o of state.objectives) {
    if (!o.unit) continue;
    const u = getUnit(state, o.unit);
    if (u) [o.x, o.y] = [u.x, u.y];
    const left = u?.hp ?? 0;
    if (left === o.capturePoints) continue;
    const safe = shielded(state, o.owner);
    o.capturePoints = left;
    breakNews(state, o, o.owner, safe);
  }
}

export function manhattan(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

export function neighbors(state: GameState, x: number, y: number): Point[] {
  const out: Point[] = [];
  for (const [dx, dy] of DIRS) {
    const nx = x + dx;
    const ny = y + dy;
    if (inBounds(state, nx, ny)) out.push({ x: nx, y: ny });
  }
  return out;
}

export interface ReachNode {
  x: number;
  y: number;
  cost: number;
  prev: string | null;
}

/**
 * Tiles a unit can move to this turn. Units may pass through friends but not
 * enemies, and may only stop on empty tiles (or stay where they are).
 */
export function reachableTiles(state: GameState, unit: Unit): Map<string, ReachNode> {
  const still = isStill(state);
  const known = still && REACH.get(state)?.get(unit);
  if (known) return known;
  const all = fullReach(state, unit);
  // Units can pass through friends but cannot stop on them (own tile is fine).
  for (const v of state.units) if (v.id !== unit.id) all.delete(key(v.x, v.y));
  if (still) {
    if (!REACH.has(state)) REACH.set(state, new Map());
    REACH.get(state)!.set(unit, all);
  }
  return all;
}
/** What was found while the computer thinks about a battle (uniform.ts): every question about a unit asks for it again. */
const REACH = new WeakMap<GameState, Map<Unit, Map<string, ReachNode>>>();

/**
 * Whether a unit that goes to `to` and attacks `target` from there goes back afterward to where it stands now: one that shoots
 * from the saddle does, from more than a tile away, if the way there (`cost`) is no more than half of what it can move.
 */
export const ridesBack = (state: GameState, unit: Unit, to: Point, target: Point, cost = reachableTiles(state, unit).get(key(to.x, to.y))?.cost): boolean =>
  can(unit.type, 'ridesOff') && (to.x !== unit.x || to.y !== unit.y) && manhattan(to, target) > 1 && cost !== undefined && cost <= Math.floor(moveOf(state, unit) / 2);

/** Walk back from a destination to build the path (start excluded). */
export function pathFromReach(
  state: GameState,
  unit: Unit,
  reach: Map<string, ReachNode>,
  x: number,
  y: number,
): Point[] {
  // reachableTiles removes friend-occupied tiles, which may be on the path;
  // rebuild a full map (without the deletion) to trace back reliably.
  const full = fullReach(state, unit);
  const path: Point[] = [];
  let k: string | null = key(x, y);
  if (!reach.has(k)) return path;
  while (k) {
    const n = full.get(k);
    if (!n) break;
    if (n.x === unit.x && n.y === unit.y) break;
    path.unshift({ x: n.x, y: n.y });
    k = n.prev;
  }
  return path;
}

/**
 * The optional advanced rules, each turned on or off by itself. To add one: give it an id and a line here, then
 * check `hasRule(state, id)` where it changes the game. The options list them in this order. Those in
 * VIEW_RULES only show something and leave the game itself alone, those in FIXED_RULES have no switch and are always on, and those
 * in RETIRED_RULES are no longer in the game: they are here for replays from when they were.
 */
export const ADVANCED_RULES = [
  // campaign: only for campaigns, where they carry things from one battle to the next. A single battle ignores them.
  { id: 'zoc', name: 'Zones of control', help: 'A unit that steps next to an enemy that can fight must stop there. A unit that starts next to one may still move away.' },
  { id: 'flanking', name: 'Flanking', help: 'Each other friendly unit next to the target adds 10% to the damage, up to 30%. It works both ways, and the attack forecast shows it.' },
  {
    id: 'contested',
    name: 'Contested ground',
    help: "An objective part way through being taken doesn't go straight back to being held when the attackers leave it. Its owner has to win it back: at the end of the owner's turn, a unit standing on it wins back its health in points, and an empty one gets back 20. The attackers can pick up where they left off.",
  },
  {
    id: 'reprisal',
    name: 'Return fire takes nerve',
    help: 'A unit always fires back at the first enemy that attacks it in a turn. To fire back at another it has to pass a nerve check: a unit with Nerve 6 does so 6 times in 10 the second time, 4 times in 10 the third and 2 times in 10 the fourth. If it fails, it is marked with a crossed-out circle, and does not fire back again that turn. Troops in a fort, earthworks or a sunken road count 3 more for this. Ships have a Nerve for it too: 7 for gunboats, 8 for ironclads.',
  },
  {
    id: 'scouts',
    name: "Scouts' report",
    help: "Against the computer, on your turn: arrows show what enemy units will do next, if your scouts can see them. Cavalry sees 5 tiles, a Signal Corps unit on high ground 4, and any unit 2. Crossed swords mean an attack, a flag an objective, and a plain dashed arrow a march. They keep to those plans unless you make them impossible, but a unit on the march will still fight whoever comes within its reach.",
  },
  {
    id: 'ammo',
    name: 'Ammunition',
    help: 'A unit has 4 volleys, or 3 for guns, and each attack uses one. Firing back is free. A turn of standing still without attacking brings one back, and starting a turn beside an ordnance wagon brings them all, so each army gets a few of those. A unit that is out can only fight what is beside it, for half damage, and guns cannot fight at all. Ships, and troops in a fort, never run out.',
  },
  {
    id: 'dismount',
    name: 'Dismounted cavalry',
    help: 'Most cavalry can dismount after moving; light horse and horse archers cannot. On foot it is slower and can take objectives, but hits less hard than infantry, since some of the men hold the horses. Dismounting, or mounting up again, uses the unit\'s action for the turn.',
  },
  {
    id: 'morale',
    name: 'Morale',
    help: 'Every unit that fights on land has a Nerve, from 1 to 9: how many times in 10 it holds when it is hit hard. Most infantry and cavalry have 6, guns and sharpshooters 7. A unit is hit hard when one attack takes a fifth or more of its health: that calls for a nerve check. If it does not hold, fire from 2 or more tiles away pins it, so that it cannot move on its next turn; an enemy beside it drives it back a tile; and with 30 health or less it is routed: it runs, and any attack destroys it, until no enemy is within 3 tiles. Ships, and troops in a fort, earthworks or a sunken road, never lose their nerve.',
  },
  {
    id: 'facing',
    name: 'Facing',
    help: 'Every unit that fights on land has a front: the small arrow in the upper right corner of its tile points that way. A unit turns to face the first enemy beside it that attacks it in a turn, and not again that turn. Fire from 2 or more tiles away turns nobody, and a pinned unit does not turn at all. An enemy beside it at its side then does 15% more damage, and its Nerve counts 1 less. An enemy beside it behind it does 30% more, and its Nerve counts 2 less. It fires back at neither. Cavalry on horseback does twice as much more: 30% at the side and 60% from behind. If it attacks 2 tiles or more from where it began its turn, it does 25% more again, from any side, but not at a unit in cover. Fire from behind it from 2 or more tiles away costs it 1 Nerve. A unit turns toward whom it attacks. When it has done anything else, it turns by itself toward the nearest enemy within 3 tiles, or the way you say with Face. Ships, and troops in a fort, earthworks or a sunken road, have no side or rear.',
  },
  { id: 'evalbar', name: 'Eval bar', help: "A bar down the map's left edge shows who is winning and by how much, like a chess engine's. Hover over it to see why." },
  {
    id: 'veterans',
    name: 'Veteran brigades',
    campaign: true,
    help: 'A brigade that fights in more than one battle gets better each time it comes through a battle after dealing real damage: its quality goes up by 1, to Veteran +3 at most. Each step adds 1 to its Nerve. From +1 it deals 5% more damage, from +2 it also fires back 10% harder, and at +3 it also takes 5% less damage. A brigade that is destroyed loses what it earned.',
  },
  {
    id: 'attrition',
    name: 'Losses carry over',
    campaign: true,
    help: "Half of what an army lost in its last battle in the same theater is still missing at the next: its units there start weaker, down to 60% at worst. Reinforcements arrive fresh. A costly win can hurt.",
  },
  {
    id: 'generals',
    name: "Generals' careers",
    campaign: true,
    help: "After each battle, generals who fight in more than one are judged on whether their side won and whether their own units gave more than they took. Do well and they are promoted: their units deal 10% more damage. Do badly and they are relieved, losing any famous bonus.",
  },
  {
    id: 'unlocked',
    name: 'Unlock all campaigns',
    campaign: true,
    help: "Every campaign on offer can be begun at once, without finishing the army's earlier ones first. Off, an army's next campaign opens when the one before it is finished. A campaign already begun stays open either way. It can be changed at any time.",
  },
] as const;

export type AdvancedRule = (typeof ADVANCED_RULES)[number]['id'];

const RULE_IDS: readonly string[] = ADVANCED_RULES.map((r) => r.id);
/** What "advanced rules on" meant before each rule could be chosen, for saves and campaigns from then. */
const OLD_ADVANCED: AdvancedRule[] = ['zoc', 'flanking'];

/** The rules in a saved value: a list of ids, or true or false from older saves. Unknown ids are dropped. */
export function ruleList(v: unknown): AdvancedRule[] {
  if (v === true) return [...OLD_ADVANCED];
  if (!Array.isArray(v)) return [];
  return RULE_IDS.filter((id) => v.includes(id)) as AdvancedRule[];
}

/** The rules of a battle, which it is balanced with. */
export const STANDARD_RULES: readonly AdvancedRule[] = ['contested', 'reprisal', 'dismount', 'morale', 'facing'];

/**
 * Rules that are part of the game, with no switch: every new battle is fought by them, and so is the next battle of a
 * campaign under way. Only a replay or a saved battle from before such a rule goes without it, which is why it is still a rule in the list.
 */
export const FIXED_RULES: readonly AdvancedRule[] = [...STANDARD_RULES, 'evalbar', 'veterans'];

/** Rules that are gone from the game. A replay of a battle that was fought by one still is. */
export const RETIRED_RULES: readonly AdvancedRule[] = ['ammo', 'attrition', 'generals'];

/** What a new battle is fought by, given what was chosen: with every fixed rule, and none that is gone. */
export const rulesNow = (chosen: readonly AdvancedRule[]): AdvancedRule[] => ruleList([...chosen, ...FIXED_RULES]).filter((r) => !RETIRED_RULES.includes(r));

/** Changes that whoever has played before is told once, in the box New Changes: each game has its own (scenario/news.ts). There is nothing to answer. */
export const GAME_NEWS: readonly { id: string; name: string; text: string }[] = NEWS;

/** Whether this battle uses one of the rules in the list. In the tutorial, only the standard ones. */
export const hasRule = (state: GameState, rule: AdvancedRule): boolean => (!state.scenario.tutorial || STANDARD_RULES.includes(rule)) && !!state.scenario.advanced?.includes(rule);

/** Rules that only show something, and do not make a battle one with advanced rules. */
export const VIEW_RULES: readonly AdvancedRule[] = ['evalbar'];

/** Settings among the rules that may change at any time: always read from the options, never kept by a campaign. */
export const LOOSE_RULES: readonly AdvancedRule[] = ['unlocked'];

/** Rules for campaigns only. A single battle ignores them. */
export const CAMPAIGN_RULES: readonly AdvancedRule[] = ADVANCED_RULES.filter((r) => 'campaign' in r).map((r) => r.id);

/** Whether any of these rules change how a battle is fought from the usual. */
export const changesGame = (rules: readonly AdvancedRule[]): boolean => rules.some((r) => !VIEW_RULES.includes(r) && !CAMPAIGN_RULES.includes(r) && !STANDARD_RULES.includes(r));

/** Whether this battle uses any advanced rule that changes the game. */
export const advancedRules = (state: GameState): boolean => !state.scenario.tutorial && changesGame(state.scenario.advanced ?? []);

/**
 * Zones of control (advanced rules): a unit that steps next to an enemy that can
 * fight must stop there. A unit that starts next to one may still move off.
 * These are the tiles where `side`'s units must stop.
 */
export function enemyZone(state: GameState, side: Side): Set<string> {
  const zone = new Set<string>();
  if (!hasRule(state, 'zoc')) return zone;
  for (const e of state.units) {
    if (e.side === side || !fights(e) || e.routed) continue;
    for (const n of neighbors(state, e.x, e.y)) zone.add(key(n.x, n.y));
  }
  return zone;
}

/** What a step onto the tile `to` next to `from` costs: by the ground, in torrential rain more, and for a ship by the current. Nobody goes into a fire. */
export const stepCost = (state: GameState, type: Unit['type'], from: Point, to: Point): number =>
  shutByFire(state, to) ? Infinity : groundAt(state, to.x, to.y).cost[type] + mire(state, type, terrainAt(state, to.x, to.y)) + against(state, type, from, to);

/** What the current adds to a ship's step from one tile to the next. */
export function against(state: GameState, type: Unit['type'], from: Point, to: Point): number {
  const up = state.scenario.upstream;
  return up && isBoat({ type }) && to.x - from.x === (up === 'west' ? -1 : 1) ? 1 : 0;
}

function fullReach(state: GameState, unit: Unit): Map<string, ReachNode> {
  const move = unit.pinned ? 0 : moveOf(state, unit); // pinned troops fight where they stand
  const { width, height } = state.scenario;
  const start: ReachNode = { x: unit.x, y: unit.y, cost: 0, prev: null };
  // by tile, and the tiles in the order in which they were found
  const best: (ReachNode | undefined)[] = [];
  const found: number[] = [unit.y * width + unit.x];
  best[found[0]] = start;
  const frontier: ReachNode[] = [start];
  const zone = enemyZone(state, unit.side);
  const taken = new Set<number>();
  for (const v of state.units) if (v.side !== unit.side) taken.add(v.y * width + v.x);
  // the nearest next, and of those as near whoever came first: kept in that order as they come
  for (let i = 0; i < frontier.length; i++) {
    const cur = frontier[i];
    if (cur !== start && zone.size && zone.has(key(cur.x, cur.y))) continue; // stopped by the enemy
    for (const [dx, dy] of DIRS) {
      const to = { x: cur.x + dx, y: cur.y + dy };
      if (to.x < 0 || to.y < 0 || to.x >= width || to.y >= height) continue;
      const tile = to.y * width + to.x;
      const known = best[tile];
      if ((known && known.cost <= cur.cost) || taken.has(tile)) continue;
      const nc = cur.cost + stepCost(state, unit.type, cur, to);
      if (!(nc <= move) || (known && known.cost <= nc) || crabOn(state, to.x, to.y)) continue;
      const node: ReachNode = { x: to.x, y: to.y, cost: nc, prev: key(cur.x, cur.y) };
      if (!known) found.push(tile);
      best[tile] = node;
      let at = frontier.length;
      while (at > i + 1 && frontier[at - 1].cost > nc) at--;
      if (at === frontier.length) frontier.push(node);
      else frontier.splice(at, 0, node);
    }
  }
  const all = new Map<string, ReachNode>();
  for (const tile of found) all.set(key(best[tile]!.x, best[tile]!.y), best[tile]!);
  return all;
}

/** Guns on high ground reach one tile further. */
export const isHigh = (t: Terrain): boolean => t === 'hill' || t === 'fort' || t === 'wall';

/** Guns that reach further from high ground. A mortar throws its shells up steeply anyway, and gains nothing. */
export const gainsHeight = (type: UnitType): boolean => UNIT_STATS[type].guns && !can(type, 'lobs');

/** How far a Signal Corps unit on high ground can see. */
export const SIGNAL_REACH = 4;
/** How much harder guns hit a target a Signal Corps unit of their side can see: it watches the fall of their shot. */
export const SPOTTED_BONUS = 1.15;

/** A Signal Corps unit of `side` on a hill or fort within SIGNAL_REACH of `at`, which can see it. */
export function spotter(state: GameState, side: Side, at: Point): Unit | undefined {
  if (isBlinding(state)) return undefined;
  return state.units.find((s) => s.side === side && can(s.type, 'signals') && !s.routed && isHigh(terrainAt(state, s.x, s.y)) && manhattan(s, at) <= SIGNAL_REACH);
}

/** A boat with a mortar: it reaches far, but cannot hit a ship under way. */
export const isMortar = (state: GameState, u: { id: string }): boolean => !!state.scenario.mortars?.includes(u.id);
const outOfItsLine = (state: GameState, u: Unit, target: Unit): boolean => isMortar(state, u) && isBoat(target) && !state.scenario.annihilation;

/** Whether this turn is one of the battle's nights. */
export const isNight = (state: GameState, turn = state.turn): boolean => !!state.scenario.nights?.includes(turn);

/** Whether it is too dark or foggy to aim well. */
export const isDark = (state: GameState): boolean => darkness(state) > 0;

/** How much less fire from more than one tile away does in the dark, the fog or the snow, 0-1: by the worst of them. */
export function darkness(state: GameState): number {
  const { dark } = state.scenario;
  return Math.max(dark && state.turn <= dark.until ? dark.cut : isNight(state) ? NIGHT_CUT : 0, hazeNow(state));
}

/** Whether it is raining too hard to keep powder dry. */
export const isStorm = (state: GameState): boolean => wetPowder(state) > 0;

/** What is said of guns that fire over a hill (Scenario.blindFire), if this unit is one of them. */
export const blindFire = (state: GameState, u: { id: string }) => (state.scenario.blindFire?.units.includes(u.id) ? state.scenario.blindFire : undefined);

/** What a shot cannot pass through on its way to something further off. */
export const BLOCKS_FIRE: Terrain[] = ['woods', 'hill', 'house', 'town', 'fort', 'wall', 'mountain', 'boulders'];

/**
 * The guns that fire over a wall: earthworks, a trench or the wall of a fort is low, and a cannon's shot goes over it. Rifles are
 * stopped by it. (Mortars fire over everything.)
 */
export const OVER_WALLS: UnitType[] = kindsThat('overWalls');

/** Whether this unit's fire goes over a wall in its way. Not in a replay from before it did (Scenario.oldWalls). */
export const firesOverWalls = (state: GameState, by?: { type: UnitType }): boolean => !!by && !state.scenario.oldWalls && OVER_WALLS.includes(by.type);

/** Which tiles stop a shot between these two, fired by `by`. */
function stopsShot(state: GameState, from: Point, to: Point, by?: { type: UnitType }): (x: number, y: number) => boolean {
  const walls = firesOverWalls(state, by) || terrainAt(state, from.x, from.y) === 'fort' || terrainAt(state, to.x, to.y) === 'fort';
  return (x, y) => {
    const t = terrainAt(state, x, y);
    return BLOCKS_FIRE.includes(t) && !(walls && t === 'fort');
  };
}

/** The cover that a shot from one tile to another runs into, on each shortest way there: first what lies nearest the straight line between them. */
export function inTheWay(state: GameState, from: Point, to: Point, by?: { type: UnitType }): Point[] {
  const [dx, dy] = [Math.sign(to.x - from.x), Math.sign(to.y - from.y)];
  const blocks = stopsShot(state, from, to, by);
  const found = new Map<string, Point>();
  const go = (x: number, y: number) => {
    if (Math.abs(to.x - x) + Math.abs(to.y - y) <= 1) return;
    for (const [nx, ny] of [...(x !== to.x ? [[x + dx, y]] : []), ...(y !== to.y ? [[x, y + dy]] : [])]) {
      if (blocks(nx, ny)) found.set(`${nx},${ny}`, { x: nx, y: ny });
      else go(nx, ny);
    }
  };
  go(from.x, from.y);
  const off = (p: Point) => Math.abs((to.x - from.x) * (p.y - from.y) - (to.y - from.y) * (p.x - from.x));
  return [...found.values()].sort((a, b) => off(a) - off(b) || manhattan(from, a) - manhattan(from, b));
}

/**
 * Whether a shot from one tile can reach another: some shortest way of steps between them is free of cover. The two
 * tiles themselves never block it, so a unit can fire from cover, and at one in cover. The walls of a fort do not
 * block fire from inside it, or at it, and never the fire of a gun (`by`).
 */
export function clearShot(state: GameState, from: Point, to: Point, by?: { type: UnitType }): boolean {
  const [dx, dy] = [Math.sign(to.x - from.x), Math.sign(to.y - from.y)];
  const blocks = stopsShot(state, from, to, by);
  const pass = (x: number, y: number): boolean => {
    const left = Math.abs(to.x - x) + Math.abs(to.y - y);
    if (left <= 1) return true;
    return (x !== to.x && !blocks(x + dx, y) && pass(x + dx, y)) || (y !== to.y && !blocks(x, y + dy) && pass(x, y + dy));
  };
  return pass(from.x, from.y);
}

/** Whether nothing stands in the way of this unit's fire. One beside it, at the corner too for whoever reaches there, has nothing in between. Mortars throw theirs over everything, and so do guns that fire over a hill (Scenario.blindFire). */
export const canFireAt = (state: GameState, unit: Unit, from: Point, to: Point): boolean =>
  state.scenario.fireRules === 0 || reachTo(state, unit, from, to) === 1 || can(unit.type, 'lobs') || isMortar(state, unit) || !!blindFire(state, unit) || clearShot(state, from, to, unit);

/** `blind`: also as far as it can fire without seeing its target. */
export function attackRange(state: GameState, unit: Unit, from: Point, blind = true): { min: number; max: number } {
  const s = UNIT_STATS[unit.type];
  if (state.scenario.unarmed?.includes(unit.id)) return { min: 1, max: 1 };
  if (isHitched(state, unit)) return { min: 1, max: 0 };
  // in torrential rain nobody sees as far
  const less = isHarsh(state) ? 1 : 0;
  if (isMortar(state, unit)) return { ...MORTAR_RANGE, max: MORTAR_RANGE.max - less };
  let max = (state.scenario.oldHits && s.rangeBefore) || (state.scenario.oldReach && s.reachBefore) || s.maxRange;
  if (gainsHeight(unit.type) && isHigh(terrainAt(state, from.x, from.y))) max += 1;
  if (hasBonus(state, unit, 'guns')) max += 1;
  if (inCannonade(state, unit)) max += 1;
  // its javelins are thrown: the sword
  if (throwsLeft(state, unit) === 0) return { min: 1, max: 1 };
  // out of ammunition: the bayonet, for those who have one
  if (isOut(state, unit, from)) return { min: 1, max: s.guns ? 0 : 1 };
  if (blind) max = Math.max(max, blindFire(state, unit)?.range ?? 0);
  return { min: s.minRange, max: max > s.minRange ? max - less : max };
}

/** How far apart they are for an attack by this unit: for a kind that reaches around the corner (`corners`) the corner of its tile is 1 too. */
export const reachTo = (state: GameState, unit: { type: UnitType }, from: Point, to: Point): number =>
  Math.abs(from.x - to.x) === 1 && Math.abs(from.y - to.y) === 1 && can(unit.type, 'corners') && !state.scenario.oldCorners ? 1 : manhattan(from, to);

/** Can this unit attack at all from `from`, given whether it has moved? */
export function canFireFrom(unit: Unit, from: Point): boolean {
  const s = UNIT_STATS[unit.type];
  if (!s.indirect) return true;
  // Indirect fire: only if the unit has not moved this turn and stays put.
  return !unit.moved && from.x === unit.x && from.y === unit.y;
}

export function targetsFrom(state: GameState, unit: Unit, from: Point): Unit[] {
  // while the giant crab lives, the armies fight it and not each other
  if (!canFireFrom(unit, from) || crabAlive(state) || (usesPowder(state, unit) && !powderLeft(state))) return [];
  const { min, max } = attackRange(state, unit, from);
  return state.units.filter((t) => {
    if (t.side === unit.side || outOfItsLine(state, unit, t) || gotAway(unit, t)) return false;
    const d = reachTo(state, unit, from, t);
    return d >= min && d <= max && canFireAt(state, unit, from, t);
  });
}

/** The enemies that this unit could hit from `from` if no cover were in between, and that cover. */
export function blockedShots(state: GameState, unit: Unit, from: Point): { target: Unit; by: Point[] }[] {
  if (!canFireFrom(unit, from) || crabAlive(state) || (usesPowder(state, unit) && !powderLeft(state))) return [];
  const { min, max } = attackRange(state, unit, from);
  return state.units
    .filter((t) => t.side !== unit.side && !outOfItsLine(state, unit, t) && reachTo(state, unit, from, t) >= min && reachTo(state, unit, from, t) <= max && !canFireAt(state, unit, from, t))
    .map((target) => ({ target, by: inTheWay(state, from, target, unit) }));
}

/** How much harder a unit in this ground is hit. In replays from before 0.5.6 wire only slowed men down. */
const trapIn = (state: GameState, t: Terrain): number => (t === 'wire' && state.scenario.oldWire ? 0 : trapped(t));

/**
 * Damage in strength points (0-100).
 * damage% = what the kinds do to each other (hits.ts) * (attacker HP / 10) * (100 - defenseStars * defender HP) / 100
 * With HITS the attacker's counts in steps (powerOf), and the defender's not at all.
 */
/** What a kind that has one charge in it does after that charge, and whenever it is the one attacked: this share of its damage. */
export const CHARGE_SPENT = 0.25;

/** Whether this is not its charge: it has made it already, or it is answering an attack. */
export const chargeSpent = (state: GameState, u: Unit): boolean => can(u.type, 'oneCharge') && (!!u.charged || u.side !== state.active);

/** Cavalry on horseback that attacks this many tiles or more from where it began its turn has room to charge. */
export const RIDE_RUN = 3;
/** How much more damage such a charge does, where it can go home: 0.25 is 25% more. */
export const RIDE_BONUS = 0.25;

/**
 * Whether this attack is a charge that goes home: by a kind that rides, on its own turn, on an enemy beside it, RIDE_RUN tiles or more
 * from where it began the turn, and at the target's side, from behind, or on one that cannot meet it: pinned, stunned or routed.
 * Never at the front of troops that stand and face it. `attacker` may be the unit as it would stand after a move.
 */
export function ridesHome(state: GameState, attacker: Unit, defender: Unit): boolean {
  if (state.scenario.oldPivot || !can(attacker.type, 'rides') || attacker.side !== state.active || manhattan(attacker, defender) !== 1) return false;
  if (!attacker.began || manhattan(attacker.began, attacker) < RIDE_RUN) return false;
  return !!(defender.pinned || defender.stunned || defender.shaken || defender.routed || angleOf(state, attacker, defender));
}

/** Where the kinds have a charge of their own (Hit.charge): it takes this many tiles from where the turn began. */
export const CHARGE_RUN = 2;

/**
 * How much more this attack does for being a charge: 0.3 is 30% more, 0 is none. Where the kinds have a charge of their own, theirs
 * counts on open ground from any side, except against pikes that are pointed at it; it takes the place of ridesHome, and is not added to it.
 */
export function chargeBonus(state: GameState, attacker: Unit, defender: Unit): number {
  const { oldHits, oldCharge } = state.scenario;
  if (!HITS || oldHits || oldCharge) return ridesHome(state, attacker, defender) ? RIDE_BONUS : 0;
  const more = hitOf(attacker.type)?.charge;
  if (!more || attacker.side !== state.active || manhattan(attacker, defender) !== 1) return 0;
  if (!attacker.began || manhattan(attacker.began, attacker) < CHARGE_RUN) return 0;
  return coverAt(state, defender.x, defender.y) > openCover(state, defender) || meetsPikes(state, attacker, defender) || inSquare(defender) ? 0 : more;
}

/** How much more an attack does from a hill, on an enemy beside it who stands lower: 0.1 is 10% more. */
export const DOWNHILL = 0.1;
/** Whether this is such an attack. Only on its own turn: whoever fires back from up there has not come down on anybody. */
export const isDownhill = (state: GameState, attacker: Unit, defender: Unit): boolean =>
  !state.scenario.oldSlope && attacker.side === state.active && manhattan(attacker, defender) === 1 && !isBoat(defender) && terrainAt(state, attacker.x, attacker.y) === 'hill' && !isHigh(terrainAt(state, defender.x, defender.y));

export const computeDamage = (state: GameState, attacker: Unit, attackerHp: number, defender: Unit, defenderHp: number, luck: number): number => damageBy(state, attacker, attackerHp, defender, defenderHp)(luck);

/** The same for any luck, where more than one is asked about: what does not hang on the luck is worked out once. */
function damageBy(state: GameState, attacker: Unit, attackerHp: number, defender: Unit, defenderHp: number): (luck: number) => number {
  const { oldHits, oldCover } = state.scenario;
  let known: { lead: number; power: number; rest: number } | undefined;
  const gap = reachTo(state, attacker, attacker, defender);
  const work = () => {
    const blind = blindFire(state, attacker);
    const power = powerOf(state, attackerHp);
    // the few who are left hide as well behind a tree as the many did
    const dHp = HITS && !oldHits && !oldCover ? 10 : Math.ceil(defenderHp / 10);
    const ground = terrainAt(state, defender.x, defender.y);
    const cover = coverFrom(state, attacker, defender) + (hidesIn(defender, ground) ? 1 : 0);
    const stars = can(attacker.type, 'lobs') ? Math.max(0, cover - PLUNGING) : cover;
    const lead =
      (hasBonus(state, attacker, 'attack') ? ATTACK_BONUS : 1) *
      (hasBonus(state, defender, 'defend') ? DEFEND_BONUS : 1) *
      (1 - armorOf(state, defender)) *
      ramFactor(state, attacker, defender) *
      (gap > 1 ? 1 - darkness(state) : 1) *
      (gap > 1 || (attacker.side !== state.active && (WET.close || oldHits)) ? 1 - wetPowder(state) : 1) *
      (blind && gap > attackRange(state, attacker, attacker, false).max ? 1 - blind.cut : 1) *
      (trapIn(state, terrainAt(state, attacker.x, attacker.y)) ? 1 : 1 + trapIn(state, ground)) *
      difficultyFactor(state, attacker.side, defender.side) *
      flankFactor(state, attacker, defender) *
      (givesTo(state, attacker, defender) ? 1 - GIVE_CUT : 1) *
      (attacker.side === state.active ? angleDamage(state, attacker, defender) : 1) * // an attack, not the fire that answers one
      (isDownhill(state, attacker, defender) ? 1 + DOWNHILL : 1) *
      veteranFactor(state, attacker, defender) *
      (1 - THIRST_CUT[thirstOf(attacker)]) *
      squareFactor(attacker, defender) *
      (isOut(state, attacker) ? BAYONET : 1) *
      (chargeSpent(state, attacker) ? CHARGE_SPENT : 1) *
      (1 + chargeBonus(state, attacker, defender)) *
      (gap === 1 ? 1 + (chargeOf(state, attacker)?.more ?? 0) : 1) *
      careerFactor(state, attacker) *
      (UNIT_STATS[attacker.type].guns && spotter(state, attacker.side, defender) ? SPOTTED_BONUS : 1);
    return { lead, power, rest: (100 - stars * dHp) / 100 };
  };
  return (luck) => {
    const open = openHit(attacker.type, defender.type, luck, { old: oldHits, far: gap > 1, oldGrit: state.scenario.oldGrit });
    if (open <= 0) return 0;
    if (defender.routed) return defenderHp; // they are ridden down, or give themselves up
    const { lead, power, rest } = (known ??= work());
    const raw = open * lead * power * rest;
    // with no clock to end it, two wrecks must still be able to finish each other
    return Math.max(state.scenario.annihilation ? 1 : 0, wholeHit(raw, oldHits));
  };
}


/** A ship's extra armor, or the shallow water around her: how much less every hit on her does, 0-1. */
export const armorOf = (state: GameState, u: Unit): number =>
  state.scenario.armor?.[u.id] ?? (state.scenario.flagship?.unit === u.id ? state.scenario.flagship.armor ?? 0 : 0);

/** What a ram's attack on a ship right beside her is multiplied by. */
export const RAM_BONUS = 2;
export const isRam = (state: GameState, u: { id: string }): boolean => !!state.scenario.rams?.includes(u.id);
/** Only on her own turn, for ramming takes a run-up: a ram that fires back does so with what guns she has. */
const ramFactor = (state: GameState, attacker: Unit, defender: Unit): number =>
  isRam(state, attacker) && attacker.side === state.active && isBoat(defender) && manhattan(attacker, defender) === 1 ? RAM_BONUS : 1;

/** Aground or at anchor: she can fire, but not move. */
export const isAground = (state: GameState, u: { id: string }): boolean => !!state.scenario.aground?.includes(u.id);

/** Flanking (advanced rules): extra damage for each other friendly fighting unit next to the defender. */
export const FLANK_BONUS = 0.1;
/** At most this many flankers count. */
export const FLANK_MAX = 3;

/** Units of the attacker's side, other than the attacker, that stand next to the defender. */
export function flankers(state: GameState, attacker: Unit, defender: Unit): Unit[] {
  if (!hasRule(state, 'flanking')) return [];
  return state.units.filter((u) => u.side === attacker.side && u.id !== attacker.id && fights(u) && manhattan(u, defender) === 1);
}

/** What a hit is multiplied by for the attacker's friends around the defender. */
export function flankFactor(state: GameState, attacker: Unit, defender: Unit): number {
  return 1 + FLANK_BONUS * Math.min(FLANK_MAX, flankers(state, attacker, defender).length);
}

/** Places that a unit is down inside of, and is shot into from above. */

/** Sharpshooters are harder to hit among trees and buildings. */
export const HIDING: Terrain[] = ['woods', 'corn', 'house', 'town'];
export const hidesIn = (u: Unit, t: Terrain): boolean => can(u.type, 'hides') && HIDING.includes(t);

/** Strength a defender fires back with, blending pre- and post-hit strength. */
function returnFireHp(state: GameState, defender: Unit, before: number, after: number): number {
  return state.scenario.rifles?.includes(defender.id) ? before : after + (before - after) * SIMULTANEOUS_FIRE;
}

export interface Forecast {
  minDamage: number;
  maxDamage: number;
  /** Counter damage assuming the low-luck initial hit. */
  counterMax: number;
  canCounter: boolean;
  /** The chance, 0-1, that it fires back if it can: 1 unless it has fired back this turn already, and needs its nerve for more. */
  counterChance: number;
  /** The chance, 0-1, that it lands on the target at all: 1 but for a kind that scatters. */
  onTarget: number;
}

/** Behind these, men load and fire back at one attacker after another more readily, and their nerve is not tested when they are hit. */
const DUG_IN: Terrain[] = ['fort', 'works', 'lane'];
export const dugIn = (state: GameState, u: Point): boolean => DUG_IN.includes(terrainAt(state, u.x, u.y));

/**
 * It does not fire back again this turn, and whoever attacks it now gets off free: it failed the nerve check for firing
 * back. As the rule was before Nerve, it has fired back once, and is not behind works, on a ship or standing firm.
 */
export const spent = (state: GameState, u: Unit): boolean =>
  nerveReplies(state) ? !!u.silent : !!u.replied && hasRule(state, 'reprisal') && !dugIn(state, u) && !isBoat(u) && !standsFirm(state, u);

/** Whether these guns are on the road behind their horses this turn, and cannot fire (Scenario.hitched). */
export function isHitched(state: GameState, u: Pick<Unit, 'id'>): boolean {
  const { hitched } = state.scenario;
  return !!hitched && state.turn >= hitched.from && state.turn <= hitched.until && hitched.units.includes(u.id);
}

/** Whether this unit sits out its own turn now: nobody has told it that an attack is coming (Scenario.unready), it has been sent somewhere and goes when the turn ends (Scenario.errand), or it waits to see who wins (Scenario.wavering). */
export function takesNoOrders(state: GameState, u: Pick<Unit, 'id' | 'errand' | 'waits'>): boolean {
  const { unready } = state.scenario;
  return !!u.errand || !!u.waits || (!!unready && state.turn <= unready.from && unready.units.includes(u.id));
}

/** Whether this unit is not ready for an attack now, and does not fire back (Scenario.unready): on the enemy's turns only. */
export function isUnready(state: GameState, u: Pick<Unit, 'id' | 'side'>): boolean {
  const { unready } = state.scenario;
  return !!unready && state.active !== u.side && state.turn >= unready.from && state.turn <= unready.until && unready.units.includes(u.id);
}

/** Whether these guns are part of a great cannonade now (Scenario.cannonade). */
export function inCannonade(state: GameState, u: Pick<Unit, 'side' | 'type'>): boolean {
  const c = state.scenario.cannonade;
  return !!c && c.side === u.side && state.active === u.side && state.turn >= c.from && state.turn <= c.until && can(u.type, 'cannonade');
}

/** The guns on land, whose hits can stun. */
export const ARTILLERY: UnitType[] = kindsThat('battery');

/** A hit by artillery has to take this share of the health a unit has left to stun it at all. */
export const STUN_LEAST = 0.2;

/**
 * The chance, 0-1, that a hit by artillery, or by another kind that stuns, stuns whoever it hits: the share it takes of the health the unit had left, if that is STUN_LEAST or more.
 * Ships do not stun and are not stunned, and nor is a unit that never fires back anyway.
 */
export function stunChance(state: GameState, attacker: Unit, defender: Unit, damage: number, sure = false): number {
  if (!(can(attacker.type, 'battery') || (can(attacker.type, 'stuns') && !state.scenario.oldPace)) || isBoat(defender) || UNIT_STATS[defender.type].indirect || defender.hp <= 0) return 0;
  if (sure && damage > 0) return 1;
  const share = Math.min(1, damage / defender.hp);
  return share >= STUN_LEAST ? share : 0;
}

export function canCounter(state: GameState, _attacker: Unit, attackerPos: Point, defender: Unit): boolean {
  if (chargeOf(state, _attacker) && manhattan(attackerPos, defender) === 1) return false;
  const ds = UNIT_STATS[defender.type];
  const d = reachTo(state, defender, defender, attackerPos);
  // one that has to stand still to shoot can still defend itself hand to hand, where the war has a number for that
  const handToHand = d === 1 && !state.scenario.oldHits && !!hitOf(defender.type)?.damage;
  if ((ds.indirect && !handToHand) || defender.stunned || defender.shaken || defender.routed || isUnready(state, defender) || spent(state, defender) || outOfItsLine(state, defender, _attacker)) return false;
  // it fights back only at an enemy it faces: one at its side or behind it, toward whom it can't turn any more, gets off free
  const angle = angleOf(state, attackerPos, defender);
  if (angle === 'rear' || (angle === 'side' && !state.scenario.oldSide)) return false;
  // the few throws it has are for its own attacks
  if (d > 1 && throwsLeft(state, defender) !== null) return false;
  const { min, max } = attackRange(state, defender, defender, false);
  return d >= min && d <= max && canFireAt(state, defender, defender, attackerPos);
}

/** How often a kind that scatters hits the tile it aims at. Otherwise its shot comes down on one of the tiles around it, each as likely. */
export const ON_TARGET = 0.4;
export const onTarget = (state: GameState, attacker: Unit, aim: Point): number => (can(attacker.type, 'scatters') && !strikesWall(state, attacker, aim) ? ON_TARGET : 1);

/** The tiles around `aim`, corners too, that a shot from `from` may stray to: not off the map, nor onto the unit that sent it. */
export function strayTiles(state: GameState, from: Point, aim: Point): Point[] {
  const tiles: Point[] = [];
  for (let y = aim.y - 1; y <= aim.y + 1; y++)
    for (let x = aim.x - 1; x <= aim.x + 1; x++)
      if ((x !== aim.x || y !== aim.y) && (x !== from.x || y !== from.y) && x >= 0 && y >= 0 && x < state.scenario.width && y < state.scenario.height) tiles.push({ x, y });
  return tiles;
}

/** Where a shot at `aim` comes down, if not there. Luck is drawn only for a kind that scatters. */
export function strayTile(state: GameState, attacker: Unit, aim: Point): Point | null {
  if (!can(attacker.type, 'scatters') || rand(state) < ON_TARGET) return null;
  const tiles = strayTiles(state, attacker, aim);
  return tiles[Math.floor(rand(state) * tiles.length)];
}

/** A shot that came down where nobody was. */
export function missed(state: GameState, attacker: Unit, aimedAt: Unit): void {
  state.log.push(`${attacker.name} misses ${aimedAt.name}.`);
  attacker.acted = attacker.moved = attacker.fired = true;
}

/** Predict an attack as if the attacker stood at `from`. */
export function forecast(state: GameState, attacker: Unit, defender: Unit, from: Point): Forecast {
  const moved = { ...attacker, x: from.x, y: from.y };
  const hit = damageBy(state, moved, attacker.hp, defender, defender.hp);
  const [minDamage, maxDamage] = [hit(0), hit(9)];
  const counterOk = canCounter(state, moved, from, defender) && defender.hp - minDamage > 0;
  let counterMax = 0;
  if (counterOk) {
    const left = defender.hp - minDamage;
    counterMax = computeDamage(state, defender, returnFireHp(state, defender, defender.hp, left), moved, attacker.hp, 9);
  }
  return { minDamage, maxDamage, counterMax, canCounter: counterOk, counterChance: counterOk ? replyChance(state, defender, from) : 0, onTarget: onTarget(state, moved, defender) };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** Whether a unit still waits for an order this turn. Those on guard, on the march, at work on a line and taking a place need none. */
export const awaitsOrders = (state: GameState, u: Unit): boolean => !state.result && u.side === state.active && !u.acted && !u.guard && !u.march && !u.line && !keepsTaking(state, u);

/**
 * The unit that the arrow keys go to from the unit `from`, forward or back through `order` and round its end: the next that still
 * waits for an order. A unit that needs none this turn is passed over. With nobody waiting there is none; with only `from` waiting it
 * is `from` again.
 */
export function nextInOrder(state: GameState, order: Unit[], from: string | undefined | null, by: 1 | -1): Unit | undefined {
  const [at, n] = [order.findIndex((u) => u.id === from), order.length];
  for (let i = 1; i <= n; i++) {
    const u = order[at < 0 ? (by > 0 ? i - 1 : n - i) : (((at + by * i) % n) + n) % n];
    if (awaitsOrders(state, u)) return u;
  }
  return undefined;
}

/** The unit that gets the next order, once the one at `from` has had its own: the nearest that still waits for one, and of several as near the first in the list. */
export function nextToOrder(state: GameState, from: Point): Unit | undefined {
  let next: Unit | undefined;
  for (const u of state.units) if (awaitsOrders(state, u) && (!next || manhattan(u, from) < manhattan(next, from))) next = u;
  return next;
}

export function activeUnits(state: GameState): Unit[] {
  return state.units.filter((u) => u.side === state.active && !u.acted);
}

export function moveUnit(state: GameState, unit: Unit, x: number, y: number): void {
  if (unit.x === x && unit.y === y) return;
  unit.x = x;
  unit.y = y;
  unit.moved = true;
  resetAbandonedCaptures(state);
}

/** The chance of a torpedo going off under this unit if it stops at a tile. */
export const mineRisk = (state: GameState, unit: { side: Side; type: string }, at: Point): number =>
  terrainAt(state, at.x, at.y) === 'mines' && isBoat(unit) && state.scenario.torpedoes !== unit.side ? MINE_CHANCE : 0;

/** A ship has stopped among the torpedoes: one may go off under it. Null if none does. A replay of history knows (`fate`). */
export function strikeMine(state: GameState, unit: Unit, fate?: boolean): MineHit | null {
  const risk = mineRisk(state, unit, unit);
  if (!risk || !(fate ?? rand(state) < risk)) return null;
  const damage = fate ? unit.hp : Math.min(unit.hp, MINE_DAMAGE);
  unit.hp -= damage;
  const sunk = unit.hp <= 0;
  recordLoss(state, unit.side, unit.type, damage, sunk);
  state.log.push(sunk ? `${unit.name} strikes a torpedo and sinks!` : `${unit.name} strikes a torpedo!`);
  if (sunk) state.units = state.units.filter((u) => u !== unit);
  checkVictory(state);
  return { damage, sunk };
}

/** Bullets cut down the corn where somebody was hit. Returns where it fell. */
function trample(state: GameState, hits: Point[]): Point[] {
  const cut = hits.filter((p) => terrainAt(state, p.x, p.y) === 'corn');
  for (const { x, y } of cut) {
    setTerrain(state, { x, y }, 'stubble');
    (state.works ??= []).push({ x, y, terrain: 'stubble', was: 'corn' });
  }
  if (cut.length) state.log.push('The corn is cut down as if with a knife.');
  return cut;
}

/** What the log says of a unit whose nerve failed. */
const MORALE_NEWS = { pinned: 'pinned', back: 'driven back', cornered: 'nowhere to fall back to', routed: 'routed', surrendered: 'surrenders' } as const;

/** `stray`: the shot was meant for somebody else. It does all it would do to anybody, and the defender may be of the attacker's own side. */
export function attack(state: GameState, attacker: Unit, defender: Unit, outright = false, stray = false): AttackResult {
  const own = attacker.side === defender.side;
  const luck = Math.floor(rand(state) * 10);
  const before = defender.hp;
  const at = { x: defender.x, y: defender.y };
  if (usesPowder(state, attacker)) state.shotsFired = (state.shotsFired ?? 0) + 1;
  // one that was to give ground cannot, before an attack at its side or from behind, though it turns to face it
  const caught = !outright && !stray && !own && !!defender.yields && !state.scenario.oldGive && manhattan(attacker, defender) === 1 && !!angleAsItStands(state, attacker, defender);
  if (caught) delete defender.yields;
  // the first attack on it in a turn by an enemy beside it finds it turned to face it
  const turned = !outright && !stray && meetAttack(state, attacker, defender);
  const charge = !outright && !stray && chargeBonus(state, attacker, defender) > 0;
  const back = outright || stray || own ? null : givesTo(state, attacker, defender);
  const damage = outright ? defender.hp : Math.min(defender.hp, computeDamage(state, attacker, attacker.hp, defender, defender.hp, luck));
  const stun = state.scenario.fireRules === 0 ? 0 : stunChance(state, attacker, defender, damage, inCannonade(state, attacker));
  defender.hp -= damage;
  if (!own) state.dealt[attacker.id] = (state.dealt[attacker.id] ?? 0) + damage;
  recordLoss(state, defender.side, defender.type, damage, defender.hp <= 0);
  let counter = 0;
  // it fires back at the first for sure, and at whoever comes after that if its nerve holds: luck is drawn only when there is a check
  const again = !own && defender.hp > 0 && canCounter(state, attacker, attacker, defender) ? replyChance(state, defender, attacker) : 0;
  const quiet = again > 0 && again < 1 && rand(state) >= again;
  if (quiet) defender.silent = true;
  if (again > 0 && !quiet) {
    const cluck = Math.floor(rand(state) * 10);
    counter = Math.min(attacker.hp, computeDamage(state, defender, returnFireHp(state, defender, before, defender.hp), attacker, attacker.hp, cluck));
    attacker.hp -= counter;
    defender.replied = true;
    if (nerveReplies(state)) defender.replies = (defender.replies ?? 0) + 1;
    state.dealt[defender.id] = (state.dealt[defender.id] ?? 0) + counter;
    recordLoss(state, attacker.side, attacker.type, counter, attacker.hp <= 0);
  }
  // after it has fired back at the guns themselves: the volleys count as fired together
  const stunned = stun > 0 && defender.hp > 0 && !defender.shaken && rand(state) < stun;
  if (stunned) defender.shaken = true;
  // and after that its nerve: it has fired back, and now holds, is pinned, gives ground or runs
  const morale = outright || back ? null : testMorale(state, attacker, defender, damage, before);
  if (morale?.loss) recordLoss(state, defender.side, defender.type, morale.loss, defender.hp <= 0);
  // or it was told to give ground: it goes back whatever the blow was, and he goes after it
  const stood = { x: attacker.x, y: attacker.y };
  const gave = back && defender.hp > 0 ? giveGround(state, attacker, defender, back) : undefined;
  if (caught && !defender.routed) defender.yields = true; // before the next one that meets its front it does
  const result: AttackResult = {
    attackerId: attacker.id,
    defenderId: defender.id,
    damage,
    counter,
    defenderDestroyed: defender.hp <= 0,
    attackerDestroyed: attacker.hp <= 0,
    ...(stunned ? { stunned } : {}),
    ...(turned ? { turned } : {}),
    ...(charge ? { charge } : {}),
    ...(quiet ? { quiet } : {}),
    ...(gave ? { gave } : {}),
    ...(morale ? { morale } : {}),
  };
  state.log.push(
    `${attacker.name} ${stray ? 'misses, and hits' : charge ? 'charges' : 'attacks'} ${defender.name}: -${damage}${counter ? `, counter -${counter}` : ''}${quiet ? ', no fire back' : ''}${stunned ? ', stunned' : ''}${gave ? `, gives ground${gave.followed ? ' and draws it on' : ''}` : ''}${morale && morale.result !== 'held' ? `, ${MORALE_NEWS[morale.result]}` : ''}`,
  );
  for (const t of morale?.trampled ?? []) state.log.push(`${defender.name} runs through ${state.units.find((u) => u.id === t.id)?.name ?? 'its own side'}: -${t.loss}`);
  if (morale?.off) state.log.push(`${defender.name} ${morale.result === 'surrendered' ? 'gives up' : morale.result === 'routed' ? 'is routed from' : 'is driven off'} ${morale.off}.${state.scenario.oldNerve ? '' : ' Nobody can take it before the turn ends.'}`);
  attacker.acted = true;
  attacker.moved = true;
  attacker.fired = true;
  if (can(attacker.type, 'oneCharge')) attacker.charged = true;
  const cut = trample(state, [...(damage ? [at] : []), ...(counter ? [stood] : [])]);
  if (cut.length) result.cut = cut;
  result.lit = hotShot(state, attacker, at) ?? catchFire(state, attacker, at) ?? undefined;
  if (!outright && throwsLeft(state, attacker) !== null && manhattan(stood, at) > 1) attacker.thrown = (attacker.thrown ?? 0) + 1;
  spendVolley(state, attacker); // the last one can start a fire too
  state.units = state.units.filter((u) => u.hp > 0);
  resetAbandonedCaptures(state);
  checkVictory(state);
  return result;
}

/** Whether a kind can take an objective: everybody who fights on foot. In a replay from before that was the rule, those who shoot or throw cannot. */
export const takesPlaces = (state: GameState, type: UnitType): boolean => UNIT_STATS[type].canCapture && !(state.scenario.oldTakers && UNIT_STATS[type].tookNone);

export function canCapture(state: GameState, unit: Unit): boolean {
  if (!takesPlaces(state, unit.type) || unit.routed || crabAlive(state)) return false;
  const obj = objectiveAt(state, unit.x, unit.y);
  return !!obj && obj.owner !== unit.side && obj.capturedBy === unit.side && !obj.driven;
}

/** The objective a unit stands on and could begin to capture, had its defenders not been driven off it on this very turn: canCapture says no, and this says why. */
export function waitsToCapture(state: GameState, unit: Unit): Objective | undefined {
  if (!takesPlaces(state, unit.type) || unit.routed || crabAlive(state)) return undefined;
  const obj = objectiveAt(state, unit.x, unit.y);
  return obj && obj.owner !== unit.side && obj.capturedBy === unit.side && obj.driven ? obj : undefined;
}

/** Whether a unit goes on taking the place it stands on by itself. */
export const keepsTaking = (state: GameState, u: Unit): boolean => !!u.taking && canCapture(state, u);

/** Each friendly unit beside an objective that could take it itself takes this many points more off it, when the unit on it captures. */
export const CAPTURE_HELP = 20;

/** The friendly units beside `at` that help a unit there to take the place: those of a kind that captures, not routed and not stunned. */
export const captureHelpers = (state: GameState, unit: Pick<Unit, 'side' | 'id'>, at: Point): Unit[] =>
  state.scenario.oldPivot
    ? []
    : neighbors(state, at.x, at.y)
        .map((p) => unitAt(state, p.x, p.y))
        .filter((v): v is Unit => !!v && v.id !== unit.id && v.side === unit.side && v.hp > 0 && takesPlaces(state, v.type) && !v.routed && !v.stunned);

/** The capture points a unit takes off the objective under it in one turn: its health, and CAPTURE_HELP for each helper beside it. Never the whole 200 at once. */
export const captureRate = (state: GameState, unit: Unit, at: Point = unit): number => holdingPoints(state, unit) + CAPTURE_HELP * captureHelpers(state, unit, at).length;

export function capture(state: GameState, unit: Unit, outright = false): { done: boolean; left: number } {
  const obj = objectiveAt(state, unit.x, unit.y);
  if (!obj || !canCapture(state, unit)) return { done: false, left: obj?.capturePoints ?? 0 };
  const safe = shielded(state, obj.owner);
  const keeper = obj.owner;
  obj.capturePoints -= outright ? obj.capturePoints : captureRate(state, unit);
  unit.acted = true;
  unit.moved = true;
  let done = false;
  if (obj.capturePoints <= 0) {
    obj.capturePoints = 0;
    obj.owner = unit.side;
    done = true;
    state.log.push(`${unit.name} seizes ${obj.name}!`);
    if (holdsAll(state) === unit.side && !state.scenario.tutorial) state.log.push(`${TheyIn(state.scenario, otherSide(unit.side))} ${oneOrManyIn(state.scenario, otherSide(unit.side), 'has', 'have')} one turn to win it back.${winning(state, unit.side) && !neverBreaks(state, unit.side) ? ` Until then the ${sideIn(state.scenario, unit.side).name} army cannot break.` : ''}`);
  } else {
    const safeNow = closing(state, unit.side) === obj && !neverBreaks(state, unit.side);
    state.log.push(`${unit.name} is taking ${obj.name} (${obj.capturePoints} of ${wholeOf(obj)} left)${safeNow ? `. The ${sideIn(state.scenario, unit.side).name} army cannot break while it keeps that up` : ''}`);
  }
  breakNews(state, obj, keeper, safe);
  checkVictory(state);
  return { done, left: obj.capturePoints };
}

export function wait(_state: GameState, unit: Unit): void {
  unit.acted = true;
  unit.moved = true;
}

/** Points an objective gets back each turn with nobody on it, under the rule Contested ground. */
export const DRIFT = 20;

/** Contested ground: at the end of its owner's turn, an objective wins back some of what the enemy has taken of it. */
function winBack(state: GameState): void {
  if (!hasRule(state, 'contested') || crabAlive(state)) return;
  for (const o of state.objectives) {
    if (o.unit || o.owner !== state.active || o.owner === o.capturedBy || o.capturePoints >= wholeOf(o)) continue;
    const u = unitAt(state, o.x, o.y);
    if (u && u.side !== o.owner) continue;
    const by = u && fights(u) ? Math.max(DRIFT, holdingPoints(state, u)) : DRIFT;
    const safe = shielded(state, o.owner);
    o.capturePoints = Math.min(wholeOf(o), o.capturePoints + by);
    const now = o.capturePoints === wholeOf(o) ? 'safe again' : `${o.capturePoints} of ${wholeOf(o)}`;
    state.log.push(u ? `${o.name} won back by ${u.name} (${now})` : `${o.name} recovers (${now})`);
    breakNews(state, o, o.owner, safe);
  }
}

/** Whether this place has been taken by the side that wants it. */
export const hasFallen = (state: GameState, o: Objective): boolean => o.owner === o.capturedBy && o.owner !== state.scenario.objectives.find((q) => q.id === o.id)?.owner;

/**
 * The side that holds every place it needs, and wins unless the other wins one back by the end of its next turn. If both do,
 * it is the one that took them first: the other has taken its own since, in the turn that is going on.
 */
export function holdsAll(state: GameState): Side | null {
  for (const side of state.scenario.oldTaken ? SIDES : [otherSide(state.active), state.active]) {
    const wanted = state.objectives.filter((o) => o.capturedBy === side);
    const held = wanted.filter((o) => hasFallen(state, o)).length;
    if (held && (held === wanted.length || !state.scenario.needsAll?.includes(side))) return side;
  }
  return null;
}

/** The end of the battle by a place that has fallen, if a side holds all it needs. */
function placeFell(state: GameState): void {
  const winner = holdsAll(state);
  if (!winner) return;
  const names = state.objectives.filter((o) => o.capturedBy === winner && hasFallen(state, o)).map((o) => o.name);
  state.result = { winner, reason: 'objective', detail: `${names.join(' and ')} ${names.length > 1 ? 'have' : 'has'} fallen.` };
}

/**
 * As the active side's turn ends: a place it has lost is its own again if a unit of its that can fight stands there. If the
 * other side still holds all it needs after that, the counterattack has failed and the battle is over.
 */
function counterattack(state: GameState): void {
  if (crabAlive(state)) return;
  for (const o of state.objectives) {
    if (o.capturedBy === state.active || !hasFallen(state, o)) continue;
    const u = unitAt(state, o.x, o.y);
    if (!u || u.side !== state.active || !fights(u)) continue;
    o.owner = state.active;
    o.capturePoints = hasRule(state, 'contested') ? Math.min(wholeOf(o), holdingPoints(state, u)) : wholeOf(o);
    state.log.push(`${u.name} wins back ${o.name}!`);
    breakNews(state, o, o.owner, false);
  }
  if (holdsAll(state) === otherSide(state.active)) placeFell(state);
  else if (!state.scenario.oldHeld) checkVictory(state); // an army that only its prize kept from breaking has lost it
}

export function resetAbandonedCaptures(state: GameState): void {
  if (hasRule(state, 'contested')) return; // it has to be won back
  for (const o of state.objectives) {
    if (o.unit || o.owner === o.capturedBy) continue;
    const u = unitAt(state, o.x, o.y);
    if (u?.side === o.capturedBy || o.capturePoints >= wholeOf(o)) continue;
    const safe = shielded(state, o.owner);
    o.capturePoints = wholeOf(o);
    breakNews(state, o, o.owner, safe);
  }
}

/** Nearest free, passable tile to (x,y) for an arriving unit. */
function freeTileNear(state: GameState, x: number, y: number, type: Unit['type']): Point | null {
  for (let r = 0; r < state.scenario.width + state.scenario.height; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (!inBounds(state, nx, ny)) continue;
        if (!isFinite(groundAt(state, nx, ny).cost[type])) continue;
        if (unitAt(state, nx, ny) || crabOn(state, nx, ny) || ablazeAt(state, { x: nx, y: ny })) continue;
        return { x: nx, y: ny };
      }
    }
  }
  return null;
}

/**
 * The objectives that the side which wins on time still has, of those the other side wins by taking: what stands between that
 * side and a win when the turns run out. None where the battle is decided by who holds one place at the end.
 */
export function stillKept(state: GameState, winner: Side): Objective[] {
  return state.scenario.contest ? [] : state.objectives.filter((o) => o.capturedBy !== winner && o.owner === winner);
}

/** "Turkey Hill (40/200)", "A (200/200) or B (120/200)": objectives with their capture points, as the side panel has them. */
/** A place's name as it stands inside a sentence: "The ridge" is "the ridge" there. */
export const inSentence = (name: string): string => name.replace(/^The /, 'the ');

export const withPoints = (places: readonly Objective[], join: 'and' | 'or'): string => {
  const each = places.map((o) => `${inSentence(o.name)} (${o.capturePoints}/${wholeOf(o)})`);
  return each.length > 2 ? `${each.slice(0, -1).join(', ')} ${join} ${each[each.length - 1]}` : each.join(` ${join} `);
};

/** The parts of the day at which a battle that ends can be said to end with nightfall. */
const DUSK = ['evening', 'late evening', 'night'];

/** Why the battle went to the side that wins on time, when its last turn is over. Empty where no objective says it. */
function whyTimeWon(state: GameState): string {
  const sc = state.scenario;
  if (sc.draws) return 'Time ran out before either army had won.';
  const kept = stillKept(state, sc.turnLimitWinner);
  if (!kept.length) return '';
  const whose = sideIn(state.scenario, sc.turnLimitWinner).theirs;
  // night falls only where the last turn is in the evening: Seven Pines ends at half past eleven in the morning, Appomattox at half past ten
  const part = timeOf({ ...state, turn: sc.turnLimit })?.part;
  const when = sc.clock || (part && !DUSK.includes(part)) ? 'Time runs out' : 'Night falls';
  if (kept.length > 1) return `${when}, and ${withPoints(kept, 'and')} are still ${whose}.`;
  const [o] = kept;
  if (o.unit) return `${when}, and ${o.name} is still on the field, with ${o.capturePoints} of ${wholeOf(o)} health.`;
  const left = o.capturePoints >= wholeOf(o) ? `all ${wholeOf(o)} of its capture points` : `${o.capturePoints} of its ${wholeOf(o)} capture points`;
  return `${when}, and ${inSentence(o.name)} is still ${whose}: ${left} are left.`;
}

/** Who wins if the battle lasts to its last turn, as it stands, and how many turns are left, this one included. Null for a battle without a last turn, and for a lesson. */
export function holdOut(state: GameState): { winner: Side; left: number; of: number } | null {
  const sc = state.scenario;
  if (sc.tutorial || sc.annihilation || sc.draws || !Number.isFinite(sc.turnLimit)) return null;
  // the turns that the giant crab took do not count
  const left = sc.turnLimit + (state.crabTurns ?? 0) - state.turn + 1;
  return { winner: (sc.contest && contestHolder(state)) || sc.turnLimitWinner, left: Math.max(0, Math.min(sc.turnLimit, left)), of: sc.turnLimit };
}

export interface TurnStartInfo {
  arrived: Unit[];
  events: ScenarioEvent[];
  /** Units of the side whose turn ended that a fire hurt. */
  scorched?: Scorched[];
  /** Tiles that a fire has spread to. */
  spread?: Point[];
  /** What is said of the weather, if it has changed, or of a river that has fallen. */
  weather?: string;
  /** Routed units of the side whose turn begins that ran on, and those that rallied (morale.ts). */
  fled?: { id: string; from: Point; to: Point; path: Point[] }[];
  /** Where routed units stood that had nowhere to run, and surrendered. */
  gaveUp?: Point[];
  rallied?: string[];
  /** Units that the battle had sent somewhere, and that marched on as the turn of their side ended: by which tiles (errand.ts). */
  marched?: { id: string; path: Point[] }[];
  /** Contingents that have made up their minds (wavering.ts). */
  minds?: Mind[];
}

/** The river is low enough to wade in places. What engineers have bridged stays as it is. */
function riverFalls(state: GameState, falls: NonNullable<Scenario['falls']>) {
  for (const p of falls.tiles) {
    const was = terrainAt(state, p.x, p.y);
    if (was !== 'water' && was !== 'river') continue;
    setTerrain(state, p, falls.to);
    (state.works ??= []).push({ x: p.x, y: p.y, terrain: falls.to, was });
  }
  state.log.push(falls.text);
}

/** End the active side's turn and start the next one. */
export function endTurn(state: GameState): TurnStartInfo {
  if (state.result) return { arrived: [], events: [] };
  const sc = state.scenario;
  const marched = marchErrands(state);
  guardsFace(state);
  blazeSpreads(state);
  const scorched = scorch(state);
  if (blazing(state).length || scorched.some((s) => s.destroyed)) {
    checkVictory(state);
    if (state.result) return { arrived: [], events: [], scorched };
  }
  winBack(state);
  counterattack(state);
  if (state.result) return { arrived: [], events: [], scorched };
  look(state, state.active);
  const next = otherSide(state.active);
  let weather: string | undefined;
  if (next === sc.firstSide) {
    // the turns the giant crab held the battle up do not count
    if (crabAlive(state)) state.crabTurns = (state.crabTurns ?? 0) + 1;
    else if (state.turn >= sc.turnLimit + (state.crabTurns ?? 0)) {
      placeFell(state); // night leaves no time for a counterattack
      const timeUp = sc.exit || sc.protect ? '' : whyTimeWon(state);
      state.result ??= {
        winner: sc.turnLimitWinner,
        reason: 'turnLimit',
        detail: [timeUp, sc.exit && !sc.nightfall ? `${sc.clock ? 'Time ran out' : 'Night fell'} before ${sc.exit.what.replace(/^The /, 'the ')} could get away.` : sc.nightfall ?? (sc.protect ? (sc.protect.wagons ? 'The wagons got through.' : 'The civilians are safe.') : (timeUp ? '' : `The day ends with the field in ${sideIn(state.scenario, sc.turnLimitWinner).name} hands.`))].filter(Boolean).join(' '),
        ...(sc.contest ? atNightfall(state) : {}),
      };
      return { arrived: [], events: [] };
    }
    state.turn += 1;
    weather = turnWeather(state);
    if (sc.falls?.turn === state.turn) {
      riverFalls(state, sc.falls);
      weather = sc.falls.text;
    }
  }
  state.active = next;
  for (const o of state.objectives) delete o.driven;
  const minds = makeUpMinds(state);
  for (const u of state.units) {
    delete u.replied;
    delete u.replies;
    delete u.silent;
    delete u.shaken;
    delete u.faced;
    delete u.fled;
    if (u.side === next) {
      // the stunned sit this turn out, and so do those who do not know that an attack is coming
      u.began = { x: u.x, y: u.y };
      beginErrand(state, u);
      u.moved = u.acted = !!u.stunned || takesNoOrders(state, u);
      resupply(state, u);
      drink(state, u);
      delete u.fired;
      delete u.nursed;
      delete u.yields;
    } else {
      delete u.stunned;
      // it has sat its turn out, unless it was pinned after it had moved
      if (u.pinnedNext) delete u.pinnedNext;
      else delete u.pinned;
    }
  }
  const nerve = hasMorale(state) ? routedTurn(state, next) : { fled: [], rallied: [], gaveUp: [] };
  // a unit that has just rallied is under the battle's orders again like the rest: it was running when they were given out
  if (!sc.oldLead) {
    for (const id of nerve.rallied) {
      const u = state.units.find((v) => v.id === id);
      if (!u) continue;
      beginErrand(state, u);
      if (takesNoOrders(state, u)) u.moved = u.acted = true;
    }
  }
  const arrived: Unit[] = [];
  if (state.ferried === undefined && sc.reinforcements.some((r) => r.ferry && r.side === next && ferryReady(state, r))) state.ferried = state.turn;
  for (const r of sc.reinforcements) {
    if (dueTurn(state, r) !== state.turn || r.side !== next) continue;
    for (const spec of r.units) {
      if (getUnit(state, spec.id)) continue;
      const spot = freeTileNear(state, spec.x, spec.y, spec.type);
      if (!spot) continue;
      const u = makeUnit({ ...spec, x: spot.x, y: spot.y }, state.scenario);
      state.units.push(u);
      faceAtFirst(state, u);
      if (inLine(u, sc)) state.fielded[u.side] += u.hp;
      arrived.push(u);
      // one that the battle sends somewhere on the very turn it comes on
      beginErrand(state, u);
      if (u.errand) u.moved = u.acted = true;
    }
  }
  blazeTurn(state);
  const spread = burnDown(state);
  checkVictory(state);
  const events = state.result ? [] : fireEvents(state, 'turnStart');
  leadNews(state);
  return { arrived, events, scorched, spread, ...(weather ? { weather } : {}), ...(nerve.fled.length ? { fled: nerve.fled } : {}), ...(nerve.rallied.length ? { rallied: nerve.rallied } : {}), ...(nerve.gaveUp.length ? { gaveUp: nerve.gaveUp } : {}), ...(marched.length ? { marched } : {}), ...(minds.length ? { minds } : {}) };
}

// ---------------------------------------------------------------------------
// Victory and scripted events
// ---------------------------------------------------------------------------

/** Kinds of unit that cannot fight and do not count toward an army's strength. */
const NONCOMBATANTS: string[] = kindsThat('noncombatant');

/** Civilians and supply wagons: what some battles are about keeping safe, or getting away. */
export const inCare = (u: { type: string }): boolean => can(u.type, 'inCare');

/** Soldiers with rifles, as against civilians, wagons and ambulances. */
export const fights = (u: { type: string }): boolean => !NONCOMBATANTS.includes(u.type);

/**
 * Units that count toward an army's strength, and so toward whether it breaks: its fighting men, but not engineers
 * or signal corps, who are too few to hold a line, and whose safety behind it should not keep an army from breaking.
 * Boats only count in a battle of ships, and when they have troops aboard: those are the army.
 * Whoever waits to see who wins is in nobody's army yet.
 */
export const inLine = (u: { type: string; carries?: string; waits?: true }, sc: { naval?: boolean }): boolean =>
  fights(u) && !u.waits && !canAny(u.type, 'builds', 'signals') && (!!sc.naval || !isBoat(u) || !!u.carries);

export const isBoat = (u: { type: string }): boolean => can(u.type, 'sails');

export function strength(state: GameState, side: Side): number {
  return state.units.filter((u) => u.side === side && inLine(u, state.scenario)).reduce((s, u) => s + u.hp, 0);
}

/** What a side has left, those who got away included, and what that is a share of. */
export function armyLeft(state: GameState, side: Side): { left: number; of: number } {
  const away = state.away?.[side] ?? 0;
  return { left: strength(state, side) + away, of: state.fielded[side] + away };
}

/** The share of its army that a side has left, 0-1. A unit getting away does not change it. */
export function shareLeft(state: GameState, side: Side): number {
  const { left, of } = armyLeft(state, side);
  return of ? left / of : 0;
}

/** That share in percent, as it is shown everywhere: always rounded down, so that nobody reads 72% and misses the star for 72%, or 20% with an army that has broken. */
export const wholePercent = (share: number): number => Math.floor(share * 100 + 1e-6);

/** Whose the contested place is: whoever stands on it, or failing that has more strength within 2 tiles of it. */
export function contestHolder(state: GameState): Side | null {
  const c = state.scenario.contest;
  if (!c) return null;
  const on = unitAt(state, c.x, c.y);
  if (on && fights(on)) return on.side;
  const near = (s: Side) => state.units.filter((u) => u.side === s && fights(u) && manhattan(u, c) <= 2).reduce((n, u) => n + u.hp, 0);
  const u = near(FIRST);
  const k = near(SECOND);
  return u > k ? FIRST : k > u ? SECOND : null;
}

/** The result at nightfall in a battle for a contested place. */
function atNightfall(state: GameState): { winner: Side; detail: string } {
  const c = state.scenario.contest!;
  const holder = contestHolder(state);
  const winner = holder ?? state.scenario.turnLimitWinner;
  const when = state.scenario.clock ? 'the end' : 'nightfall';
  return { winner, detail: holder ? `${c.name} is in ${sideIn(state.scenario, holder).name} hands at ${when}.` : `Neither side holds ${c.name.replace(/^The /, 'the ')} at ${when}.` };
}

/** Whether the ferry is at its landing, and not on the way over or back. */
export const raftIn = (state: GameState): boolean => {
  const { raft } = state.scenario;
  const last = state.raftTrip;
  return !!raft && (!last || state.turn >= last.turn + raft.every || (state.turn === last.turn && last.took < raft.carries));
};
/** What is still to be bridged before anybody can get on the ferry: nothing once its own tile is, whichever way that was reached. */
export const landingLeft = (state: GameState): Point[] => {
  const wet = (p: Point) => !isFinite(groundAt(state, p.x, p.y).cost[FOOT]);
  const { raft } = state.scenario;
  return raft && wet(raft.at) ? raft.landing.filter(wet) : [];
};
/** The water still to be bridged, for the ferry and at the place meant for a bridge: outlined on the map. */
export const toBridge = (state: GameState): Point[] => [...landingLeft(state), ...(state.scenario.bridgeSite ?? []).filter((p) => !isFinite(groundAt(state, p.x, p.y).cost[FOOT]))];
const onRaft = (state: GameState, u: Unit): boolean => {
  const at = state.scenario.raft?.at;
  return !!at && u.x === at.x && u.y === at.y && raftIn(state) && !can(u.type, 'builds');
};

/** Whether a unit standing where it is leaves the map now. */
export function leavesMap(state: GameState, u: Unit): boolean {
  const e = state.scenario.exit;
  if (e && u.side === e.side && !can(u.type, 'supplies') && onRaft(state, u)) return true;
  return !!e && u.side === e.side && u.x === e.x && (!e.rows || (u.y >= e.rows[0] && u.y <= e.rows[1])) && (!e.civilians || inCare(u)) && !can(u.type, 'supplies');
}

/** Whether a unit counts toward getting away, wherever it stands. */
export const mayLeave = (state: GameState, u: Unit): boolean => {
  const e = state.scenario.exit;
  return !!e && u.side === e.side && (!e.civilians || inCare(u)) && (!e.units || e.units.includes(u.id)) && !can(u.type, 'supplies') && !state.scenario.aground?.includes(u.id);
};

/** Whether the objective is about this unit: it has to get away, or be kept safe. It gets a star on the map. */
export const isKeyUnit = (state: GameState, u: Unit): boolean => {
  const { annihilation, flagship, protect } = state.scenario;
  return mayLeave(state, u) || (!annihilation && flagship?.unit === u.id) || (protect?.side === u.side && inCare(u));
};

/** How many have got away of those that count. */
export const awayCount = (state: GameState): number => {
  const only = state.scenario.exit?.units;
  return only ? state.escaped.filter((id) => only.includes(id)).length : state.escaped.length;
};

/** Takes a unit off the map by the way off, counting it as got away. */
export function escape(state: GameState, u: Unit): void {
  if (onRaft(state, u)) state.raftTrip = { turn: state.turn, took: state.raftTrip?.turn === state.turn ? state.raftTrip.took + 1 : 1 };
  state.units = state.units.filter((v) => v !== u);
  state.escaped.push(u.id);
  // no longer on the field, but not lost to the army either
  if (inLine(u, state.scenario)) {
    state.fielded[u.side] = Math.max(0, state.fielded[u.side] - u.hp);
    if (!state.scenario.oldAway) state.away = { ...state.away, [u.side]: (state.away?.[u.side] ?? 0) + u.hp };
  }
  state.log.push(state.scenario.exit?.did ? `${u.name} ${state.scenario.exit.did}.` : `${u.name} got away.`);
  checkVictory(state);
}

/** How many of a side's civilians or wagons have been scattered or taken. */
export function scattered(state: GameState, side: Side): number {
  const sc = state.scenario;
  const all = [...sc.units, ...sc.reinforcements.filter((r) => dueTurn(state, r) <= state.turn).flatMap((r) => r.units)].filter((u) => u.side === side && inCare(u));
  return all.filter((u) => !state.units.some((v) => v.id === u.id) && !state.escaped.includes(u.id)).length;
}

/** Whether a boat is where these men need it, to cover their crossing. */
const ferryReady = (state: GameState, r: Reinforcement): boolean => {
  const [x0, y0, x1, y1] = r.ferry!.area;
  return state.units.some((u) => u.side === r.side && isBoat(u) && u.x >= x0 && u.x <= x1 && u.y >= y0 && u.y <= y1);
};

/** The turn reinforcements arrive on: never (Infinity), as things stand, for men still waiting for a boat. */
export const dueTurn = (state: GameState, r: Reinforcement): number =>
  !r.ferry ? r.turn : state.ferried === undefined ? Infinity : Math.max(r.turn, state.ferried + r.ferry.wait);

export function pendingReinforcements(state: GameState, side: Side): boolean {
  const sideStartedThisTurn = side === state.scenario.firstSide || state.active === side;
  return state.scenario.reinforcements.some(
    (r) => r.side === side && (dueTurn(state, r) > state.turn || (dueTurn(state, r) === state.turn && !sideStartedThisTurn)),
  );
}

/** The health of the units of a side that are still to come on a known turn, of those that count toward breaking. */
export function strengthToCome(state: GameState, side: Side): number {
  const sideStartedThisTurn = side === state.scenario.firstSide || state.active === side;
  let sum = 0;
  for (const r of state.scenario.reinforcements) {
    const due = dueTurn(state, r);
    if (r.side !== side || !Number.isFinite(due) || due < state.turn || (due === state.turn && sideStartedThisTurn)) continue;
    for (const spec of r.units) if (inLine(spec, state.scenario) && !getUnit(state, spec.id)) sum += spec.hp ?? 100;
  }
  return sum;
}

/**
 * Whether the greater part of a side's army has yet to reach the field: more health is still to come than has come so
 * far. Such an army is not wiped out when its first units are, as Lee's two divisions at Chancellorsville while
 * Jackson is still marching.
 */
export const mainBodyToCome = (state: GameState, side: Side): boolean =>
  !state.scenario.oldWipe && strengthToCome(state, side) > state.fielded[side];

/** Men on their way to a stretch of the map's edge. */
export interface Arrival {
  side: Side;
  edge: Edge;
  /** Middle of the stretch: a column for north and south, a row for east and west. */
  along: number;
  /** Turns until they arrive; 0 is later in this same turn. */
  turns: number;
  units: UnitSpec[];
}

/** How many turns ahead reinforcements are announced. */
const ARRIVAL_NOTICE = 5;

/** Which edge of the map a coming unit is nearest to, or the one its scenario says it comes from. */
export function reinforcementEdge(sc: Scenario, r: Reinforcement, u: UnitSpec): Edge {
  if (r.from) return r.from;
  const d: [Edge, number][] = [['west', u.x], ['east', sc.width - 1 - u.x], ['north', u.y], ['south', sc.height - 1 - u.y]];
  return d.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
}

/** Whether reinforcements that have not come yet are to be kept from the player who leads `from`. Null is somebody who may see everything. */
export const isSecret = (state: GameState, r: Reinforcement, from: Side | null): boolean =>
  !!r.secret && !!from && r.side !== from && !state.result && (dueTurn(state, r) > state.turn || (dueTurn(state, r) === state.turn && r.side !== state.scenario.firstSide && state.active !== r.side));

/** The next reinforcements at each place, soonest first, without those that the player who leads `from` is not to know of. Later ones near the same spot wait until those are in. */
export function comingArrivals(state: GameState, from: Side | null = null): Arrival[] {
  const sc = state.scenario;
  const out: Arrival[] = [];
  for (const r of [...sc.reinforcements].sort((a, b) => a.turn - b.turn || (a.ferry?.wait ?? 0) - (b.ferry?.wait ?? 0))) {
    const turns = dueTurn(state, r) - state.turn;
    const here = turns < 0 || (turns === 0 && (r.side === sc.firstSide || r.side === state.active));
    if (here || turns > ARRIVAL_NOTICE || isSecret(state, r, from)) continue;
    for (const edge of ['north', 'south', 'east', 'west'] as Edge[]) {
      const at = (u: UnitSpec) => (edge === 'north' || edge === 'south' ? u.x : u.y);
      const units = r.units.filter((u) => reinforcementEdge(sc, r, u) === edge).sort((a, b) => at(a) - at(b));
      const groups: UnitSpec[][] = [];
      for (const u of units) {
        const last = groups.at(-1);
        if (last && at(u) - at(last.at(-1)!) <= 3) last.push(u);
        else groups.push([u]);
      }
      for (const g of groups) {
        const along = Math.round(g.reduce((n, u) => n + at(u), 0) / g.length);
        const known = out.some((a) => a.side === r.side && a.edge === edge && a.turns < turns && Math.abs(a.along - along) <= 3);
        if (!known) out.push({ side: r.side, edge, along, turns, units: g });
      }
    }
  }
  return out;
}

/** Coming units on the tiles where they would appear if they arrived right now. */
export function previewArrival(state: GameState, specs: UnitSpec[]): Unit[] {
  const ghosts: Unit[] = [];
  for (const spec of specs) {
    const spot = freeTileNear({ ...state, units: [...state.units, ...ghosts] }, spec.x, spec.y, spec.type);
    if (spot) ghosts.push(makeUnit({ ...spec, ...spot }, state.scenario));
  }
  return ghosts;
}

/**
 * The objectives that keep an army from breaking, while every one of them is still its own at all of its capture
 * points: those of the side that wins when time runs out, which the other side wins by taking. Empty for the other
 * side, for a side with no such place, for one whose battle says it breaks anyway, and in a replay from before that rule.
 */
export function shielding(state: GameState, side: Side): Objective[] {
  return shieldedSide(state.scenario, side) ? state.objectives.filter((o) => o.capturedBy !== side) : [];
}

const shieldedSide = (sc: Scenario, side: Side): boolean =>
  !(sc.oldBreak || sc.tutorial || sc.annihilation || sc.draws || sc.contest || sc.turnLimitWinner !== side || sc.breaksAnyway?.includes(side));

/** Those objectives as a battle begins, from the scenario alone: for its orders. None for an army that cannot break at all. */
export const shieldingAtStart = (sc: Scenario, side: Side): Scenario['objectives'] =>
  shieldedSide(sc, side) && sc.routThreshold[side] ? sc.objectives.filter((o) => o.capturedBy !== side) : [];

/** Whether an army cannot break now, because the enemy has not begun to take any objective it has to keep. */
export function shielded(state: GameState, side: Side): boolean {
  const kept = shielding(state, side);
  return kept.length > 0 && kept.every((o) => o.owner === side && o.capturePoints >= wholeOf(o));
}

/** Whether an army holds all the places it needs, and the enemy has its one turn to win one back. It cannot break until that turn is over. */
export const winning = (state: GameState, side: Side): boolean => {
  const sc = state.scenario;
  return !sc.oldHeld && !sc.tutorial && !sc.annihilation && !state.result && holdsAll(state) === side;
};

/** Within how many turns a unit has to finish taking the last place its army needs, as things stand, for the army not to break. */
export const CLOSING = 2;
/**
 * The place that an army is about to win by: a unit of its own stands on it and has begun to take it, would be done within CLOSING turns,
 * and the army then has all it needs. It cannot break while that is so. A unit that is too weak for that, or has run, does not count.
 */
export function closing(state: GameState, side: Side): Objective | undefined {
  const sc = state.scenario;
  if (sc.oldClosing || sc.tutorial || sc.annihilation || state.result) return undefined;
  const wanted = state.objectives.filter((o) => o.capturedBy === side);
  return wanted.find((o) => {
    if (o.owner === side || o.capturePoints >= wholeOf(o)) return false;
    if (sc.needsAll?.includes(side) && wanted.some((q) => q !== o && !hasFallen(state, q))) return false;
    const u = unitAt(state, o.x, o.y);
    return !!u && u.side === side && takesPlaces(state, u.type) && !u.routed && captureRate(state, u) * CLOSING >= o.capturePoints;
  });
}
/** Whether an army is kept from breaking by what it has taken, or is about to. */
export const hasPrize = (state: GameState, side: Side): boolean => winning(state, side) || !!closing(state, side);

/** How far from the way off the map its zone reaches, in tiles: a march of men on foot. */
export const ZONE = 3;

/** Whether a tile is in the zone around the way off the map: no more than ZONE from it, or from the ferry where there is one. No tile is without a way off, or where the side that leaves cannot break at all. */
export function inExitZone(sc: Scenario, p: Point): boolean {
  const e = sc.exit;
  if (!e || sc.oldZone || sc.annihilation || sc.tutorial || !sc.routThreshold[e.side]) return false;
  const [from, to] = e.rows ?? [0, sc.height - 1];
  return manhattan(p, { x: e.x, y: Math.max(from, Math.min(to, p.y)) }) <= ZONE || (!!sc.raft && manhattan(p, sc.raft.at) <= ZONE);
}

/** Every tile of that zone. */
export const exitZone = (sc: Scenario): Point[] =>
  Array.from({ length: sc.width * sc.height }, (_, i) => ({ x: i % sc.width, y: Math.floor(i / sc.width) })).filter((p) => inExitZone(sc, p));

/** Whether enough of an army is away, or in the zone at the way off the map, for it to win. It cannot break then: whatever becomes of the others, these are getting out. */
export function nearlyAway(state: GameState, side: Side): boolean {
  const { exit: e, oldZone, annihilation } = state.scenario;
  if (!e || e.side !== side || oldZone || annihilation) return false;
  return awayCount(state) + state.units.filter((u) => !u.routed && mayLeave(state, u) && inExitZone(state.scenario, u)).length >= e.need;
}

/** The names of the places that it holds then, for the notes. */
export const prizes = (state: GameState, side: Side): string => namesOf(state.objectives.filter((o) => o.capturedBy === side && hasFallen(state, o)));

/** Whether an army cannot break in this battle at all, whatever it loses: Porter's corps at Gaines's Mill, Meade's army at Williamsport. */
export const neverBreaks = (state: GameState, side: Side): boolean => !state.scenario.annihilation && !state.scenario.tutorial && !state.scenario.routThreshold[side];

/**
 * Whether a side can be routed yet. Some armies cannot before all of their men are up, and the one that wins when
 * time runs out cannot while every objective it has to keep is at 200/200. Nor can one that has taken all it needs, before the enemy's turn to win it back is over, or is about to (`closing`), or one with enough units at the way off the map.
 */
export function canRout(state: GameState, side: Side): boolean {
  if (state.turn < (state.scenario.noRoutBefore?.[side] ?? 0)) return false;
  return !(state.scenario.noRoutWhileWaiting?.includes(side) && pendingReinforcements(state, side)) && !shielded(state, side) && !hasPrize(state, side) && !nearlyAway(state, side);
}

/** "Marye's Heights and Prospect Hill", as a sentence names the objectives that keep an army from breaking. */
export const namesOf = (places: readonly { name: string }[]): string => {
  const names = places.map((o) => inSentence(o.name));
  return names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join(' and ');
};

/** "the courthouse is at 200/200", "the hill and the mill are at 200/200", "the hill is at 200/200 and the depot at 300/300": the places that keep an army from breaking, untouched. */
export const untouched = (places: readonly { name: string; whole?: number; unit?: string }[], at = 'at'): string => {
  const full = (o: { whole?: number; unit?: string }) => `${wholeOf(o)}/${wholeOf(o)}${o.unit ? ' health' : ''}`;
  if (places.every((o) => wholeOf(o) === wholeOf(places[0]))) return `${namesOf(places)} ${places.length > 1 ? 'are' : 'is'} ${at} ${full(places[0])}`;
  const each = places.map((o, i) => `${inSentence(o.name)} ${i ? '' : 'is '}${at} ${full(o)}`);
  return `${each.slice(0, -1).join(', ')} and ${each[each.length - 1]}`;
};

/** For the log, when a change to `o` has changed whether its owner's army can break. */
const breakNews = (state: GameState, o: Objective, side: Side, before: boolean): void => {
  const now = shielded(state, side);
  if (now === before) return;
  const army = `The ${sideIn(state.scenario, side).name} army`;
  state.log.push(now ? `${army} cannot break: ${o.name} is back at ${wholeOf(o)}/${wholeOf(o)}.` : `${army} can break now: ${o.name} is below ${wholeOf(o)}/${wholeOf(o)}.`);
};

/** Whether this is the unit its army cannot fight on without (`heart` on a battle). Not in a fight to the last unit. */
export const isHeart = (state: GameState, u: Pick<Unit, 'id' | 'side'>): boolean => !state.scenario.annihilation && state.scenario.heart?.[u.side]?.unit === u.id;

export function checkVictory(state: GameState): void {
  if (state.result) return;
  followUnits(state);
  const sc = state.scenario;
  if (sc.tutorial) return; // the lesson ends when its last step is done
  if (crabAlive(state)) return; // the war waits while the giant crab lives
  if (sc.exit) {
    const { side, need } = sc.exit;
    if (awayCount(state) >= need) {
      state.result = { winner: side, reason: 'objective', detail: `${sc.exit.what} ${sc.exit.did ?? 'got away'}.` };
      return;
    }
    // civilians, or a few named units: lost once too few are left to make it
    if ((sc.exit.civilians || sc.exit.units) && awayCount(state) + state.units.filter((u) => mayLeave(state, u)).length < need && !pendingReinforcements(state, side)) {
      state.result = { winner: otherSide(side), reason: 'objective', detail: `Too many of ${sc.exit.what.replace(/^The /, 'the ')} were ${sc.exit.units ? 'lost' : 'scattered'}.` };
      return;
    }
  }
  if (sc.protect && scattered(state, sc.protect.side) >= sc.protect.lose) {
    state.result = { winner: otherSide(sc.protect.side), reason: 'objective', detail: sc.protect.wagons ? 'The wagons have been taken.' : 'The civilians have been scattered.' };
    return;
  }
  if (sc.flagship && !sc.annihilation && !getUnit(state, sc.flagship.unit)) {
    state.result = { winner: otherSide(sc.flagship.side), reason: 'objective', detail: sc.flagship.lost };
    return;
  }
  // the side whose turn it is not is looked at first: what the mover has just done to it decides before anything that befell the mover
  for (const side of [otherSide(state.active), state.active]) {
    const heart = sc.annihilation ? undefined : sc.heart?.[side];
    if (!heart) continue;
    const unit = getUnit(state, heart.unit);
    if (unit && !(heart.routs && unit.routed)) continue;
    state.result = { winner: otherSide(side), reason: 'objective', detail: heart.lost };
    return;
  }
  if (sc.barracks && !sc.annihilation && blazing(state).length >= sc.barracks.lose) {
    state.result = { winner: otherSide(sc.barracks.side), reason: 'objective', detail: sc.barracks.lost };
    return;
  }
  for (const side of SIDES) {
    const left = strength(state, side);
    // wiped out: that is the end, whoever was still on the way, but not for a side that has yet to come at all
    if (left <= 0 && mainBodyToCome(state, side)) {
      const name = sideIn(state.scenario, side).name;
      const line = `Every ${name} unit on the map is destroyed, but most of the ${name} army has yet to arrive. The battle goes on.`;
      if (!state.log.includes(line)) state.log.push(line);
      continue;
    }
    if (left <= 0 && (state.fielded[side] > 0 || !pendingReinforcements(state, side))) {
      state.result = {
        winner: otherSide(side),
        reason: 'annihilation',
        detail: `The ${sideIn(state.scenario, side).name} army has been destroyed.`,
      };
      return;
    }
    // a fight to the last unit: nobody is left who stands. One that runs could keep away from slower men for ever
    if (sc.annihilation && !sc.oldFall && !pendingReinforcements(state, side) && !state.units.some((u) => u.side === side && inLine(u, sc) && !u.routed)) {
      state.result = { winner: otherSide(side), reason: 'annihilation', detail: `The last of the ${sideIn(sc, side).name} army has run.` };
      return;
    }
    const army = armyLeft(state, side);
    if (canRout(state, side) && army.left < sc.routThreshold[side] * army.of) {
      state.result = {
        winner: otherSide(side),
        reason: 'rout',
        detail: sc.broken?.[side] ?? `The ${sideIn(state.scenario, side).name} army breaks and flees the field.`,
      };
      return;
    }
  }
}

/** What is said at the end of a battle that `winner` has won. */
export function endingOf(state: GameState, winner: Side): DialogLine[] {
  const words = state.scenario.outro[winner];
  return typeof words === 'function' ? words(state) : words;
}

/** Fire every not-yet-fired event for this trigger whose condition holds. */
export function fireEvents(state: GameState, trigger: GameEventTrigger, ctx?: ActionContext): ScenarioEvent[] {
  const fired: ScenarioEvent[] = [];
  for (const ev of state.scenario.events) {
    if (ev.trigger !== trigger || state.firedEvents.has(ev.id)) continue;
    let ok = false;
    try {
      ok = ev.when(state, ctx);
    } catch {
      ok = false;
    }
    if (ok) {
      state.firedEvents.add(ev.id);
      fired.push(ev);
    }
  }
  return fired;
}
