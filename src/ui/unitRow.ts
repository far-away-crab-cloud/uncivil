// What a unit can do, as the row of the table in the side panel. Words only; src/ui/unitTable.ts draws it.

import type { GameState, Unit, UnitType } from '../engine/types';
import { AID_STRENGTH, PLUNGING, UNIT_STATS } from '../engine/data';
import { keepsTaking, attackRange, displayHp, fights as canFight, hasRule, isAground, isBoat, neighbors, SIGNAL_REACH, spent, SPOTTED_BONUS, takesNoOrders, unitAt } from '../engine/rules';
import { throwsRocks, VOLLEYS, volleysLeft } from '../engine/ammo';
import { powderLeft, usesPowder } from '../engine/blaze';
import { aidLeft, aidTotal } from '../engine/works';
import { STAR_GIVES, veteranStars } from '../engine/veterans';
import { leadOf, moveOf, standsFirm } from '../engine/bonus';
import { angleOf, FACING_WORD, hasFacing, REAR_NERVE, SIDE_NERVE, toward, turnsToFace } from '../engine/facing';
import { FIRM, hasMorale, keeps, nerveOf, nerveReplies, replyNerve, MORALE_LEAST, moraleMods, moraleNeeds } from '../engine/morale';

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
  if (unit.guard) notes.push('On guard: attacks what comes in range');
  else if (unit.acted && !takesNoOrders(state, unit)) notes.push('Done this turn');
  if (keepsTaking(state, unit)) notes.push('Goes on capturing');
  const nerve = hasMorale(state) ? nerveOf(state, unit) : 0;
  const led = nerve ? leadOf(state, unit) : null;
  // what it would hold by if it were hit now: a light blow, with whoever stands beside it
  const now = nerve ? moraleNeeds(state, unit, MORALE_LEAST * 100, 100) : null;
  // a battle saved, or a replay recorded, before there was Nerve goes on without it: said, or every card has a bare dash
  if (!hasRule(state, 'morale') && !state.scenario.tutorial && !state.scenario.asItWas && UNIT_STATS[unit.type].nerve && !isBoat(unit)) notes.push('From before Nerve: no nerve checks');
  if (unit.routed) notes.push('Routed');
  else if (unit.pinned) notes.push('Pinned');
  if (nerve && isBoat(unit)) notes.push(`Nerve ${nerve}, for firing back only`);
  else if (nerve && now === null) notes.push('Behind works: no nerve checks');
  else if (nerve && now !== null) {
    const all = moraleMods(state, unit, MORALE_LEAST);
    const lead = all.find((m) => m.lead);
    const mods = all.filter((m) => !m.lead).map((m) => `${m.n > 0 ? '+' : '−'}${Math.abs(m.n)} ${m.why}`);
    notes.push(`Nerve ${nerve}${lead ? ` (+${lead.n} ${lead.why})` : ''}${mods.length ? `, ${mods.join(', ')}` : ''}: holds ${now} in 10`);
    // where it is open now, so that whoever owns it can turn it or bring up a friend before the blow
    const beside = neighbors(state, unit.x, unit.y).flatMap((p) => {
      const v = unitAt(state, p.x, p.y);
      return v && v.side !== unit.side && canFight(v) ? [v] : [];
    });
    const angles = beside.map((v) => angleOf(state, v, unit));
    if (angles.includes('rear')) notes.push(`Enemy behind it: −${REAR_NERVE} Nerve, no fire back`);
    else if (angles.includes('side')) notes.push(`Enemy at its side: −${SIDE_NERVE} Nerve`);
    // it turns to face the first that attacks it, and the others then find its side or its rear
    else if (turnsToFace(state, unit) && new Set(beside.map((v) => toward(unit, v))).size > 1) notes.push('Enemies on two sides: it turns to face only the first');
    if (unit.faced) notes.push('Has turned to face an attack: not again this turn');
    const place = keeps(state, unit);
    if (place) notes.push(`Holds ${place.name}: can be driven off`);
  }
  if (unit.facing && hasFacing(state) && !unit.routed) notes.push(`Facing: ${FACING_WORD[unit.facing][0].toUpperCase()}${FACING_WORD[unit.facing].slice(1)}`);
  const stars = veteranStars(state, unit);
  if (stars) notes.push(`Veterans: ${STAR_GIVES.slice(0, stars).join(', ')}`);
  // where the Nerve note has it among what counts, it is not said twice
  if (hasRule(state, 'reprisal') && standsFirm(state, unit) && !notes.some((n) => n.includes('stands firm')) && !(nerveReplies(state) && !state.scenario.oldLead)) notes.push(nerveReplies(state) ? `Stands firm: +${FIRM} Nerve` : 'Stands firm: fires back at all');
  if (nerveReplies(state) && spent(state, unit)) notes.push('No more fire back this turn');
  else if (unit.replies && nerveReplies(state)) notes.push(`Fired back ${unit.replies === 1 ? 'once' : `${unit.replies} times`}: again ${replyNerve(state, unit)} in 10`);
  if (stats.canCapture && state.scenario.objectives.length) notes.push('Takes objectives');
  if (unit.type === 'ordnance' && hasRule(state, 'ammo')) notes.push('Supplies units beside it');
  const kind = KIND[unit.type];
  if (kind) notes.push(kind);
  if (!fights && volleysLeft(state, unit) !== 0) notes.push(hasMorale(state) ? `Cannot fight: no fire back${nerve ? '' : ', no nerve checks'}` : 'Cannot fight'); // or the panel says why: it is out of ammunition
  return {
    health: `${displayHp(unit)}/10`,
    move: String(moveOf(state, unit)),
    range: !fights ? '–' : min === max ? String(min) : `${min}–${max}`,
    both: !fights || isAground(state, unit) ? '–' : stats.indirect ? 'N' : 'Y',
    // the unit's own, and what its commander adds while on the field: the note has what it comes to where it stands
    nerve: !nerve || (now === null && !isBoat(unit)) ? '–' : `${nerve}${led ? ` (+${led.n})` : ''}`,
    veteran: '★'.repeat(stars),
    supply: supplyLeft(state, unit, fights),
    medical: unit.type === 'ambulance',
    notes,
  };
}
