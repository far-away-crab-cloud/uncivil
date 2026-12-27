// What a unit can do, as the row of the table in the side panel. Words only; src/ui/unitTable.ts draws it.

import type { GameState, Unit, UnitType } from '../engine/types';
import { AID_STRENGTH, PLUNGING, UNIT_STATS } from '../engine/data';
import { keepsTaking, attackRange, displayHp, hasRule, isAground, isBoat, SIGNAL_REACH, spent, SPOTTED_BONUS, takesNoOrders } from '../engine/rules';
import { throwsRocks, VOLLEYS, volleysLeft } from '../engine/ammo';
import { powderLeft, usesPowder } from '../engine/blaze';
import { aidLeft, aidTotal } from '../engine/works';
import { STAR_GIVES, veteranStars } from '../engine/veterans';
import { moveOf, standsFirm } from '../engine/bonus';
import { FACING_WORD, hasFacing, OPPOSITE } from '../engine/facing';
import { FIRM, hasMorale, nerveOf, nerveReplies, replyNerve, MORALE_LEAST, moraleMods, moraleNeeds } from '../engine/morale';

export interface UnitRow {
  health: string;
  move: string;
  range: string;
  /** Moves and attacks in one turn: Y, N, or – for a unit that cannot attack, or cannot move. */
  both: string;
  /** Nerve as it stands now, with what counts for and against it; – for a unit that makes no nerve checks, or where there is no morale. */
  nerve: string;
  /** A star for each it has earned in a campaign, or nothing. */
  veteran: string;
  /** Volleys, shots or medical supplies left; ∞ where nothing is counted, – for a unit that has none to use. */
  supply: string;
  /** Whether those are medical supplies. */
  medical: boolean;
  notes: string[];
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** The one thing to know about each kind that the other columns do not say. */
const KIND: Partial<Record<UnitType, string>> = {
  artillery: '+1 range on a hill or in a fort',
  horse: '+1 range on a hill or in a fort',
  mortar: `Cover counts ${PLUNGING} ★ less`,
  sharpshooter: 'Never fires back. +1 ★ cover in woods, farms and towns',
  engineer: 'Bridges and earthworks',
  signal: `On a hill: guns +${pct(SPOTTED_BONUS - 1)} within ${SIGNAL_REACH} tiles`,
  ambulance: `Tends a unit beside it: up to +${AID_STRENGTH / 10} health`,
  ironclad: 'Deep water only',
  gunboat: 'Deep water only',
};

/** Why a unit of a kind that is small or weak by nature starts below full strength, when it has no reason of its own. */
const SMALL: Partial<Record<UnitType, string>> = {
  engineer: 'a small party of engineers',
  signal: 'only a few signalmen',
  sharpshooter: 'a small unit',
  horse: 'only a few light guns',
  mortar: 'only a few mortars',
  wagon: 'only a few wagons',
  ambulance: 'only a few wagons',
  gunboat: 'a ship without iron armor',
  ironclad: 'iron armor on only part of the ship',
};

/** Why it did not start at full strength, or null if it did (or so nearly that its health reads 10). */
export function whyUnder(state: GameState, unit: Pick<Unit, 'start' | 'under' | 'type' | 'side'>): string | null {
  const start = displayHp({ hp: unit.start ?? 100 });
  if (start >= 10) return null;
  return `${state.turn > 1 ? 'Started' : 'Starts'} at ${start}/10: ${unit.under ?? SMALL[unit.type] ?? state.scenario.under?.[unit.side] ?? 'some of its men are missing'}`;
}

function supplyLeft(state: GameState, unit: Unit, fights: boolean): string {
  if (unit.type === 'ambulance') return `${Math.ceil(aidLeft(state, unit) / 10)}/${aidTotal(state, unit) / 10}`;
  if (usesPowder(state, unit)) return String(powderLeft(state));
  if (throwsRocks(state, unit)) return 'Rocks';
  const volleys = volleysLeft(state, unit);
  return volleys !== null ? `${volleys}/${VOLLEYS[unit.type]}` : fights ? '∞' : '–';
}

export function unitRow(state: GameState, unit: Unit): UnitRow {
  const { min, max } = attackRange(state, unit, unit);
  const fights = max >= min;
  const stats = UNIT_STATS[unit.type];
  const notes: string[] = [];
  const under = whyUnder(state, unit);
  if (under) notes.push(under);
  if (unit.guard) notes.push('On guard until it gets another order: attacks an enemy in range at the end of your turn');
  else if (unit.acted && !takesNoOrders(state, unit)) notes.push('Done this turn');
  if (keepsTaking(state, unit)) notes.push('Goes on capturing until it gets another order');
  const nerve = hasMorale(state) ? nerveOf(state, unit) : 0;
  // what it would hold by if it were hit now: a light blow, with whoever stands beside it
  const now = nerve ? moraleNeeds(state, unit, MORALE_LEAST * 100, 100) : null;
  if (unit.routed) notes.push('Routed');
  else if (unit.pinned) notes.push('Pinned');
  if (nerve && isBoat(unit)) notes.push(`Nerve ${nerve}, for firing back only: a ship is not pinned, driven back or routed`);
  else if (nerve && now === null) notes.push(`Behind works: no nerve check when it is hit. Nerve ${nerve} for firing back`);
  else if (nerve && now !== null) {
    const mods = moraleMods(state, unit, MORALE_LEAST).map((m) => `${m.n > 0 ? '+' : '−'}${Math.abs(m.n)} ${m.why}`);
    notes.push(`Nerve ${nerve}${mods.length ? `, ${mods.join(', ')}` : ''}: hit hard, it holds ${now} times in 10`);
  }
  if (unit.facing && hasFacing(state) && !unit.routed) notes.push(`Faces ${FACING_WORD[unit.facing]}: an enemy beside it on the ${FACING_WORD[OPPOSITE[unit.facing]] === 'up' ? 'upper' : FACING_WORD[OPPOSITE[unit.facing]] === 'down' ? 'lower' : FACING_WORD[OPPOSITE[unit.facing]]} side is behind it`);
  const stars = veteranStars(state, unit);
  if (stars) notes.push(`Veterans: ${STAR_GIVES.slice(0, stars).join(', ')}`);
  if (hasRule(state, 'reprisal') && standsFirm(state, unit)) notes.push(nerveReplies(state) ? `Stands firm: +${FIRM} Nerve` : 'Stands firm: fires back at all');
  if (nerveReplies(state) && spent(state, unit)) notes.push('Its nerve failed: does not fire back again this turn');
  else if (unit.replies && nerveReplies(state)) notes.push(`Has fired back ${unit.replies === 1 ? 'once' : `${unit.replies} times`} this turn: does so again ${replyNerve(state, unit)} times in 10`);
  if (stats.canCapture && state.scenario.objectives.length) notes.push('Takes objectives');
  if (unit.type === 'ordnance' && hasRule(state, 'ammo')) notes.push('Supplies units beside it');
  const kind = KIND[unit.type];
  if (kind) notes.push(kind);
  if (!fights && volleysLeft(state, unit) !== 0) notes.push('Cannot fight'); // or the panel says why: it is out of ammunition
  return {
    health: `${displayHp(unit)}/10`,
    move: String(moveOf(state, unit)),
    range: !fights ? '–' : min === max ? String(min) : `${min}–${max}`,
    both: !fights || isAground(state, unit) ? '–' : stats.indirect ? 'N' : 'Y',
    nerve: nerve && isBoat(unit) ? String(nerve) : now === null ? '–' : String(now),
    veteran: '★'.repeat(stars),
    supply: supplyLeft(state, unit, fights),
    medical: unit.type === 'ambulance',
    notes,
  };
}
