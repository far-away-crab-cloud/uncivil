import { CAPTURE_POINTS, NIGHT_CUT, wholeOf } from '../engine/data';
import { exitZone, namesOf, shieldingAtStart, untouched } from '../engine/rules';
import { otherSide, type Scenario, type Side } from '../engine/types';
import { sideIn } from '../engine/sides';

/** Turn numbers in words: "turn 7", "turns 8 and 9", "turns 7, 9 and 16 to 18". */
export function turnsInWords(turns: number[]): string {
  const runs: number[][] = [];
  for (const t of turns) {
    const last = runs.at(-1);
    if (last && last.at(-1) === t - 1) last.push(t);
    else runs.push([t]);
  }
  const words = runs.flatMap((r) => (r.length > 2 ? [`${r[0]} to ${r.at(-1)}`] : r.map(String)));
  return `turn${turns.length > 1 ? 's' : ''} ${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]}`;
}

/**
 * The line of the orders on the army that cannot break while its objectives are untouched (rules.ts `shielding`): to that army, and to the
 * one that has to take them, which otherwise reads "break the enemy" and wonders why an army at 15% fights on. Null where neither side
 * is kept so, and where the orders say it in their own words already.
 */
export function shieldLine(b: Scenario, side: Side): string | null {
  const full = `${CAPTURE_POINTS}/${CAPTURE_POINTS}`;
  if (b.briefing[side].some((l) => l.includes(full))) return null;
  const mine = shieldingAtStart(b, side);
  if (mine.length) return `Your army cannot break while ${untouched(mine)}.`;
  const theirs = shieldingAtStart(b, otherSide(side));
  if (!theirs.length) return null;
  return `The ${sideIn(b, otherSide(side)).name} army cannot break while ${untouched(theirs)}: ${theirs.every((o) => o.unit) ? 'damage that unit' : `begin to take ${theirs.length > 1 ? 'one' : 'it'}`}, and it can.`;
}

/** The line of the orders on a place that takes longer than the others to capture, to both sides. Null where they all have the usual capture points. */
export function pointsLine(b: Scenario): string | null {
  const slow = b.objectives.filter((o) => wholeOf(o) > CAPTURE_POINTS);
  if (!slow.length) return null;
  const many = slow.length > 1;
  return `${namesOf(slow).replace(/^the /, 'The ')} ${many ? 'have' : 'has'} ${wholeOf(slow[0])} capture points, not ${CAPTURE_POINTS}: ${many ? 'they take' : 'it takes'} longer to capture, unless other units stand beside the one that does it.`;
}

/** The line of the orders on the zone at the way off the map, in which those who leave keep their army from breaking (rules.ts `nearlyAway`). Null without one. */
export function zoneLine(b: Scenario, side: Side): string | null {
  if (!b.exit || !exitZone(b).length) return null;
  const mine = b.exit.side === side;
  return `${mine ? 'Your' : `The ${sideIn(b, b.exit.side).name}`} army cannot break while at least ${b.exit.need} of the units with a star are away or in the zone with a dashed edge, around the way out${mine ? '' : ': keep them out of it'}.`;
}

/**
 * The orders to a side, with a line on the army that cannot break yet, after how to win and lose, and a line on when night falls.
 * That one comes last, so that how to win stays in view.
 */
export function withNights(b: Scenario, side: Side): string[] {
  const lines = [...b.briefing[side]];
  const shield = [pointsLine(b), shieldLine(b, side), zoneLine(b, side)].filter((l) => l !== null);
  if (shield.length) lines.splice(lines.map((l) => /^(VICTORY|DEFEAT):/.test(l)).lastIndexOf(true) + 1 || lines.length, 0, ...shield);
  if (!b.nights?.length) return lines;
  return [...lines, `It is night on ${turnsInWords(b.nights)}: fire from more than one tile away does ${NIGHT_CUT * 100}% less damage.`];
}
