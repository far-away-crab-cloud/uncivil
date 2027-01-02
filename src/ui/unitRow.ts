// What a unit can do, as the row of the table in the side panel. Words only; src/ui/unitTable.ts draws it.

import type { GameState, Unit, UnitType } from '../engine/types';
import { UNIT_STATS } from '../engine/data';
import { hitIn, hitOf, powerOf, throwsLeft } from '../engine/hits';
import { CHARGE_RUN, keepsTaking, attackRange, fights as canFight, hasRule, isAground, isBoat, neighbors, spent, takesNoOrders, unitAt } from '../engine/rules';
import { isOut, throwsRocks, VOLLEYS, volleysLeft } from '../engine/ammo';
import { powderLeft, usesPowder } from '../engine/blaze';
import { aidLeft, aidTotal } from '../engine/works';
import { inSquare, SQUARE_GUNS, SQUARE_HORSE } from '../engine/squares';
import { drinksAt, THIRST_CUT, THIRST_NERVE, thirstOf } from '../engine/thirst';
import { qualityGives, qualityName, qualityOf } from '../engine/veterans';
import { leadOf, moveOf, standsFirm } from '../engine/bonus';
import { angleOf, FACING_WORD, hasFacing, REAR_NERVE, SIDE_NERVE, toward, turnsToFace } from '../engine/facing';
import { shakenBy } from '../engine/fall';
import { FIRM, GIVE_CUT, hasMorale, keeps, nerveOf, nerveReplies, replyNerve, MORALE_LEAST, moraleMods, moraleNeeds } from '../engine/morale';
import { can } from '../engine/kinds';
import { UNIT_NOTES } from '@setting/ui/unitNotes';

export interface UnitRow {
  /** What its kind does and withstands, where the war has such numbers (engine/hits.ts). */
  hit?: { melee: string; /** With how many tiles away in brackets. */ ranged: string; armor: number; toughness: number };
  /** For a unit that has lost some of its attack power: how much is left of which number, said when its damage is pointed at. */
  powerNow?: { melee?: string; ranged?: string };
  health: string;
  move: string;
  range: string;
  /** Moves and attacks in one turn: Y, N, or – for a unit that cannot attack, or cannot move. */
  both: string;
  /** Nerve as it stands now, with what counts for and against it; – for a unit that makes no nerve checks, or where there is no morale. */
  nerve: string;
  /** What that comes to where it stands, and why it is more or less: said when Nerve is pointed at. */
  nerveNow?: string;
  /** How good it is for its kind: "+2" for a veteran, "−1" for a green unit, – for a regular one. */
  veteran: string;
  /** What that does, said when it is pointed at. */
  veteranNow?: string;
  /** Volleys, shots or medical supplies left; ∞ where nothing is counted, – for a unit that has none to use. */
  supply: string;
  /** Whether those are medical supplies. */
  medical: boolean;
  notes: string[];
  /** Those of the notes that are true of the unit all battle long, and not news of this turn: the first to go where there is no room. */
  standing: string[];
}

/**
 * The notes there is room for, in their order: `fits` says whether a list of them does. What goes first is what is always
 * true of the unit, from the last of it, and then the news of this turn from its end. One note always stays.
 */
export function notesThatFit(row: Pick<UnitRow, 'notes' | 'standing'>, fits: (notes: string[]) => boolean): string[] {
  const shown = [...row.notes];
  while (shown.length > 1 && !fits(shown)) {
    let drop = shown.length - 1;
    for (let i = drop; i >= 0; i--) {
      if (!row.standing.includes(shown[i])) continue;
      drop = i;
      break;
    }
    shown.splice(drop, 1);
  }
  return shown;
}

/** Why it did not start at full strength, or null if it did. */
export function whyUnder(state: GameState, unit: Pick<Unit, 'start' | 'under' | 'type' | 'side'>): string | null {
  const start = unit.start ?? 100;
  if (start >= 100) return null;
  return `${state.turn > 1 ? 'Started' : 'Starts'} at ${start} health: ${unit.under ?? UNIT_NOTES[unit.type].small ?? state.scenario.under?.[unit.side] ?? 'some of its men are missing'}`;
}

function supplyLeft(state: GameState, unit: Unit, fights: boolean): string {
  if (can(unit.type, 'heals')) return `${aidLeft(state, unit)}/${aidTotal(state, unit)}`;
  if (usesPowder(state, unit)) return String(powderLeft(state));
  if (throwsRocks(state, unit)) return 'Rocks';
  const throws = throwsLeft(state, unit);
  if (throws !== null) return `${throws}/${hitOf(unit.type)!.far!.throws}`;
  const volleys = volleysLeft(state, unit);
  return volleys !== null ? `${volleys}/${VOLLEYS[unit.type]}` : fights ? '∞' : '–';
}

/** Every word that is stamped across a unit's picture on its card (stamp.ts). */
export const STAMPS = ['ROUTED', 'STUNNED', 'PINNED', 'NO AMMO'] as const;

/** The one word for what holds a unit back now, the worst first; null for a unit with nothing the matter. */
export function stampFor(state: GameState, u: Unit): (typeof STAMPS)[number] | null {
  if (u.routed) return 'ROUTED';
  if (u.stunned || u.shaken) return 'STUNNED';
  if (u.pinned) return 'PINNED';
  if (isOut(state, u)) return 'NO AMMO';
  return null;
}

/** The row of a kind of unit in no battle: at full health, with nothing about the ground, a commander or a campaign counted. */
export function kindRow(type: UnitType): UnitRow {
  const { move, minRange, maxRange, indirect, nerve } = UNIT_STATS[type];
  const hit = hitOf(type);
  const from = hit?.damage ? Math.max(2, minRange) : minRange; // one that has nothing for hand to hand fires at the next tile too
  return {
    ...(hit ? { hit: { melee: hit.damage ? String(hit.damage) : '–', ranged: hit.far ? `${hit.far.damage} (${maxRange > from ? `${from}–${maxRange}` : maxRange})` : '–', armor: hit.armor, toughness: hit.toughness } } : {}),
    health: '100',
    move: String(move),
    range: !maxRange ? '–' : minRange === maxRange ? String(maxRange) : `${minRange}–${maxRange}`,
    both: !maxRange || !move ? '–' : indirect ? 'N' : 'Y',
    nerve: nerve ? String(nerve) : '–',
    veteran: '–',
    supply: hit?.far?.throws ? `${hit.far.throws}/${hit.far.throws}` : maxRange ? '∞' : '–',
    medical: false,
    notes: [],
    standing: [],
  };
}

/** `tells`: whether the reader may know that it is about to give ground on purpose. */
export function unitRow(state: GameState, unit: Unit, tells = true): UnitRow {
  const { min, max } = attackRange(state, unit, unit);
  const fights = max >= min;
  const stats = UNIT_STATS[unit.type];
  const notes: string[] = [];
  const standing: string[] = [];
  /** A note that is true all battle long. */
  const always = (note: string) => {
    notes.push(note);
    standing.push(note);
  };
  const under = whyUnder(state, unit);
  if (under) always(under);
  if (unit.yields && tells) notes.push(`Gives ground: attacks on its front do ${Math.round(GIVE_CUT * 100)}% less, and draw the attacker on`);
  if (inSquare(unit)) notes.push(`In square: no side or rear, horse does ${Math.round(SQUARE_HORSE * 100)}% less, guns ${Math.round(SQUARE_GUNS * 100)}% more`);
  const dry = thirstOf(unit);
  if (dry) notes.push(`${dry > 1 ? 'Parched' : 'Thirsty'}: −${THIRST_NERVE[dry]} Nerve, −${Math.round(THIRST_CUT[dry] * 100)}% damage. ${drinksAt(state, unit) ? 'Drinks next turn' : 'Drinks if it starts a turn by water'}`);
  if (unit.guard) notes.push('On guard: attacks what comes in range');
  // (in the other side's turn it says nothing: every unit of the side that waits has done)
  else if (unit.acted && unit.side === state.active && !takesNoOrders(state, unit)) notes.push('Done this turn');
  if (keepsTaking(state, unit)) notes.push('Goes on capturing');
  const nerve = hasMorale(state) ? nerveOf(state, unit) : 0;
  const led = nerve ? leadOf(state, unit) : null;
  // what it would hold by if it were hit now: a light blow, with whoever stands beside it
  let nerveNow: string | undefined;
  const now = nerve ? moraleNeeds(state, unit, MORALE_LEAST * 100, 100) : null;
  // a battle saved, or a replay recorded, before there was Nerve goes on without it: said, or every card has a bare dash
  if (!hasRule(state, 'morale') && !state.scenario.tutorial && !state.scenario.asItWas && UNIT_STATS[unit.type].nerve && !isBoat(unit)) notes.push('From before Nerve: no nerve checks');
  if (unit.routed) notes.push(unit.fled ? 'Routed this turn: only cavalry can attack it' : 'Routed: any attack destroys it');
  else if (unit.pinned) notes.push('Pinned: cannot move next turn');
  if (nerve && isBoat(unit)) always(`Nerve ${nerve}, for firing back only`);
  else if (unit.routed) {
    // its nerve has failed already
  } else if (nerve && now === null) notes.push('Behind works: no nerve checks');
  else if (nerve && now !== null) {
    const all = moraleMods(state, unit, MORALE_LEAST);
    // its own Nerve and its commander's are in the column: here what they come to where it stands, and why that is more or less
    const mods = all.filter((m) => !m.lead).map((m) => `${m.n > 0 ? '+' : '−'}${Math.abs(m.n)} ${m.why}`);
    nerveNow = `Hit hard where it stands now, it would hold ${now} times in 10${mods.length ? `: ${mods.join(', ')}` : ''}`;
    // where it is open now, so that whoever owns it can turn it or bring up a friend before the blow
    const beside = neighbors(state, unit.x, unit.y).flatMap((p) => {
      const v = unitAt(state, p.x, p.y);
      return v && v.side !== unit.side && canFight(v) ? [v] : [];
    });
    const angles = beside.map((v) => angleOf(state, v, unit));
    if (angles.includes('rear')) notes.push(`Enemy behind it: −${REAR_NERVE} Nerve, no fire back`);
    else if (angles.includes('side')) notes.push(`Enemy at its side: −${SIDE_NERVE} Nerve`);
    // it turns to face the first that attacks it, and the others then find its side or its rear
    else if (turnsToFace(state, unit) && new Set(beside.map((v) => toward(unit, v))).size > 1) notes.push('Enemies on two sides: it turns to face only the first that attacks');
    const place = keeps(state, unit);
    if (place) notes.push(`Holds ${place.name}: can be driven off`);
  }
  // before the way it faces, which goes first where there is no room
  const charge = state.scenario.oldHits || state.scenario.oldCharge ? undefined : hitOf(unit.type)?.charge;
  if (charge) always(`Charge: +${Math.round(charge * 100)}% from ${CHARGE_RUN} tiles away`);
  const watching = unit.routed ? 0 : shakenBy(state, unit).length;
  if (watching) always(`If it falls: nerve check for ${watching} unit${watching > 1 ? 's' : ''}`);
  // the arrow on the map says the same: the words are for when it cannot turn again
  if (unit.facing && hasFacing(state) && !unit.routed) (unit.faced ? (n: string) => notes.push(n) : always)(`Faces ${FACING_WORD[unit.facing]}${unit.faced ? ': cannot turn again this turn' : ''}`);
  const quality = qualityOf(unit);
  // where what is said of Nerve has it among what counts, it is not said twice
  if (hasRule(state, 'reprisal') && standsFirm(state, unit) && !nerveNow?.includes('stands firm') && !(nerveReplies(state) && !state.scenario.oldLead)) notes.push(nerveReplies(state) ? `Stands firm: +${FIRM} Nerve` : 'Stands firm: fires back at all');
  if (nerveReplies(state) && spent(state, unit)) notes.push('No more fire back this turn');
  else if (unit.replies && nerveReplies(state)) notes.push(`Fired back ${unit.replies === 1 ? 'once' : `${unit.replies} times`}: again ${replyNerve(state, unit)} in 10`);
  if (can(unit.type, 'supplies') && hasRule(state, 'ammo')) always('Supplies units beside it');
  const kind = UNIT_NOTES[unit.type].card;
  // a ship with troops aboard says which (the line under its name does too), and what they are once they have landed
  if (unit.carries) {
    const { hit: lands, move: marches } = kindRow(unit.carries);
    // in one line, for there is no room for a second
    always(`Ashore: ${UNIT_STATS[unit.carries].label}${lands ? `, move ${marches}, melee ${lands.melee}` : ''}`);
  }
  if (kind) always(kind);
  if (throwsLeft(state, unit) === 0) notes.push('Has thrown all it had: hand to hand only');
  if (!fights && volleysLeft(state, unit) !== 0) always(hasMorale(state) ? `Cannot fight: no fire back${nerve ? '' : ', no nerve checks'}` : 'Cannot fight'); // or the panel says why: it is out of ammunition
  // a replay from before there were such numbers goes by others
  const hit = state.scenario.oldHits ? null : hitIn(state.scenario, unit.type);
  const power = powerOf(state, unit.hp);
  const left = (damage: number) => Math.round(damage * power);
  const weaker = (damage?: number) => (damage ? `${Math.round(power * 100)}% power at ${unit.hp} health: ${left(damage)} of ${damage}` : undefined);
  return {
    ...(hit ? { hit: { melee: hit.damage && fights ? String(left(hit.damage)) : '–', ranged: hit.far && max > 1 ? `${left(hit.far.damage)} (${max > Math.max(hit.damage ? 2 : 1, min) ? `${Math.max(hit.damage ? 2 : 1, min)}–${max}` : max})` : '–', armor: hit.armor, toughness: hit.toughness } } : {}),
    ...(hit && power < 1 ? { powerNow: { melee: weaker(hit.damage), ranged: weaker(hit.far?.damage) } } : {}),
    health: String(unit.hp),
    move: String(moveOf(state, unit)),
    range: !fights ? '–' : min === max ? String(min) : `${min}–${max}`,
    both: !fights || isAground(state, unit) ? '–' : stats.indirect ? 'N' : 'Y',
    // the unit's own, and what its commander adds while on the field: nerveNow has what it comes to where it stands
    nerve: !nerve || (now === null && !isBoat(unit)) ? '–' : `${nerve}${led ? ` (+${led.n})` : ''}`,
    ...(nerveNow ? { nerveNow } : {}),
    veteran: !quality ? '–' : quality > 0 ? `+${quality}` : `−${-quality}`,
    ...(quality ? { veteranNow: `${qualityName(quality)}: ${qualityGives(quality).join(', ')}` } : {}),
    supply: supplyLeft(state, unit, fights),
    medical: can(unit.type, 'heals'),
    notes,
    standing,
  };
}
