// The objectives as a phone has them, in one line under the turn.

import { CAPTURE_POINTS, wholeOf } from '../engine/data';
import { hasFallen, namesOf, shielded, shieldingAtStart } from '../engine/rules';
import type { GameState, Objective, Scenario, Side } from '../engine/types';
import { SIDES, sideIn, oneOrManyIn, TheyIn, bareSideIn, type NamesSides } from '../engine/sides';

/** The sides in as few letters as it takes: those on their units, if the player has them on. */
const brief = (side: Side, letters: boolean, battle?: NamesSides) => (letters ? sideIn(battle, side).letter : sideIn(battle, side).brief);

/** What a side does, with the right verb: "Union holds", "Confederates hold". */
export const sideDoes = (side: Side, verb: string, battle?: NamesSides): string => `${bareSideIn(battle, side)} ${verb}${oneOrManyIn(battle, side, 's', '')}`;

/** A place's name at the start of a line: "The courthouse". */
export const atStart = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

/**
 * How an objective stands, for its line in the list: "held 200/200", "capture 120/200", "TAKEN". `empty`: it is the player's own to keep, and none of
 * their units is on it, so the first enemy that walks onto it begins to take it. `enemy`: one stands on it now, and the player has to drive
 * it off. `driven`: its holder was driven off it this turn, and nobody takes it before the turn ends.
 */
export function objectiveStatus(o: { owner: Side; capturedBy: Side; capturePoints: number; whole?: number; unit?: string; driven?: boolean }, empty: boolean, enemy = false): string {
  if (o.owner === o.capturedBy) return 'TAKEN';
  if (o.unit) return `${o.capturePoints}/${wholeOf(o)} health`;
  if (enemy) return `enemy on it ${o.capturePoints}/${wholeOf(o)}`;
  if (o.driven) return 'safe this turn';
  if (o.capturePoints < wholeOf(o)) return `capture ${o.capturePoints}/${wholeOf(o)}`;
  return empty ? 'no unit on it' : `held ${o.capturePoints}/${wholeOf(o)}`;
}

/** What there is to know about an objective, for whoever points at it: its capture points, how long they take, who wins by it, and which army it keeps from breaking. */
export function objectiveNote(state: GameState, o: Objective): string {
  const sc = state.scenario;
  const [side, whole] = [o.capturedBy, wholeOf(o)];
  const kept = shielded(state, o.owner) ? shieldingAtStart(sc, o.owner) : [];
  if (o.unit) {
    const unit = sc.units.find((u) => u.id === o.unit);
    const army = `The ${sideIn(sc, o.owner).name} army`;
    return [
      `${atStart(o.name)}: ${o.capturePoints} of ${whole} health.`,
      `This objective is a unit, ${unit?.name ?? o.name}, and goes where it goes.`,
      `${TheyIn(sc, side)} ${oneOrManyIn(sc, side, 'wins', 'win')} by destroying it${sc.heart?.[o.owner]?.routs ? ' or making it run' : ''}.`,
      ...(kept.some((q) => q.id === o.id) ? [`${army} cannot break until ${kept.length > 1 ? 'an objective is attacked' : 'it loses health'}.`] : []),
    ].join('\n');
  }
  const out = [`${atStart(o.name)}: ${o.capturePoints} of ${whole} capture points.`];
  if (o.owner === side) return [...out, hasFallen(state, o) ? `${TheyIn(sc, side)} ${oneOrManyIn(sc, side, 'has', 'have')} taken it.` : `${TheyIn(sc, side)} ${oneOrManyIn(sc, side, 'holds', 'hold')} it.`].join('\n');
  const turns = Math.ceil(o.capturePoints / 100);
  if (whole !== CAPTURE_POINTS) out.push(`${whole > CAPTURE_POINTS ? 'More' : 'Fewer'} than the usual ${CAPTURE_POINTS}.`);
  out.push(`One unit at full health needs ${turns} turn${turns === 1 ? '' : 's'} to capture it${turns > 1 ? ', or fewer with friends beside it' : ''}.`);
  const others = state.objectives.filter((q) => q !== o && q.capturedBy === side);
  if (others.length && sc.needsAll?.includes(side)) out.push(`${TheyIn(sc, side)} ${oneOrManyIn(sc, side, 'needs', 'need')} ${namesOf(others)} as well to win.`);
  else out.push(`${TheyIn(sc, side)} ${oneOrManyIn(sc, side, 'wins', 'win')} by capturing it${others.length ? ', without any other' : ''}.`);
  if (kept.some((q) => q.id === o.id)) out.push(`The ${sideIn(sc, o.owner).name} army cannot break until somebody begins to take ${kept.length > 1 ? 'an objective' : 'it'}.`);
  return out.join('\n');
}

/** A chance that lies between two numbers, or is one: "30–40%", "70%". */
export const fromTo = (least: number, most: number): string => (least === most ? `${least}%` : `${least}–${most}%`);

/** Who holds a place: "Marye's Heights (Conf.)" for "(held)". */
export const heldBy = (row: string, owner: Side, letters: boolean, battle?: NamesSides): string => row.replace(/\(held( [\d/]+)?\)/, `(${brief(owner, letters, battle)})`);

/**
 * The line about the unit that must not be lost, with the health it has: "Flaminius must survive: 100 health left", and for whoever plays
 * against it (`viewer`, null when both sides or neither are played) "Sink CSS Tennessee (100 health)". `ship`: it can sink.
 */
export const survivalGoal = (it: { side: Side; name: string; who?: string }, viewer: Side | null, ship: boolean, health: number): string =>
  viewer === null || viewer === it.side ? `${it.who ?? it.name} must survive: ${health} health left` : `${ship ? 'Sink' : 'Destroy'} ${it.name} (${health} health)`;

/** The one unit that a battle without places to capture is lost with: a flagship, or a commander (`heart`). Null if there is none, or one on each side. */
export function preciousUnit(sc: Pick<Scenario, 'flagship' | 'heart' | 'objectives' | 'annihilation' | 'units'>): { side: Side; unit: string; name: string; /** the commander in person, if it is one */ who?: string } | null {
  if (sc.flagship) return sc.flagship;
  const hearts = SIDES.filter((s) => sc.heart?.[s]);
  if (sc.annihilation || sc.objectives.length || hearts.length !== 1) return null;
  const { unit } = sc.heart![hearts[0]]!;
  const { name, leader } = sc.units.find((u) => u.id === unit)!;
  return { side: hearts[0], unit, name, who: leader };
}

/** A side's words in a line with fewer letters: "Conf. win in" for "Confederates win in", or "C wins in" with the letters on. */
const shorter = (line: string, letters: boolean, one: string, many: string, then: string, battle?: NamesSides): string =>
  SIDES.reduce((l, s) => l.replace(`${bareSideIn(battle, s)} ${oneOrManyIn(battle, s, one, many)} ${then}`, letters ? `${sideIn(battle, s).letter} ${one} ${then}` : `${sideIn(battle, s).brief} ${oneOrManyIn(battle, s, one, many)} ${then}`), line);

/** Who wins when the turns run out: "Persians win in 3 turns unless Babylon falls", or without the last part. */
export const holdWords = (who: string, left: number, unless?: string | null): string => `★ ${who} in ${left} turn${left === 1 ? '' : 's'}${unless ? ` ${unless}` : ''}`;

/** The same line with fewer letters, for when it does not fit: "Conf. win in 3 turns" for "Confederates win in 3 turns unless the mill falls". */
export const shortGoal = (line: string, letters: boolean, battle?: NamesSides): string =>
  shorter(shorter(line.replace(/Hold out: you win in/, 'You win in'), letters, 'wins', 'win', 'in', battle), letters, 'loses', 'lose', 'if', battle)
    .replace(/( in \d+ turns?) unless [^★]+$/, '$1')
    .replace(new RegExp(`(burned|scattered): (\\d+) of (\\d+) \\((?:${SIDES.map((s) => sideIn(battle, s).name).join('|')}) wins\\)`), '$1 $2/$3')
    .replace(/ {2,}★/g, ' ★')
    .replace(/ must survive: (\d+) health left/, ' must survive ($1 health)')
    // the turns left say the rest
    .replace(new RegExp(`: (${SIDES.map((s) => bareSideIn(battle, s)).join('|')}) holds? it ★ Whoever holds it \\S+(?: \\S+)? wins(?= ★ .* in \\d)`), (_, s: string) => ` (${brief(SIDES.find((x) => bareSideIn(battle, x) === s)!, letters, battle)})`)
    .replace(new RegExp(`\\((?:${SIDES.map((s) => bareSideIn(battle, s)).join('|')}) loses? at (\\d+)\\)`), '(lose at $1)')
    .replace(/Powder in the fort:/, 'Powder:')
    .replace(/★ (?:The )?([^★]+?): (\d+) of (\d+) (away|past)/, (_, who: string, n: string, of: string, how: string) => `★ ${atStart(who.replace(' and the ', ' and '))} ${n}/${of} ${how}`)
    .replace(/bridge the way to the ferry/, 'bridge the way')
    .replace(/Any with a star, by/, 'By');
