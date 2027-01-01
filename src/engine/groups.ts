// Attacks by several units together. The commander plays each of them through before anyone moves: the first to attack turns the enemy
// toward it, takes his fire and weakens him, and the next are weighed against him as he stands then. So one may open from the front
// though it gains little by it, for the sake of those who strike his side and back after it, or finish him.
//
// A group is made only where it gains more than its units would each for itself. What is left over is given out as before (army.ts).

import { type Candidate, type Choices, choiceKey } from './army';
import { meetAttack } from './facing';
import { fights, key, manhattan } from './rules';
import { attackWorth, outlook, type Outlook } from './targets';
import type { GameState, Unit } from './types';
import { getsDown } from './works';

/** How many go for one enemy at most. */
export const MOST = 4;
/** An attack may do less than it does on average: this much of it is counted on by those who come after. */
const TRUST = 0.85;
/** How many ways to open an attack are played through, and from how many tiles each of the others is tried. */
const OPENERS = 5;
const TILES = 4;
/** What it costs to send a rider who could get down on the place the enemy stands on: once he is driven off it, somebody has to be free to have it. */
const KEPT_FREE = 20;
/** What a group has to gain over each for himself, for it to be made: a plan can go wrong. */
const WORTH_IT = 1;

export interface Group {
  target: string;
  /** What each does, in the order in which they do it. */
  steps: Candidate[];
  gain: number;
}

/** What it is worth without counting on others: in a group that is played through, and not hoped for. */
const sure = (c: Candidate): number => c.score - (c.hope ?? 0);

interface Member {
  u: Unit;
  view: Outlook;
  /** What it gets by itself. */
  alone: number;
  ways: Candidate[];
  /** What each of these attacks is worth against him as he stands before anybody has struck him. */
  fresh: Map<Candidate, ReturnType<typeof attackWorth>>;
}

/** That, worked out once: every way to play the attack through asks for it again. */
function freshly(m: Member, c: Candidate, t: Unit): ReturnType<typeof attackWorth> {
  let known = m.fresh.get(c);
  if (!known) m.fresh.set(c, (known = attackWorth(m.view, t, c.action.to)));
  return known;
}

/** The enemy, and the battle with him as he is now, after those who have attacked him. */
function struck(state: GameState, t: Unit, by?: { c: Candidate; damage: number; meets: boolean }): { state: GameState; t: Unit } {
  const after = { ...t };
  const then: GameState = { ...state, units: state.units.map((v) => (v.id === t.id ? after : v)) };
  if (by) {
    if (by.meets) meetAttack(then, by.c.action.to, after);
    after.hp = Math.max(1, Math.round(t.hp - by.damage * TRUST));
    after.replied = true;
  }
  return { state: then, t: after };
}

/** The best attack on this enemy that begins with `first`. */
function playThrough(state: GameState, t: Unit, members: Member[], first: { m: Member; c: Candidate }): Group | null {
  const steps = [first.c];
  const tiles = new Set([key(first.c.action.to.x, first.c.action.to.y)]);
  const in_ = new Set([first.m.u]);
  const opening = freshly(first.m, first.c, t);
  let gain = sure(first.c) - first.m.alone;
  let now = struck(state, t, { c: first.c, damage: opening.damage, meets: true });
  let left = t.hp - opening.damage * TRUST;
  let best: Group | null = null;
  while (steps.length < MOST && left > 0) {
    let next: { m: Member; c: Candidate; gain: number; damage: number } | null = null;
    const danger = new Map<string, number>(); // what he can still do as he stands now, the same whoever asks
    for (const m of members) {
      if (in_.has(m.u)) continue;
      const view = { ...m.view, state: now.state, danger };
      for (const c of m.ways) {
        if (tiles.has(key(c.action.to.x, c.action.to.y))) continue;
        const then = attackWorth(view, now.t, c.action.to);
        const more = sure(c) - freshly(m, c, t).worth + then.worth - m.alone;
        if (!next || more > next.gain) next = { m, c, gain: more, damage: then.damage };
      }
    }
    if (!next) break;
    steps.push(next.c);
    tiles.add(key(next.c.action.to.x, next.c.action.to.y));
    in_.add(next.m.u);
    gain += next.gain;
    left -= next.damage * TRUST;
    now = struck(now.state, now.t, { c: next.c, damage: next.damage, meets: true });
    if (!best || gain > best.gain) best = { target: t.id, steps: [...steps], gain };
  }
  return best;
}

/** The groups that gain the most, the best first. `given`: what each would do by itself. No unit and no tile is in two of them. */
export function groupsFor(state: GameState, army: { u: Unit; choices: Choices }[], given: Map<string, Candidate>): Group[] {
  const out: Group[] = [];
  const views = new Map(army.map(({ u }) => [u, outlook(state, u)]));
  const [busy, taken] = [new Set<string>(), new Set<string>()];
  const foes = state.units.filter((e) => e.side !== state.active && fights(e));
  const found = (t: Unit): Group | null => {
    const members: Member[] = [];
    const place = state.objectives.some((o) => o.x === t.x && o.y === t.y && o.owner !== state.active && o.capturedBy === state.active);
    for (const { u, choices } of army) {
      if (busy.has(u.id)) continue;
      const ways = [...choices.values()].filter((c) => c.action.then === 'attack' && c.action.targetId === t.id && !taken.has(key(c.action.to.x, c.action.to.y)));
      if (!ways.length) continue;
      // (from beside him every tile may count, as each is at another side of him)
      ways.sort((a, b) => b.score - a.score);
      members.push({ u, view: views.get(u)!, alone: (given.has(u.id) ? sure(given.get(u.id)!) : 0) + (place && getsDown(state, u) ? KEPT_FREE : 0), ways: ways.slice(0, TILES), fresh: new Map() });
    }
    if (members.length < 2) return null;
    const openers = members.flatMap((m) => m.ways.map((c) => ({ m, c }))).sort((a, b) => sure(b.c) - b.m.alone - (sure(a.c) - a.m.alone));
    // the best ways to open, and the best from each side of him
    const sides = new Set<string>();
    const tried = openers.filter(({ c: { action: { to } } }, i) => {
      const side = manhattan(to, t) === 1 ? key(to.x, to.y) : 'far';
      const fresh = !sides.has(side);
      sides.add(side);
      return i < 2 || fresh;
    }).slice(0, OPENERS);
    let best: Group | null = null;
    for (const first of tried) {
      const g = playThrough(state, t, members, first);
      if (g && g.gain > WORTH_IT && (!best || g.gain > best.gain)) best = g;
    }
    return best;
  };
  const could = new Map(foes.map((t) => [t, found(t)]));
  for (;;) {
    let best: Group | null = null;
    for (const g of could.values()) if (g && (!best || g.gain > best.gain)) best = g;
    if (!best) return out;
    out.push(best);
    for (const { action } of best.steps) {
      busy.add(action.unitId);
      taken.add(key(action.to.x, action.to.y));
    }
    for (const [t, g] of could) {
      if (t.id === best.target) could.delete(t);
      else if (g?.steps.some(({ action }) => busy.has(action.unitId) || taken.has(key(action.to.x, action.to.y)))) could.set(t, found(t));
    }
  }
}

/** What is left for the others when these have their tiles. */
export function without(army: { u: Unit; choices: Choices }[], groups: Group[]): { u: Unit; choices: Choices }[] {
  const [busy, taken] = [new Set<string>(), new Set<string>()];
  for (const g of groups) for (const { action } of g.steps) {
    busy.add(action.unitId);
    taken.add(key(action.to.x, action.to.y));
  }
  return army.filter(({ u }) => !busy.has(u.id)).map(({ u, choices }) => ({ u, choices: new Map([...choices.values()].filter((c) => !taken.has(key(c.action.to.x, c.action.to.y))).map((c): [string, Candidate] => [choiceKey(c.action), c])) }));
}
