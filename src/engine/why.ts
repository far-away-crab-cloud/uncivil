// Why the eval bar stands where it does, in words: how the battles that the computer played on from here ended, and
// what there is to see on the field.

import { wholeOf, UNIT_STATS } from './data';
import type { End } from './lookahead';
import { untouched, armyLeft, nearlyAway, hasFallen, holdOut, holdsAll, inSentence, namesOf, stillKept, withPoints, neverBreaks, pendingReinforcements, shielded, shielding, closing, winning, prizes, comingArrivals, contestHolder, fights, inLine, manhattan, shareLeft, strength, wholePercent } from './rules';
import { otherSide, type GameResult, type GameState, type Objective, type Scenario, type Side } from './types';
import { SIDES, FIRST, SECOND, sideIn, oneOrManyIn } from './sides';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** How the battles played on went, for the side that won most of them. */
function played(ends: End[], sc: Scenario): string {
  const wins = (s: Side) => ends.filter((e) => e.winner === s);
  const lead: Side = wins(FIRST).length >= wins(SECOND).length ? FIRST : SECOND;
  const won = wins(lead);
  const share = won.length === ends.length ? 'every time' : `${won.length} times`;
  const ways = new Map<string, number[]>();
  for (const e of won) ways.set(e.how, [...(ways.get(e.how) ?? []), e.turn]);
  const usual = [...ways].sort((a, b) => b[1].length - a[1].length)[0];
  const how = usual ? ` Usually this decided it, about turn ${usual[1].sort((a, b) => a - b)[Math.floor(usual[1].length / 2)]}: ${usual[0]}` : '';
  return `The computer has played this battle on from here ${ends.length} times, for both sides. ${cap(sideIn(sc, lead).they)} won ${share}.${how}`;
}

/** The objectives that are being taken, or whose defenders are outnumbered, as eval.ts sees them. */
function pressed(state: GameState): string[] {
  const near = (side: Side, o: { x: number; y: number }, takers: boolean) =>
    state.units.filter((u) => u.side === side && fights(u) && (!takers || UNIT_STATS[u.type].canCapture) && manhattan(u, o) <= 3).reduce((n, u) => n + u.hp, 0);
  return state.objectives
    .filter((o) => o.owner !== o.capturedBy || hasFallen(state, o))
    .flatMap((o) => {
      if (o.owner === o.capturedBy) return [`${o.name} has fallen.`];
      if (o.unit && o.capturePoints < wholeOf(o)) return [`${o.name} has ${o.capturePoints} health left.`];
      if (o.capturePoints < wholeOf(o)) return [`${o.name}: ${sideIn(state.scenario, o.capturedBy).they} ${oneOrManyIn(state.scenario, o.capturedBy, 'has', 'have')} taken ${Math.round((1 - o.capturePoints / wholeOf(o)) * 100)}% of it.`];
      return near(o.capturedBy, o, true) > near(o.owner, o, false) ? [`${o.name}: more ${sideIn(state.scenario, o.capturedBy).name} than ${sideIn(state.scenario, o.owner).name} troops are ${o.unit ? 'there' : 'near it'}.`] : [];
    })
    .slice(0, 2);
}

/** What keeps an army from breaking that is getting away, in words: "4 are away or in the dashed zone". */
export const enoughOut = (sc: Pick<Scenario, 'exit'>): string => `${sc.exit?.need} are away or in the dashed zone`;

/** When an army breaks, and how much more it can lose before that: in health, and in units as strong as its average one now. */
export function breakingPoint(state: GameState, side: Side): string {
  const below = state.scenario.routThreshold[side];
  if (!below) return 'Will not break or rout';
  const left = strength(state, side);
  const army = armyLeft(state, side);
  const lose = Math.max(0, army.left - below * army.of);
  const units = state.units.filter((u) => u.side === side && inLine(u, state.scenario)).length;
  const health = Math.max(1, Math.ceil(lose));
  const average = Math.max(1, Math.round((lose * units) / Math.max(1, left)));
  const kept = shielding(state, side);
  const mark = `${Math.round(below * 100)}%`;
  if (shielded(state, side)) return `Cannot break while ${untouched(kept)}\nOnce ${kept.length > 1 ? 'one of them' : 'it'} is below ${kept.every((o) => wholeOf(o) === wholeOf(kept[0])) ? `${wholeOf(kept[0])}/${wholeOf(kept[0])}` : 'that'}: breaks below ${mark}`;
  if (winning(state, side)) return `Cannot break while it has ${prizes(state, side)}\nThe enemy has one turn to win ${state.objectives.filter((o) => o.capturedBy === side && hasFallen(state, o)).length > 1 ? 'one' : 'it'} back`;
  const near = closing(state, side);
  if (near) return `Cannot break while it is about to take ${namesOf([near])}\nIf its unit there is stopped: breaks below ${mark}`;
  if (nearlyAway(state, side)) return `Cannot break while ${enoughOut(state.scenario)}\nOtherwise: breaks below ${mark}`;
  const before = state.scenario.noRoutBefore?.[side] ?? 0;
  const waits = state.turn < before ? `\nNot before turn ${before}` : state.scenario.noRoutWhileWaiting?.includes(side) && pendingReinforcements(state, side) ? '\nNot before all of its men are up' : '';
  const again = kept.length && kept.every((o) => o.owner === side) ? `\nCannot break once ${untouched(kept, 'back at')}` : '';
  return `Will break or rout below ${mark} (black mark)\nAbout ${health} more health, or ${average} average unit${average === 1 ? '' : 's'}${waits}${again}`;
}

/** What to keep of an army for more stars, for the note on its bar: what its yellow triangles stand for. */
export const starGoals = ([two, three]: readonly [number, number]): string => `\nYellow triangles: stars for winning\nShort one: win with ${two}% left for 2 stars\nTall one: win with ${three}% left for 3 stars`;

/**
 * Why the player lost, to be read over the winner's newspaper: the turn, what ended the battle, and for an army that broke the mark it fell below.
 * `below` is that army's breaking point, as a share.
 */
export const lossLine = (result: GameResult, turn: number, below: number): string =>
  `You lost on turn ${turn}. ${result.detail}${result.reason === 'rout' && below ? ` It was below ${Math.round(below * 100)}% of its health.` : ''}`;

/** The same for the player who has to take them, and what to do about it: "Persians cannot break until you start to take the hill." */
export const untilTaken = (heads: string, kept: readonly Objective[]): string => kept.length && kept.every((o) => o.unit) ? `${heads} cannot break until you do damage to ${namesOf(kept)}.` : `${heads} cannot break until you start to take ${kept.length > 1 ? `one of these: ${namesOf(kept)}` : namesOf(kept)}.`;

/** `ends`: of the battles played on, or null while there are none. */
export function why(state: GameState, ends: readonly End[] | null, reader: Side | null = null): string[] {
  const sc = state.scenario;
  const out = [`${ends?.length ? played([...ends], sc) : 'So far this goes only by what is on the field.'}\n`];
  out.push(
    SIDES.map((s) => {
      const left = wholePercent(shareLeft(state, s));
      const breaks = neverBreaks(state, s) ? 'cannot break in this battle' : shielded(state, s) ? `cannot break while ${untouched(shielding(state, s))}` : winning(state, s) ? `cannot break while it has ${prizes(state, s)}` : closing(state, s) ? `cannot break while it is about to take ${namesOf([closing(state, s)!])}` : nearlyAway(state, s) ? `cannot break while ${enoughOut(sc)}` : `breaks below ${Math.round(sc.routThreshold[s] * 100)}%`;
      return `${sideIn(sc, s).name} army: ${left}% left${sc.annihilation ? '' : `, ${breaks}`}.`;
    }).join('\n'),
  );
  if (!sc.annihilation) out.push(...pressed(state));
  // only what the arrows on the map tell too
  for (const s of SIDES) {
    const coming = comingArrivals(state, reader).filter((a) => a.side === s);
    const n = coming.reduce((k, a) => k + a.units.length, 0);
    const turns = Math.min(...coming.map((a) => a.turns));
    if (n) out.push(`${n} more ${sideIn(sc, s).name} unit${n === 1 ? '' : 's'} on the way, ${turns < 1 ? 'due this turn' : `the first in ${turns} turn${turns === 1 ? '' : 's'}`}.`);
  }
  if (!sc.annihilation) {
    const holder = sc.contest ? contestHolder(state) : null;
    const does = (s: Side) => `${sideIn(sc, s).they} ${oneOrManyIn(sc, s, 'does', 'do')}`;
    out.push(sc.contest ? `Whoever holds ${sc.contest.name} after turn ${sc.turnLimit} wins. ${holder ? `Now ${does(holder)}.` : 'Now nobody does.'}` : sc.draws ? `If nobody has won by the end of turn ${sc.turnLimit}, it is a draw.` : `If nobody has won by the end of turn ${sc.turnLimit}, ${does(sc.turnLimitWinner)}.`);
  }
  return out;
}

/** How many turns from the end the turn banner begins to say who wins when they run out. */
export const LAST_TURNS = 3;

/**
 * For the banner of a turn, in the last turns of a battle: who wins when they run out, and what the other side has to do about it.
 * `me`: the side of the only player, null when both or neither are played. Null earlier in the battle, and in one with no last turn.
 */
/**
 * What would keep the side that wins on time from it: "unless Babylon falls". Null where no objective says it. Only the objectives:
 * an army that breaks loses as well, and its bar says when.
 */
export function unlessFallen(state: GameState): string | null {
  const h = holdOut(state);
  const sc = state.scenario;
  if (!h || sc.contest || sc.exit || sc.protect) return null;
  const kept = stillKept(state, h.winner);
  if (!kept.length) return null;
  if (kept.length === 1) return `unless ${inSentence(kept[0].name)} falls`;
  return sc.needsAll?.includes(otherSide(h.winner)) ? `unless ${kept.length === 2 ? 'both' : `all ${kept.length}`} places fall` : 'unless a place falls';
}

export function lastTurns(state: GameState, me: Side | null): string | null {
  const h = holdOut(state);
  if (!h || state.result || h.left < 1 || h.left > LAST_TURNS || holdsAll(state)) return null;
  const sc = state.scenario;
  const when = h.left === 1 ? 'Last turn' : `${h.left} turns left`;
  const wins = `${sideIn(sc, h.winner).they} ${oneOrManyIn(sc, h.winner, 'wins', 'win')}`;
  if (sc.contest) {
    const place = sc.contest.name.replace(/^The /, 'the ');
    if (!me) return `${when}: whoever holds ${place} at the end wins`;
    return me === h.winner ? `${when}: hold ${place} and you win` : `${when}: take ${place}, or you lose`;
  }
  const kept = sc.exit || sc.protect ? [] : stillKept(state, h.winner);
  if (!kept.length) return me === h.winner ? `${when}: hold out and you win` : `${when}: then ${wins}`;
  // one captured objective wins the battle, unless the battle says that the side needs all of them
  const all = !!sc.needsAll?.includes(otherSide(h.winner));
  if (me === h.winner) return `${when}: keep ${withPoints(kept, all ? 'or' : 'and')} and you win`;
  if (me) return `${when}: ${kept.every((o) => o.unit) ? 'beat' : 'capture'} ${withPoints(kept, all ? 'and' : 'or')}, or you lose`;
  return `${when}: ${wins} unless ${withPoints(kept, all ? 'and' : 'or')} ${kept.length > 1 && all ? 'are' : 'is'} ${kept.every((o) => o.unit) ? 'beaten' : 'captured'}`;
}
