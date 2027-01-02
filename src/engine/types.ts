// Core types for the Uncivil rules engine.
// Nothing in src/engine depends on Phaser, so the rules can run headless
// (see scripts/simulate.ts) as well as in the browser.

import type { Crab } from './crab';
import type { MoraleOutcome } from './morale';
import type { Facing } from './facing';
import type { AdvancedRule } from './rules';
import type { WorkKind } from './works';

import { otherSide, type Side, type SideWords } from './sides';
import type { UnitType } from '@setting/units';
import type { Levels } from './manner';

// (the two sides are the war's own: sides.ts asks it)
export { otherSide };
export type { Side };

// (the kinds of unit are the war's own too)
export type { UnitType };

export type Terrain =
  | 'plain'
  | 'road'
  | 'woods'
  | 'hill'
  | 'river'
  | 'water' // wide water: a harbor or a big river
  | 'mines' // deep water sown with torpedoes, as mines were called
  | 'chain' // hulks chained together across a river to keep ships out
  | 'ford'
  | 'bridge'
  | 'house' // farm buildings: good cover
  | 'town'
  | 'rail'
  | 'lane' // a sunken road: a ready-made trench
  | 'fort'
  | 'works' // earthworks dug by engineers in the battle
  | 'crater' // what a mine leaves: a deep pit of loose clay
  | 'ditch' // a deep ditch in front of a fort: a trap for whoever is down in it
  | 'corn' // corn higher than a man: cover until somebody is hit in it (trample in rules.ts)
  | 'stubble' // what is left of it
  | 'burnt' // woods that have burnt down (engine/wildfire.ts)
  | 'ruins' // houses that have
  | 'spikes' // chevaux-de-frise: logs with sharpened stakes through them, set by engineers
  | 'wire' // telegraph wire strung between stumps, at the height of a knee
  | 'mud' // a plowed field after days of rain: slow going, and nowhere to hide
  | 'rock' // a cliff too steep to climb: nobody crosses it, and nobody stands on it, but those above and below can fire at each other
  | 'mountain' // nobody crosses it either, and no shot goes over it
  | 'boulders' // rocks as big as a house: men on foot climb in among them, and nobody else
  | 'ravine' // a deep gully: men on foot climb down into it and out again, and nobody else
  | 'swamp' // men on foot wade through it, up to the waist, and nobody else
  | 'wall' // a city's wall: only those who man it stand on it, and it stands until it is battered down (works.ts)
  | 'breach' // what is left of it then: a slope of rubble that anybody on foot can climb
  | 'objective';

export interface Point {
  x: number;
  y: number;
}

/** AI standing orders. Players ignore these; the computer uses them. */
export type AIOrder =
  | { kind: 'attack'; halt?: { from: number; until?: number }; press?: number } // push toward the side's goal, fight whatever is in the way; during `halt` (turns from..until-1, no until = for good) stop and hold where it stands
  | { kind: 'hold'; radius: number; untilTurn?: number; fixed?: boolean; untilGone?: string[]; reserveFor?: string; alarm?: number; hunt?: string[]; give?: number } // stay near home, strike anything that comes close
  | { kind: 'defend'; x: number; y: number; radius: number; untilTurn?: number; fixed?: boolean; untilGone?: string[]; reserveFor?: string; alarm?: number; hunt?: string[]; give?: number; then?: AIOrder } // march to a point, then hold it
  | { kind: 'exit' }; // make for the side's way off the map (Scenario.exit)
// `fixed`: the wait is history itself (mist, a march, a general who would not go), and no commander may cut it short (commander.ts, `mayCall`).
// After `untilTurn`, or once every unit named in `untilGone` is off the field, hold/defend units switch to attacking. With `then`, a defend order past its `untilTurn` becomes that order instead.
// `reserveFor` names one of the side's objectives: while an enemy stands on it (or within `alarm` tiles of it), the unit goes to defend it.
// `press` sends infantry on toward an objective it can take past fights it would otherwise stop for: how much each tile nearer is worth, where 1.5 is usual.
// `hunt` names enemy units: while any is on the field, the unit goes after the nearest of them instead of holding.
// `give`: through this turn, the unit gives ground (works.ts) when an enemy could come at it, instead of fighting.

export interface Unit {
  id: string;
  side: Side;
  type: UnitType;
  /** Display name, e.g. "1st Virginia Brigade". */
  name: string;
  /** The officer leading the unit, shown in the info panel. */
  leader: string;
  /** How good it is for its kind, from -3 to 3; nothing for a regular unit (veterans.ts). */
  quality?: number;
  x: number;
  y: number;
  /** Strength 0-100. Displayed as 1-10 like Advance Wars style games. */
  hp: number;
  /** For a ship: the kind of troops aboard (UnitSpec.carries). */
  carries?: UnitType;
  /** Whose soldiers it is drawn as, where they are not its side's own. Only for looks. */
  people?: string;
  /** The kind it is drawn as, where that is not its own: in the arena, to tell two armies with the same stats apart. Only for looks. */
  dress?: UnitType;
  moved: boolean;
  acted: boolean;
  order: AIOrder;
  /** Where the unit started or arrived; anchor for 'hold' orders. */
  home: Point;
  /** What it rode as before it got off its horses (works.ts), and is again when it mounts. */
  rode?: UnitType;
  /** Where an attacking unit stood when its order's halt began. */
  haltedAt?: Point;
  /** Which way its front is, with the Facing rule (facing.ts): up, right, down or left on the map. Ships and those who do not fight have none. */
  facing?: Facing;
  /** Where the battle has sent it, for this turn of its side: it takes no other orders, and marches there by itself when the turn ends (errand.ts). */
  errand?: Point;
  /** It stands and watches who is winning, takes no orders, and counts for neither army until it has made up its mind (wavering.ts). */
  waits?: true;
  /** A player's marching orders: where the unit marches on to by itself at the end of its side's turns (march.ts). */
  march?: Point;
  /** Places a marching unit goes by way of first, in order. It stops at one only to capture it. */
  via?: Point[];
  /** A player's order to engineers: a line to dig, to set logs along or to bridge by themselves, in the order it was drawn (line.ts). */
  line?: { kind: 'dig' | 'spike' | 'bridge'; tiles: Point[] };
  /** It gives ground to the next attacks on its front, until its side's next turn (givesTo in morale.ts). */
  yields?: boolean;
  /** On guard: it stays where it is, and is not among those still to act, until it is given another order. */
  guard?: boolean;
  /** It began to take the objective it stands on, and goes on with it each turn until it is given another order (keepsTaking in rules.ts). */
  taking?: boolean;
  /** Its strength when the battle began for it: an ambulance can bring it back to this, and no further. Missing in old saves. */
  start?: number;
  /** Why that was below full strength. */
  under?: string;
  /** It has attacked on this turn of its side's, so its wounded cannot be tended until the next. */
  fired?: boolean;
  /** Turns it has begun away from water, in a battle where its army has none (thirst.ts). Missing once it has drunk. */
  dry?: number;
  /** It fights in square: no side, no rear, and no charge goes home on it (squares.ts). */
  square?: true;
  /** An ambulance has tended it on this turn of its side's: a second one cannot. */
  nursed?: boolean;
  /** An ambulance: the strength (0-100 for a whole unit) it has brought back to the wounded so far. */
  tended?: number;
  /** Under the Ammunition rule: the attacks it can still make. Missing when it has all it can carry (ammo.ts). */
  volleys?: number;
  /** Under that rule: where it stood when its side's last turn began. */
  stood?: Point;
  /** It has fired back at an attacker during this turn. As the rule was before Nerve, it does not again until the next. */
  replied?: boolean;
  /** How many times it has fired back this turn: each one after the first takes a nerve check, harder each time (morale.ts). */
  replies?: number;
  /** How many of its throws it has used in this battle, for a kind that carries only so many (hits.ts). */
  thrown?: number;
  /** It failed that check: it does not fire back again this turn. */
  silent?: boolean;
  /** Dazed by a mine: it cannot fire back, nor do anything on its side's next turn. */
  stunned?: boolean;
  /** Stunned by artillery: it cannot fire back for the rest of this turn (`stunChance` in rules.ts). */
  shaken?: boolean;
  /** Its nerve failed under fire from a distance: it does not move on its side's next turn (morale.ts). */
  pinned?: boolean;
  /** It was pinned in its own side's turn, after it had moved: it stays pinned for the next one (fall.ts). */
  pinnedNext?: boolean;
  /** Its march is an attack move: it goes for any enemy near its way (attackMove.ts). Means nothing without `march`. */
  hunts?: true;
  /** It has broken and runs: it does nothing else until no enemy is near, and whoever attacks it destroys it (morale.ts). */
  routed?: boolean;
  /** It has been attacked in this turn, and turned to face that attack: it does not turn again before the turn ends (facing.ts). */
  faced?: boolean;
  /** Where it stood when this turn of its side's began: cavalry that has ridden far enough from there charges home (RIDE_RUN in rules.ts). */
  began?: Point;
  /** It has made its one charge (a kind that can `oneCharge`, kinds.ts): what it does from now on is a fraction of it. */
  charged?: boolean;
  /** It was routed in this turn, and has got away for now: only cavalry can attack it before the turn ends (morale.ts). */
  fled?: boolean;
  /** Ticks it has left on fire, from a crab's fire breath: one each time another unit moves or acts. */
  burning?: number;
}

export interface Objective {
  id: string;
  name: string;
  x: number;
  y: number;
  owner: Side;
  /** Side that wins the battle by capturing it. */
  capturedBy: Side;
  /**
   * It is no place but a unit of its owner's, by id: a king, say, whose loss ends the battle (`heart`). It is where that unit is, and its capture points
   * are that unit's health (`followUnits` in rules.ts). Nobody takes it by standing there: the unit has to be beaten.
   */
  unit?: string;
  /** How much more than the others the army that takes it wants it, in turns of marching: for the computer's commander, where history went for one and not for another (commander.ts). */
  worth?: number;
  /** How many capture points it has when nothing of it has been taken, where that is not the usual number (CAPTURE_POINTS): a place that takes longer to secure. */
  whole?: number;
  /** Capture points left (`wholeOf` at full); infantry reduce this by their displayed HP. */
  capturePoints: number;
  /** The unit that held it was driven off it this turn: nobody takes it before the turn ends (morale.ts). */
  driven?: boolean;
}

export type Edge = 'north' | 'south' | 'east' | 'west';

export interface Reinforcement {
  turn: number;
  side: Side;
  /** The other side does not know of them: whoever fights them alone against the computer is not told until they come (`isSecret` in rules.ts). */
  secret?: true;
  /** Which way they come from, for the arrow at the map's edge. By default, the edge nearest to each unit. */
  from?: Edge;
  /**
   * They are waiting to be ferried over the water: nobody comes until one of their side's boats is in `area` at the start
   * of its turn. Then they land `wait` turns later, but not before `turn`.
   */
  ferry?: { area: [x0: number, y0: number, x1: number, y1: number]; wait: number; /** what the place is called */ place: string };
  units: UnitSpec[];
  /** Optional dialog event id fired when they arrive. */
  eventId?: string;
}

/** A train on the battle's railroad, with reinforcements or for the wounded: only to look at (engine/trains.ts). */
export interface Train {
  side: Side;
  /** The row of the railroad. */
  y: number;
  /** It comes in from the right edge of the map and faces west, as the Union's picture does and the Confederates' does not. */
  west?: true;
  /** The column of the locomotive from the start of its side's turn `turn` on; null is off the map. Turn 0 is before the first. */
  stops: { turn: number; x: number | null }[];
}

/** A commander's standing in a campaign with generals' careers. */
export type Career = 'promoted' | 'relieved';

export interface UnitSpec {
  id: string;
  side: Side;
  type: UnitType;
  name: string;
  leader: string;
  x: number;
  y: number;
  hp?: number;
  /** Why it starts below full strength, for its card: "only half a brigade". Kinds that are small by nature have theirs in src/ui/unitRow.ts. */
  under?: string;
  order?: AIOrder;
  /** For a ship: the kind of troops aboard, which it can put ashore (works.ts). The unit is those troops from then on. */
  carries?: UnitType;
  /** Whose soldiers it is drawn as, where they are not its side's own: set for a whole battle by src/war/peoples.ts. */
  people?: string;
  /** The kind it is drawn as, where that is not its own. */
  dress?: UnitType;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  side: Side | 'neutral';
  /** The portrait to show, when it is not the one named by `id`: for made-up people. */
  face?: string;
  /** A battle bonus of their own, for made-up generals; real ones have theirs in engine/bonus.ts. */
  bonus?: { kind: 'march' | 'attack' | 'defend' | 'guns'; name: string };
  /** What they add to the Nerve of the units they lead while they are on the field, 0 to 3, when it is not what the rule gives (leadOfCharacter in engine/bonus.ts). */
  nerve?: number;
  /** Ids of the units this character leads, highlighted on the map while they speak. */
  units?: string[];
  /** Where they are while none of their units is on the map: a unit they are with, or a tile, shown at the edge on that side. */
  at?: Point | string;
  /** The army's commander, on the field in person with the first of `units`: a king with his guard. That unit's panel names him, under a crown (inPersonWith in engine/history.ts). */
  inPerson?: true;
  /** The whole army looks to them, whichever units they lead: if they fall, all of it makes a nerve check (engine/fall.ts). A hero needs no saying. */
  king?: true;
}

export interface MapLabel {
  text: string;
  x: number;
  y: number;
  /** Other names used in dialog. */
  aka?: string[];
  /** The ground itself, when it is not just the tile under the label: boxes of tiles from (x0, y0) to (x1, y1), or only those drawn with the map letters in `of`. */
  area?: [x0: number, y0: number, x1: number, y1: number, of?: string][];
}

export interface DialogLine {
  speaker: string; // Character id
  text: string;
  /** An explanation for the player, printed under the words but not spoken. */
  aside?: string;
  /** About the giant crab: said while crabs are up, when every other line waits. */
  crab?: boolean;
  /** Character id of who it is said to, or '' for nobody in particular. By default, the other side of the exchange. */
  to?: string;
  /** Places it is about, by map label or tile. Labels that the text names are found without this. */
  places?: (string | Point)[];
  /** Units it is about, by id: marked where they are at that moment. */
  units?: string[];
  /** Where the speaker is for this line, when that is not where their units are. Shown at the edge of the map on that side. */
  from?: Point;
  /** Professor Lowe's balloon hangs over the map for this line, with him in it doing this. It floats in for the first such line, and away after the last. */
  balloon?: 'telescope' | 'notebook' | 'pointing';
}

export type GameEventTrigger = 'start' | 'turnStart' | 'afterAction';

export interface ActionContext {
  kind: 'move' | 'attack' | 'capture' | 'wait' | 'mine';
  unit?: Unit;
  target?: Unit;
  attackResult?: AttackResult;
  /** A torpedo went off under the unit as it moved. */
  mine?: MineHit;
}

/** What a torpedo did to a ship. */
export interface MineHit {
  damage: number;
  sunk: boolean;
}

export interface ScenarioEvent {
  id: string;
  trigger: GameEventTrigger;
  /** Return true to fire. Each event fires at most once. */
  when: (state: GameState, ctx?: ActionContext) => boolean;
  lines: DialogLine[] | ((state: GameState) => DialogLine[]);
}

/** A unit's historical destination and what it was doing, from `turn` until its next step. */
export interface HistoricalStep {
  turn: number;
  x: number;
  y: number;
  note: string;
  /** It took the objective here. A replay does this at once, after the rest of the side has moved. */
  takes?: boolean;
  /** Unit id of a ship it sank, or of wagons it burned, here. A replay does this in one attack, as soon as she is in range. */
  sinks?: string;
  /** The engineers fire the mine (Scenario.mine) here. */
  blows?: boolean;
  /** The engineers burn the bridge beside them here, once nobody is on it. */
  burns?: boolean;
  /** The engineers lay a bridge on this tile beside them. */
  lays?: Point;
}

/** The kinds of weather (engine/weather.ts). A downpour is torrential rain. */
export type Weather = 'clear' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'downpour' | 'snow';

/** What a month is like somewhere. */
export interface Climate {
  city: string;
  /** 0-11 */
  month: number;
  /** The average high and low, in degrees Fahrenheit. */
  high: number;
  low: number;
  /** Days of the month with rain or snow, and with snow. */
  wetDays: number;
  snowDays: number;
  /** How much of the daylight the sun is out, 0-1. */
  sun: number;
}

export interface Sky {
  weather: Weather;
  /** How much warmer the day is than most in that month, in degrees Fahrenheit. */
  warmer: number;
  /** The temperature, where it was really taken. */
  temp?: number;
  /** Where the wind comes from, 0-7 clockwise from the north, and its speed in miles an hour. */
  wind: number;
  mph: number;
  /** In historical mode: nobody is sure that it was so. */
  guess?: boolean;
}

export interface ScenarioHistory {
  /** Clock time of each turn, starting with turn 1. */
  times: string[];
  /** By unit id. Steps are in turn order. `uncertain`: thinly documented, so partly guesswork. `lostOn`: the turn it was really wiped out. */
  units: Record<string, { track: HistoricalStep[]; uncertain?: boolean; lostOn?: number }>;
  /** What really burned, by the turn that it caught fire, for historical mode, where nothing else does. `guess`: that it burned is known, but not exactly where or when. */
  fires?: { turn: number; x: number; y: number; guess?: boolean }[];
  /** What the weather really was, by the turn that it began on, for historical mode (scenario/realWeather.ts). `guess`: nobody is sure. */
  weather?: { turn: number; weather: Weather; /** degrees Fahrenheit */ temp?: number; /** the wind, in miles an hour */ mph?: number; guess?: boolean }[];
  /** A surrender that ended the real battle: a replay ends so once both sides have moved on `turn`. */
  ending?: { turn: number; winner: Side; detail: string };
}

export interface Scenario {
  id: string;
  title: string;
  date: string;
  blurb: string;
  width: number;
  height: number;
  /** One string per row; see the legend in the scenario file. */
  map: string[];
  /** In a replay from before the map was changed: a name for the map as it was (replay.ts). */
  oldMap?: string;
  /** Who leads each army, by character id: when the computer moves it, it fights in their way (@setting/scenario/manners). */
  chief?: Partial<Record<Side, string>>;
  /** What those are like in this battle alone, in place of what the game has for them (the arena). */
  manners?: Partial<Record<Side, Levels>>;
  /** The strategy that a side's commander is told to begin with, whether he would pick it or not (the arena). Once its second part has begun he may go over to another. */
  opening?: Partial<Record<Side, string>>;
  /** Whose commander keeps to the strategy he begins with to the end: he begins it again when it has run its course, and while it cannot be done he fights by the simple rules, and tries again every turn (the arena). */
  oneStrategy?: Partial<Record<Side, boolean>>;
  /** The only side a player can lead: the other is the computer's, and two players cannot share the battle. */
  onlySide?: Side;
  /** The top left tile of Fort Sumter, which has a picture of its own, 5 by 4 tiles. */
  fortSumter?: Point;
  /** The wide water is the sea: sandy beaches and surf, wharves and trestles over the water, and brick forts. */
  coast?: boolean;
  /** The wall on its map (`fort`) is a ring of wagons, drawn from the war's own tiles. Only for looks. */
  wagonRing?: boolean;
  /** What is `wire` on its map is hedges of thorns, high enough to hide a man. Only for looks. */
  thornHedges?: boolean;
  /** What is `wire` on its map is a low wall of rough stones. Only for looks. */
  stoneWalls?: boolean;
  /** Siege works: its `fort` is a bank with a palisade and wooden towers, its `spikes` are pits with a stake in each, and its `ditch` has water in it within `wet` (x0, y0, x1, y1). Only for looks. */
  siegeWorks?: { wet?: [x0: number, y0: number, x1: number, y1: number] };
  /**
   * Units that throw fire, such as red-hot clay, and the chance (0-1) that a hit of theirs sets something alight: the target's own ground if it burns, or else
   * a tile beside it that does. `spread` is the chance that a fire goes on to the next tile in a round, where a strong wind makes it more than usual (wildfire.ts).
   */
  firebrands?: { units: Record<string, number>; spread: number };
  /** A sandbar: the ground is sand with a little grass on it, and what the legend calls a river is a wide salt marsh with reeds. */
  sandbar?: boolean;
  /** A battle in the desert: the ground is sand with a little grass on it, and the woods are palms. Only for looks. */
  sand?: boolean;
  /** Sides that have to hold all the places they can take at once. For the others any one of them is enough. */
  needsAll?: Side[];
  /** The woods are dry, and artillery can set them on fire. Buildings burn in every battle. */
  dryWoods?: boolean;
  /** For replays from before today's rules of fire. 0: nothing blocks a shot, and no guns stun or start fires. 1: only artillery starts fires, and they spread no faster in dry woods. 2: they burn in the rain too. 3: rain starts none, but puts none out. */
  fireRules?: 0 | 1 | 2 | 3;
  /** A replay from before ambulances had supplies by the size of their army (0.5.2): 1 health each time they tend. */
  oldAid?: boolean;
  /** A replay from before a unit could be tended by one ambulance a turn only (0.24.43). */
  oldTend?: boolean;
  /** For replays from when a unit that got away no longer counted toward its army. */
  oldAway?: boolean;
  /** A replay from before an army could not break with every objective it has to keep at 200/200 (0.18.0). */
  oldBreak?: boolean;
  /** A replay from before guns fired over earthworks, trenches and fort walls (0.24.23): there they stop every shot. */
  oldWalls?: boolean;
  /** A replay from before cavalry on horseback did twice the damage of others at a side and from behind (0.24.26). */
  oldRide?: boolean;
  /**
   * Sides that break at their mark although they win when time runs out and every objective they have to keep is at 200/200: an army
   * that spends the battle attacking, and can be wrecked far from the place it keeps. The Union at Second Bull Run.
   */
  breaksAnyway?: Side[];
  /** A replay from before return fire took nerve: a unit fires back once a turn, and behind works, on a ship or standing firm every time. */
  oldReply?: boolean;
  /** A replay from before cover that was dug or built counted for Nerve, a unit could fall back through a friend, and a place could not be taken in the turn its holder was driven off. */
  oldNerve?: boolean;
  /** A replay from before commanders counted for Nerve, and units that do not fight had one: standing firm is 2 more Nerve, as it was. */
  oldLead?: boolean;
  /** A replay from before a unit turned to face the first attack on it in a turn: it stands as it stood, as it was. */
  oldFront?: boolean;
  /**
   * A replay from before 1.0.1: a unit turns to face the first attack of a turn from any distance, and when it is pinned; nobody beside an
   * objective helps to take it; and cavalry gets nothing for a ride of 3 tiles.
   */
  oldPivot?: boolean;
  /** A replay from before 1.19.0, in a war whose kinds of unit had a table of damage in place of numbers of their own (hits.ts). */
  oldHits?: boolean;
  /** A replay from before 1.20.0, when no kind of unit had a charge of its own (Hit.charge). */
  oldCharge?: boolean;
  /** A replay from before 1.21.0, when nobody but a commander's own unit minded that they fell (fall.ts), and an army that only ran had not lost a fight to the last unit. */
  oldFall?: boolean;
  /** A replay from before the units of a commander who falls made a nerve check, which began at another time in each game (FALLS_SINCE in its units.ts). */
  noFalls?: boolean;
  /** A replay from before 1.28.0: men on foot and horses go as far as they did, and only guns stun. */
  oldPace?: boolean;
  /** A replay from before 1.23.0, when a star of cover did less for a unit the less health it had left. */
  oldCover?: boolean;
  /** A replay from before 1.24.0, when a unit lost a tenth of its attack power with each tenth of its health, and not a fifth with each fifth. */
  oldPower?: boolean;
  /** In a replay from before it mattered which way a unit that gives ground stood: the first attack on it in a turn was always on its front. */
  oldGive?: boolean;
  /** Fought before an attack from a hill did more damage to whoever stands lower beside it. */
  oldSlope?: boolean;
  /** A replay from before a galley could attack an enemy at the corner of its tile. */
  oldCorners?: boolean;
  /** A replay from before an army that had taken all it needed could not break while the enemy had its turn to win it back. */
  oldHeld?: boolean;
  /** A replay from before 2.97.1: when each side had taken all it needed, the first of the two sides won, whoever was there first. */
  oldTaken?: boolean;
  /** A replay from before an army that was about to take all it needed could not break. */
  oldClosing?: boolean;
  /** A replay from before a unit took its exact health off a place: rounded up to the next ten. */
  oldPoints?: boolean;
  /** Fought before five kinds of unit had another armor or toughness (`before` in hits.ts). */
  oldGrit?: boolean;
  /** A replay from before an army could not break with enough of its units at the way off the map (`nearlyAway` in rules.ts). */
  oldZone?: boolean;
  /** A replay from before green and veteran units: a unit's own Nerve and a campaign's stars counted apart, and a raw army hit as hard as any. */
  oldQuality?: boolean;
  /** A replay from before a unit that was hemmed in surrendered: it fought on, or stood where it was. */
  oldYield?: boolean;
  /** A replay from before a routed unit ran half as far as it can march: it ran as far as it could. */
  oldRun?: boolean;
  /** A replay from before a unit stopped firing back at an enemy at its side toward whom it could not turn: only an attack from behind went unanswered. */
  oldSide?: boolean;
  /** In a replay from before everybody on foot could take an objective. */
  oldTakers?: boolean;
  /** In a replay from before javelineers and horse archers reached 3 tiles. */
  oldReach?: boolean;
  /** A replay from before routed troops ran toward their own side's edge of the map: they ran as far from the enemy as they could, whichever way that was. */
  oldFlight?: boolean;
  /** A replay from before a unit got away in the turn it was routed: anyone can attack it at once, as it was. */
  oldRout?: boolean;
  /** A replay from before the ground was the same in every war (2.96.0). */
  oldGround?: boolean;
  /** A replay from before stumps and wire made men easier to hit (0.5.6). */
  oldWire?: boolean;
  /** A battle recorded before an army with most of its men still to come could not be wiped out. */
  oldWipe?: boolean;
  /** What the weather is on some turns whatever the dice say, because the battle's story tells of it. The dice go on from the last. */
  skies?: Record<number, Weather>;
  /** The wind of that day, from and to so many miles an hour, when it is part of the story. Without it the wind goes by the weather. */
  wind?: [low: number, high: number];
  /** A replay from before there were `skies`. */
  oldShower?: boolean;
  /** A replay from when a fire in the barracks spread at the start of the fort's turn, in the rain too, and rain did not stop hot shot (before 0.6.22). */
  oldBlaze?: boolean;
  /** The sides whose infantry fights in squares all battle long (squares.ts). */
  squares?: Side[];
  /** What a side's units of a kind are called in this battle, where its own name does not fit. */
  kindNames?: Partial<Record<Side, Partial<Record<UnitType, string>>>>;
  /** An army without water: `side`, the turns without that it has behind it when it comes onto the field, and wells to drink at besides the rivers and lakes (thirst.ts). */
  thirst?: { side: Side; dry: number; wells?: Point[] };
  /** Tiles that are on fire when the battle starts. */
  startFires?: Point[];
  /**
   * A city's walls: the strength of each tile of wall, and the stretches that are weaker or stronger than the rest.
   * A tile falls to 0 under battering (works.ts) and is a breach from then on. `side` is whose wall it is: its bars are in that side's color.
   */
  walls?: { side?: Side; strength: number; parts?: { name?: string; area: [x0: number, y0: number, x1: number, y1: number]; strength: number }[] };
  /** Banks of the wide water that are cliffs and not beaches: the land tiles from (x0, y0) to (x1, y1). Only for looks. */
  cliffs?: { kind: 'rock' | 'clay' | 'boulders' | 'snow'; area: [x0: number, y0: number, x1: number, y1: number] }[];
  /** Things to look at that change nothing in the battle. */
  scenery?: { kind: 'lighthouse' | 'cotton' | 'tents'; x: number; y: number }[];
  /** Named places drawn as labels on the map, at (x, y). */
  labels: MapLabel[];
  /** Why a whole army starts below full strength, for the cards of units with no reason of their own. */
  under?: Partial<Record<Side, string>>;
  units: UnitSpec[];
  reinforcements: Reinforcement[];
  /** Trains that some of them come on. */
  trains?: Train[];
  objectives: Omit<Objective, 'capturePoints'>[];
  /** Side that moves first each turn. */
  firstSide: Side;
  /** The side named here wins when this many full turns have passed without a decision. */
  turnLimit: number;
  turnLimitWinner: Side;
  /** Nobody wins when time runs out (the arena): `turnLimitWinner` is then only who is named in the result. */
  draws?: true;
  /** What this battle calls its sides, where they are not the war's own two: `sideIn` in sides.ts. */
  sides?: Partial<Record<Side, Partial<SideWords>>>;
  /** Sides that cannot be routed while they still have reinforcements on the way. */
  noRoutWhileWaiting?: Side[];
  /** The turn before which a side cannot be routed, whatever it has lost: so that an attack the battle is known for is made. */
  noRoutBefore?: Partial<Record<Side, number>>;
  /** A side routs (loses) when its remaining strength falls below this fraction of what it has fielded. */
  routThreshold: Record<Side, number>;
  /** Set when the only way to win is to destroy every enemy unit. After turn `ordersEnd`, computer units stop guarding places and all attack. */
  annihilation?: { ordersEnd: number };
  /** Units that nobody on foot can reach, over the water, and where they start when every last one must be destroyed. */
  cutOff?: Record<string, Point>;
  /** The advanced rules in use (ADVANCED_RULES in rules.ts). Never in the tutorial. */
  advanced?: AdvancedRule[];
  /** In a campaign with veteran brigades: the stars each brigade has earned, by lineage (veterans.ts). */
  veterans?: Record<string, number>;
  /** In a campaign with generals' careers: commanders promoted or relieved, by character id. */
  careers?: Record<string, Career>;
  /** What the water is called here, e.g. { river: 'Owl Creek' }. */
  terrainNames?: Partial<Record<Terrain, string>>;
  /** Snow on the ground. */
  snow?: boolean;
  characters: Character[];
  events: ScenarioEvent[];
  briefing: Record<Side, string[]>;
  /** By the side that won. A function where the words depend on how it was won. */
  outro: Record<Side, DialogLine[] | ((state: GameState) => DialogLine[])>;
  /** This battle is watched in historical mode: fires go by `history.fires`, and hurt and stop nobody. */
  asItWas?: boolean;
  /** What really happened, for historical mode. */
  history?: ScenarioHistory;
  /** An extra unit for a side that won the previous battle of a campaign. */
  edge?: Record<Side, { text: string; unit: UnitSpec }>;
  /** A guided lesson: the player does each step in turn and the enemy follows a script. */
  tutorial?: Tutorial;
  /**
   * Civilians to protect: `side` wins by keeping them safe until the turn limit, and loses once `lose` of its
   * civilian units have been scattered.
   */
  protect?: { side: Side; lose: number; /** supply wagons rather than families */ wagons?: boolean };
  /** What the result says when night falls with the objectives still held, if not the usual words. */
  nightfall?: string;
  /**
   * A way off the map: `side` wins once `need` of its units have left by column `x`. With `civilians`, only
   * civilians and wagons count, and they lose once too few are left to make it.
   */
  exit?: { side: Side; x: number; /** the only rows it covers, first and last, if not the whole edge */ rows?: [from: number, to: number]; /** what the way is called */ by?: string; need: number; civilians?: boolean; /** the only units that count; the others can leave too, for nothing */ units?: string[]; what: string; /** what to call it, if not that they "got away" */ did?: string };
  /** Water where a bridge is meant to be built: outlined on the map until it is. Engineers may build elsewhere too. */
  bridgeSite?: Point[];
  /** A ferry for the side that has to leave (`exit`): up to `carries` units a trip that end their move at `at` go over in one turn, and the ferry is back `every` turns later. Engineers stay behind to work it. */
  raft?: { at: Point; /** the water to be bridged to get to it, from the bank out */ landing: Point[]; carries: number; every: number };
  /** The river falls: at the start of turn `turn` these tiles of water become `to`, unless they were bridged before. The log says `text`. */
  falls?: { turn: number; tiles: Point[]; to: Terrain; text: string };
  /** The way the wide water comes from. Each step a ship takes toward it costs one move more. */
  upstream?: 'west' | 'east';
  /** The battle starts before dawn (or at dusk): through turn `until`, fire from more than one tile away does `cut` (0-1) less damage. */
  dark?: { until: number; cut: number; /** it is evening, and gets darker instead of lighter */ dusk?: boolean; /** it is fog, over the map in gray */ fog?: boolean };
  /** The other turns, by number, that are fought at night, by the clock and the sunset of that day: like `dark`, with NIGHT_CUT. */
  nights?: number[];
  /** Bayonet charges: on their own turns `from` to `until` these units go 1 tile farther, and whoever they attack from the next tile takes `more` (0-1) more damage and cannot fire back (bonus.ts). */
  charges?: { from: number; until: number; units: string[]; more: number }[];
  /** Nobody is in command on turns `from` to `until`: units of `side` go 1 tile less, though always 1, and these `people` (ids of characters) give no bonus (bonus.ts). */
  leaderless?: { side: Side; people: string[]; from: number; until: number };
  /** From this turn on the infantry of both sides can dig itself in where it stands, as engineers do (works.ts). */
  allDig?: number;
  /** Guns that are hitched up and on the road on turns `from` to `until`, and cannot fire (rules.ts). */
  hitched?: { units: string[]; from: number; until: number };
  /** Tiles where rifle pits were dug before the battle begins, [x, y] each: a star of cover more for whoever stands there (pitAt in rules.ts). */
  pits?: [number, number][];
  /** Units that are not ready for an attack: they sit out their own turns up to `from`, and on the enemy's turns `from` to `until` they do not fire back (rules.ts). `why` opens the note on their card. */
  unready?: { units: string[]; from: number; until: number; why: string };
  /**
   * An order from above that nobody can countermand, the player no more than the computer: on its side's turns `from` to `until`, each of these
   * units that is on the field takes no other orders, and when the turn ends it marches by itself toward its place, as far as it can go. One that
   * has arrived is free again. `why` opens the note on their cards, and says where they go. Not in historical mode (errand.ts).
   * With `after: 'mine'` the order waits for the side's mine: it goes out the moment the mine goes off, and `from` and `until` are
   * counted from that turn, which is 0. `goes` is what the log says of a unit that went, in place of "marches off, as ordered".
   */
  errand?: { side: Side; units: Record<string, Point>; from: number; until: number; why: string; after?: 'mine'; goes?: string };
  /**
   * Contingents that stand and watch who is winning (wavering.ts). They take no orders and count for neither army. At the start of turn `decides`, or as soon as one of them has been attacked,
   * they look which army has more of its strength left. If it is their own, or both have as much, they join in. If not they go over to the other side (`behind: 'over'`), or go on watching
   * and look again every turn ('watch'), unless they were attacked. `name` begins what the log says, which goes on with `joins` or `goes`; `why` opens the note on their cards; `people` is
   * whose soldiers they are drawn as once they have gone over.
   */
  wavering?: { name: string; units: string[]; decides: number; behind: 'over' | 'watch'; joins: string; goes: string; why: string; people?: string }[];
  /** A great cannonade: on its own turns `from` to `until` the field and horse artillery of `side` shoots 1 tile farther, and always stuns whoever it hits (rules.ts). */
  cannonade?: { side: Side; from: number; until: number };
  /** These units have shot away their last cartridge, and throw rocks on the turns `from` to `until`, whatever the Ammunition rule says: they fight only what is beside them, at half strength (ammo.ts). */
  rocks?: { from: number; until: number; units: string[] };
  /** The hour (0-24) that a battle without a real clock starts at, and how many hours each turn takes. Without it, it goes from eight in the morning to sunset. */
  clock?: { from: number; each: number };
  /**
   * A cloudburst from turn `from` on. The powder is wet: fire from more than one tile away, and all fire back at an
   * attacker, does `cut` (0-1) less damage. Whoever goes in with the bayonet has the best of it.
   */
  storm?: { from: number; cut: number };
  /** The usual weather of the place and the month, which the dice go by (engine/weather.ts). Without it the weather never changes. */
  climate?: Climate;
  /** The weather that the battle starts with, if that is settled before. */
  startWeather?: Weather;
  /** A battle of ships: boats count toward an army's strength, and so toward whether it breaks. */
  naval?: boolean;
  /**
   * The unit an army cannot fight on without, by side: its king, its commander in person. The side loses once that unit is
   * destroyed, and with `routs` once it is routed too: he is seen to run, and the army goes with him.
   */
  heart?: Partial<Record<Side, { unit: string; /** what the result says */ lost: string; routs?: boolean }>>;
  /** A ship whose loss ends the battle: `side` loses once `unit` is gone. */
  flagship?: { side: Side; unit: string; name: string; /** what the result says */ lost: string; /** how much less every hit on her does, 0-1 */ armor?: number };
  /** How much less every hit does to a ship with extra armor, 0-1, by unit id. A flagship can have its own above. */
  armor?: Record<string, number>;
  /** Ships built to ram: an attack on a ship right beside them does more damage (RAM_BONUS). */
  rams?: string[];
  /** Ships without guns, which can only attack what is right beside them. */
  unarmed?: string[];
  /** Units with spare rifles, all loaded: they fire back at full strength, whatever the attack did to them. */
  rifles?: string[];
  /** How good units are for their kind, by id, from -3 for the greenest to 3 for the best there were (veterans.ts). By what history says of them, never to balance a battle. */
  quality?: Record<string, number>;
  /** Both armies are raw: every unit that has no quality of its own is this far below a regular one (veterans.ts). */
  raw?: number;
  /** Boats with a heavy mortar, which throws shells far (MORTAR_RANGE), but only at the land. Give them in `aground` too. */
  mortars?: string[];
  /**
   * Guns that also fire over a hill at what they cannot see, out to `range` tiles. Beyond their usual range a hit does `cut`
   * (0-1) less damage, and they don't fire back.
   */
  blindFire?: { units: string[]; range: number; cut: number };
  /** Ships that are aground or at anchor: they can fire, but not move. */
  aground?: string[];
  /** Who laid the torpedoes (the 'mines' tiles). Their own ships know the way through. */
  torpedoes?: Side;
  /**
   * A tunnel full of powder under the enemy's line: engineers of `side` standing at `from`, its mouth, can fire it
   * once, and it turns the `crater` tiles into a pit (engine/works.ts).
   */
  mine?: { side: Side; from: Point; crater: Point[] };
  /**
   * Wooden buildings inside a fort. A hit on anyone in or right beside them by a battery in `hotShot` may set one on
   * fire (its chance at full strength, 0-1), and men on foot can put it out (engine/blaze.ts). `side`, whose fort it is,
   * loses once `lose` tiles burn at the same time. The furnaces
   * are hot by turn `heat`, and the chance grows evenly until then. From `spreads` tiles on, the fire grows by itself. Rain on turn `rain`.
   */
  barracks?: { side: Side; tiles: Point[]; hotShot: Record<string, number>; heat: number; spreads: number; lose: number; lost: string; rain?: number };
  /** The shots that a side's guns on land have powder for, between them. */
  powder?: { side: Side; shots: number };
  /** Nobody was hit in the real battle: strength stands for walls and guns, and no casualties are counted. */
  bloodless?: boolean;
  /** What the result says when a side breaks, if not the usual words. */
  broken?: Partial<Record<Side, string>>;
  /** What to call the protection of units in `armor` that are not ships. */
  armorName?: string;
  /** A place both sides want: at nightfall it goes to whoever holds it, and so does the battle. */
  contest?: { x: number; y: number; name: string };
}

export interface TutorialStep {
  /** A few words for the list of lessons in the side panel, about 32 letters at most. */
  title: string;
  /** Units that lose their nerve and run as the step begins, before anybody speaks: those of them that are left. */
  routs?: string[];
  /** Spoken before the step. */
  lines: DialogLine[];
  /** What to do, shown until it is done. */
  hint: string;
  /**
   * End the turn; click the enemy unit `look` to see how far it can go; or have `unit` go to `to` and then attack
   * `target`, capture, or wait. With `march`, the player clicks that far tile instead and gives marching orders.
   * With `work`, an engineer or an ambulance does that work on the tile `at`.
   */
  task: { endTurn: true } | { look: string } | { unit: string; to: Point; target?: string; capture?: boolean; march?: Point; work?: WorkKind; at?: Point };
}

export interface Tutorial {
  steps: TutorialStep[];
  /** The enemy's actions on each turn. Any that are no longer possible are skipped. */
  enemy: Record<number, { unitId: string; to: Point; targetId?: string }[]>;
}

/** A tile on fire: the rounds it has left, counted at the start of the turn of the side that lit it. */
export interface AblazeTile extends Point {
  turns: number;
  side: Side;
}

export interface AttackResult {
  /** The tile that the shot set on fire. */
  lit?: Point;
  attackerId: string;
  defenderId: string;
  damage: number; // hp removed from defender (0-100 scale)
  counter: number; // hp removed from attacker
  defenderDestroyed: boolean;
  attackerDestroyed: boolean;
  /** Standing corn that the bullets have cut down. */
  cut?: Point[];
  /** The guns stunned the defender. */
  stunned?: boolean;
  /** It was a cavalry charge that went home (ridesHome in rules.ts). */
  charge?: boolean;
  /** The defender turned to face this attack: its one turn toward an attacker this turn (facing.ts). */
  turned?: boolean;
  /** The defender could have fired back, and its nerve failed it: it does not again this turn. */
  quiet?: boolean;
  /** The defender gave ground: where it stood, where it went, and whether the attacker followed onto the tile it left. */
  gave?: { from: Point; to: Point; followed: boolean };
  /** The defender tested its nerve, and this came of it (morale.ts). */
  morale?: MoraleOutcome;
  /** The attacker shot and went back (ridesBack in rules.ts): from where to where. */
  rode?: { from: Point; to: Point };
}

/** What a unit of the computer's means to do on its next turn (Scouts' report, engine/plans.ts). */
export interface UnitPlan {
  unitId: string;
  kind: 'attack' | 'capture' | 'move';
  to: Point;
  targetId?: string;
  /** The other side's scouts have seen it, so the unit keeps to it. */
  seen?: boolean;
}

export type WinReason = 'objective' | 'turnLimit' | 'rout' | 'annihilation' | 'lesson';

export interface GameResult {
  winner: Side;
  reason: WinReason;
  detail: string;
}

export interface GameState {
  scenario: Scenario;
  terrain: Terrain[][]; // [y][x]
  units: Unit[];
  objectives: Objective[];
  turn: number;
  active: Side;
  /** Strength each side has put on the field so far (for rout checks). */
  fielded: Record<Side, number>;
  firedEvents: Set<string>;
  /** In historical mode the computer's units keep to the orders that the battle gives them, whatever strategy their commander picks. */
  asOrdered?: boolean;
  result: GameResult | null;
  /** The weather now (engine/weather.ts). None in a lesson, and in replays from before it changed. */
  sky?: Sky;
  rngState: number;
  nextUnitSerial: number;
  /** What each side has lost so far (see engine/casualties). */
  losses: Record<Side, { hp: number; men: number; units: number; taken?: number }>;
  /**
   * Strength (0-100) each unit has taken off the enemy, by its own attacks and its return fire, by unit id. Kept
   * here and not on the unit, so that what a unit did still counts once it is destroyed or has left the map.
   */
  dealt: Record<string, number>;
  /** The turn on which a boat opened the way for men waiting to be ferried (Reinforcement.ferry). */
  ferried?: number;
  /** The ferry's last trip (Scenario.raft): its turn, and how many units it took. */
  raftTrip?: { turn: number; took: number };
  /** Ids of units that have left the map by its way off (Scenario.exit). */
  escaped: string[];
  /** The strength that got away with them, for each side: safe, so it counts as still in the army (shareLeft in rules.ts). */
  away?: Partial<Record<Side, number>>;
  /** The side the computer plays against a human, for the difficulty setting; unset when there is no such side. */
  computer?: Side;
  /** Only being played on to see how it may end (lookahead.ts): the computer thinks faster and less. */
  quick?: boolean;
  /** The difficulty a replay was played at, in place of the one set now (replay.ts). */
  difficulty?: 'easy' | 'normal' | 'hard';
  /** Under Scouts' report: what `side` settled on, during the other side's turn, for its own next one. */
  plans?: { turn: number; side: Side; list: UnitPlan[] };
  /** What the commander of a side that the computer moves means to do (commander.ts). */
  designs?: Partial<Record<Side, Design>>;
  /** What the army of a side that no computer leads looks like it is doing, for the players to read (hunch.ts). Nothing in the battle goes by it. */
  looks?: Partial<Record<Side, Hunch>>;
  log: string[];
  /** The giant crabs on the field ("Get crabby", engine/crab.ts). */
  crabs?: Crab[];
  /** The last crab's id. */
  crabSerial?: number;
  /** Whether a crab has come up in this battle. */
  crabbed?: boolean;
  /** Turns the crab has held up the battle, added to the turn limit. */
  crabTurns?: number;
  /** Tiles a crab's breath set on fire, with the ticks each has left to burn: one each time a unit moves or acts. */
  fires?: { x: number; y: number; turns: number }[];
  /** Barracks tiles on fire (engine/blaze.ts). */
  blaze?: Point[];
  /** Woods, houses and logs on fire (engine/wildfire.ts). */
  ablaze?: AblazeTile[];
  /** Shots fired from the fort's supply of powder (Scenario.powder). */
  shotsFired?: number;
  /** Ground changed in the battle by engineers' work (engine/works.ts), in the order it was done. */
  works?: Work[];
}

/**
 * A unit's part in the commander's design: to take a place, to keep one, or to wait behind those who take it; to leave a post that
 * nobody threatens and help where somebody does, or strike an enemy who stands alone; to go for the nearest enemy with the others; or to ride
 * off and draw a part of his line after them. The last three are for whoever has no part of its own, so that every unit has its orders from
 * him: to go along with the main attack, to keep to what the battle has written for it, or to make for the way out.
 */
export interface Task {
  /** The id of an objective, or of the unit it is to help or to strike, or a spot on the map ("4,7") for `back` and for a `bait` that only shows itself. Nothing for `fight`. */
  place: string;
  as: 'take' | 'keep' | 'reserve' | 'help' | 'strike' | 'fight' | 'flank' | 'bait' | 'back' | 'support' | 'post' | 'leave';
}

/** What a side's commander means to do this turn (commander.ts). */
/** What a commander thinks the other side is up to (engine/hunch.ts). */
export interface Hunch {
  /** What he thinks, if anything, the sign he has it from, and how sure he is, 0 to 1. */
  id?: string;
  sign?: string;
  sure: number;
  /** The objective of his that they are after, by id, where that is what he sees. */
  at?: string;
  /** What the signs tell him meanwhile: what he acts on, and thinks again once they are gone from there. */
  was?: Pick<Hunch, 'id' | 'sign' | 'sure'>;
  /** When he last saw each sign, and where the enemies stood this turn, by unit id: only what is new tells him something else. */
  seen: Record<string, number>;
  stood: Record<string, [number, number]>;
  /** Which of his objectives each enemy unit has been making for, by unit id. */
  heads?: Record<string, string>;
}

export interface Design {
  turn: number;
  /** What the army is about: taking a place, keeping what it has, meeting the enemy where there is no place to take, breaking into a city, or getting away. */
  plan: 'take' | 'keep' | 'fight' | 'siege' | 'leave';
  /** The objective that most of them go for. */
  main: string | null;
  /** Whether they go in. If not, they gather out of the enemy's reach. */
  go: boolean;
  /** The strategy he has picked for this ground and these armies (engine/strategies.ts), whether its second part has begun, since which turn he waits for that, who is put aside for it, and the end of the enemy's line that his riders do not go around, as two corners: from its middle to the side of the map, and back to the edge behind it, or the crossing it is about. Unset with none. */
  strategy?: { id: string; go: boolean; since: number; who?: string[]; shut?: [Point, Point]; at?: Point; tasks?: Record<string, Task>; idle?: true };
  /** The attack whose second part ran last turn, and how often one has ended without its place, by strategy and place: twice is enough (strategies.ts). */
  ran?: { id: string; place: string };
  /** The first strategy he had, for a commander who may have no other (Scenario, oneStrategy). */
  first?: string;
  failed?: Record<string, number>;
  /** Those of his who are surrounded and break out, and the enemy they all go for (breakOut.ts). By unit id. */
  breaks?: { at: string; who: string[] };
  /** Enemies whom his scouts have been close to: he is no longer deceived about them (belief.ts). By unit id. */
  known?: string[];
  hunch?: Hunch;
  /** How far the enemy's line is from the places he keeps, on average, to tell next turn whether it has come on. */
  away?: number;
  /** The turn from which they have waited, and whether the first of them are up. */
  since: number;
  near?: boolean;
  /** Those who have left a post, or a wait, for the attack: they stay in it, whatever comes of the strategy that called them. By unit id. */
  joined?: string[];
  /** The strength that went in. */
  sent: number;
  /** How strong his whole line and the enemy's were when the attack began. */
  began?: [ours: number, theirs: number];
  /** He has called it off, and until this turn nobody goes in. */
  off?: number;
  /** By unit id. */
  tasks: Record<string, Task>;
  /** Whom each unit goes for, or went for, this turn, by unit id. */
  targets?: Record<string, string>;
}

/** A tile changed by engineers: a bridge laid or burned, or earthworks dug. */
export interface Work {
  x: number;
  y: number;
  terrain: Terrain;
  /** What it was before. */
  was: Terrain;
  /** The turn a mine made it. */
  turn?: number;
  /** Units caught when a mine went up, with what each lost. */
  blast?: { id: string; x: number; y: number; damage: number; destroyed: boolean }[];
  /** Strength an ambulance brought back to the unit here. The ground itself is not changed. */
  healed?: number;
  /** A laid bridge that runs east to west, as the engineers who laid it faced. */
  eastWest?: boolean;
  /** Rifle pits dug here by infantry: a star of cover more. The ground itself is not changed. */
  pit?: boolean;
  /** A city wall that has been battered and still stands: the strength it has left. The ground itself is not changed. */
  wall?: number;
}
