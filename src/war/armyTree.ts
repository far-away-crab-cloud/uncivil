// Both armies as a tree, for the Units tab: every commander, by rank, over the units that are his.

import { displayHp, dueTurn, hasRule, isSecret } from '../engine/rules';
import { standsFirm } from '../engine/bonus';
import { FIRM, nerveReplies } from '../engine/morale';
import type { Character, GameState, Side, UnitSpec } from '../engine/types';
import type { VeteranNews } from '../campaign';
import { menSaid } from './men';
import { lineageOf, QUALITY_MOST, qualityAtFirst, qualityName, qualityOf, qualityWith, stepGives } from '../engine/veterans';
import { whyUnder } from '../ui/unitRow';
import { COMMANDS, everyUnit, leaderOf, type Command } from './command';
import { personOf } from '@setting/scenario/leaders';
import { personNamed } from '@setting/scenario/people';

export type TreeRow =
  | { kind: 'command'; depth: number; name: string; post: string; stars: number; person: Character; command: Command | null }
  | {
      kind: 'unit';
      depth: number;
      unit: UnitSpec;
      /** Their face, if whoever leads it is on the People screen. */
      person: Character | null;
      /** "6/10", "Turn 5", "Destroyed" or "Got away"; after the battle "40% left", "Eliminated", "Got away" or "Never arrived". */
      state: string;
      /** On the field, still to come (or never came), or lost. */
      fate: 'here' | 'coming' | 'lost' | 'away';
      /** How good it is for its kind, from -3 to 3 (veterans.ts). */
      veteran: number;
      /** What is special about it: why it is below full strength, or that it stands firm. */
      notes: string[];
      /** How many men it really had, about: "(approx 1,100 men)"; after the battle "(approx 550 of 1,100 men)", by the health it lost. */
      men: string;
      /** The step up that it earned in this battle of a campaign, or that what it had earned is lost. */
      news: { text: string; good: boolean } | null;
    };

/** One side's units under their commanders, whoever has the higher rank first. A commander's own units come before those of the officers under them. `ended`: the battle is over, so each unit says how it came out of it, and here is what it did to the veterans. `reader`: the side whose player reads it, who is not told of what is secret. */
export function armyTree(state: GameState, side: Side, ended: VeteranNews[] | null = null, reader: Side | null = null): TreeRow[] {
  const sc = state.scenario;
  const comes = new Map<string, number>();
  const known = sc.reinforcements.filter((r) => !isSecret(state, r, reader));
  for (const r of known) for (const u of r.units) comes.set(u.id, dueTurn(state, r));
  const specs = [...sc.units, ...known.flatMap((r) => r.units)].filter((u) => u.side === side);
  // and what a campaign has sent, which is in no list but the field's
  for (const u of state.units) if (u.side === side && !specs.some((s) => s.id === u.id)) specs.push(u);
  const left = new Map(specs.map((u) => [u.id, u]));

  const rows: TreeRow[] = [];
  const addUnit = (u: UnitSpec, depth: number) => {
    left.delete(u.id);
    const live = state.units.find((v) => v.id === u.id);
    const due = comes.get(u.id) ?? 0;
    const waits = !live && !state.escaped.includes(u.id) && (due > state.turn || (due === state.turn && state.active !== side));
    const fate = live ? 'here' : state.escaped.includes(u.id) ? 'away' : waits ? 'coming' : 'lost';
    // of what it started with, and never 0% for a unit that is still there
    const share = live ? Math.max(1, Math.round((100 * live.hp) / (live.start ?? 100))) : 0;
    const health = {
      here: ended ? `${share}% left` : live && `${displayHp(live)}/10`,
      away: 'Got away',
      coming: ended ? 'Never arrived' : due === Infinity ? 'By boat' : `Turn ${due}`,
      lost: ended ? 'Eliminated' : 'Destroyed',
    }[fate] as string;
    const men = menSaid(sc.id, u, !ended || fate === 'coming' || fate === 'away' ? undefined : live ? live.hp / (live.start ?? 100) : 0);
    const notes: string[] = [];
    const under = whyUnder(state, live ?? { start: u.hp, under: u.under, type: u.type, side });
    if (under) notes.push(under);
    if (live && hasRule(state, 'reprisal') && standsFirm(state, live)) notes.push(!nerveReplies(state) ? 'Stands firm: fires back at all' : state.scenario.oldLead ? `Stands firm: +${FIRM} Nerve` : 'Stands firm');
    const now = live ? qualityOf(live) : qualityWith(sc, u);
    const change = fate === 'coming' ? undefined : ended?.find((v) => v.lineage === lineageOf(u));
    const next = change ? Math.min(QUALITY_MOST, qualityAtFirst(sc, u) + change.stars) : now;
    const news = !change ? null : change.stars ? { text: `Quality up to ${qualityName(next)}: ${stepGives(next)}`, good: true } : { text: 'What it had earned in the campaign is lost', good: false };
    rows.push({ kind: 'unit', depth, unit: u, person: personNamed(sc, side, u.leader)?.character ?? null, state: health, fate, veteran: next, notes, news, men });
  };
  const walk = (list: Command[], depth: number) => {
    // sort keeps those of one rank in the order of the battle's list
    for (const c of [...list].sort((a, b) => b.stars - a.stars)) {
      if (!everyUnit(c).some((id) => left.has(id))) continue;
      const leader = leaderOf(state, c);
      const person = personOf(sc.id, side, leader);
      rows.push({ kind: 'command', depth, name: person?.name ?? leader, post: c.name, stars: c.stars, person: person ?? { id: '', name: leader, title: '', side }, command: c });
      for (const id of c.units) if (left.has(id)) addUnit(left.get(id)!, depth + 1);
      walk(c.under, depth + 1);
    }
  };
  walk(COMMANDS[sc.id] ?? [], 0);
  // where nobody's commands are written down, the general of the side has them all
  if (!rows.length) for (const c of sc.characters.filter((p) => p.side === side)) rows.push({ kind: 'command', depth: 0, name: c.name, post: c.title, stars: 0, person: c, command: null });
  const loose = [...left.values()];
  const under = rows.length ? 1 : 0;
  for (const u of loose) addUnit(u, under);
  return rows;
}
