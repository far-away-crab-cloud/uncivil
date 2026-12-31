// The objectives as a phone has them, in one line under the turn.

import { CAPTURE_POINTS } from '../engine/data';
import type { Scenario, Side } from '../engine/types';
import { SIDES, sideIn, oneOrManyIn, bareSideIn, type NamesSides } from '../engine/sides';

/** The sides in as few letters as it takes: those on their units, if the player has them on. */
const brief = (side: Side, letters: boolean, battle?: NamesSides) => (letters ? sideIn(battle, side).letter : sideIn(battle, side).brief);

/** What a side does, with the right verb: "Union holds", "Confederates hold". */
export const sideDoes = (side: Side, verb: string, battle?: NamesSides): string => `${bareSideIn(battle, side)} ${verb}${oneOrManyIn(battle, side, 's', '')}`;

/** A place's name at the start of a line: "The courthouse". */
export const atStart = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

/**
 * How an objective stands, for its line in the list: "held", "capture 120/200", "TAKEN". `empty`: it is the player's own to keep, and none of
 * their units is on it, so the first enemy that walks onto it begins to take it. `enemy`: one stands on it now, and the player has to drive
 * it off. `driven`: its holder was driven off it this turn, and nobody takes it before the turn ends.
 */
export function objectiveStatus(o: { owner: Side; capturedBy: Side; capturePoints: number; driven?: boolean }, empty: boolean, enemy = false): string {
  if (o.owner === o.capturedBy) return 'TAKEN';
  if (enemy) return `enemy on it ${o.capturePoints}/${CAPTURE_POINTS}`;
  if (o.driven) return 'safe this turn';
  if (o.capturePoints < CAPTURE_POINTS) return `capture ${o.capturePoints}/${CAPTURE_POINTS}`;
  return empty ? 'no unit on it' : 'held';
}

/** A chance that lies between two numbers, or is one: "30–40%", "70%". */
export const fromTo = (least: number, most: number): string => (least === most ? `${least}%` : `${least}–${most}%`);

/** Who holds a place: "Marye's Heights (Conf.)" for "(held)". */
export const heldBy = (row: string, owner: Side, letters: boolean, battle?: NamesSides): string => row.replace('(held)', `(${brief(owner, letters, battle)})`);

/** What the unit that must not be lost means to whoever is playing: `viewer`, or null when both sides or neither are played. `ship`: it can sink. */
export function flagshipGoal(owner: Side, viewer: Side | null, ship: boolean, battle?: NamesSides): string {
  if (viewer === null) return `${sideDoes(owner, 'lose', battle)} if ${ship ? 'she sinks' : 'they are destroyed'}`;
  if (viewer === owner) return `You lose if ${ship ? 'she sinks' : 'they are destroyed'}`;
  return ship ? 'Sink her to win' : 'Destroy them to win';
}

/** The one unit that a battle without places to capture is lost with: a flagship, or a commander (`heart`). Null if there is none, or one on each side. */
export function preciousUnit(sc: Pick<Scenario, 'flagship' | 'heart' | 'objectives' | 'annihilation' | 'units'>): { side: Side; unit: string; name: string } | null {
  if (sc.flagship) return sc.flagship;
  const hearts = SIDES.filter((s) => sc.heart?.[s]);
  if (sc.annihilation || sc.objectives.length || hearts.length !== 1) return null;
  const { unit } = sc.heart![hearts[0]]!;
  return { side: hearts[0], unit, name: sc.units.find((u) => u.id === unit)!.name };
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
    .replace(/★ ([^★]+): (\d+) health left ★ (Sink|Destroy) (?:her|them) to win/, '★ $3 $1 ($2 health)')
    .replace(/★ ([^★]+): (\d+) health left ★ You lose if (?:she sinks|they are destroyed)/, '★ Save $1 ($2 health)')
    // the turns left say the rest
    .replace(new RegExp(`: (${SIDES.map((s) => bareSideIn(battle, s)).join('|')}) holds? it ★ Whoever holds it \\S+(?: \\S+)? wins(?= ★ .* in \\d)`), (_, s: string) => ` (${brief(SIDES.find((x) => bareSideIn(battle, x) === s)!, letters, battle)})`)
    .replace(new RegExp(`\\((?:${SIDES.map((s) => bareSideIn(battle, s)).join('|')}) loses? at (\\d+)\\)`), '(lose at $1)')
    .replace(/Powder in the fort:/, 'Powder:')
    .replace(/★ (?:The )?([^★]+?): (\d+) of (\d+) (away|past)/, (_, who: string, n: string, of: string, how: string) => `★ ${atStart(who.replace(' and the ', ' and '))} ${n}/${of} ${how}`)
    .replace(/bridge the way to the ferry/, 'bridge the way')
    .replace(/Any with a star, by/, 'By');
