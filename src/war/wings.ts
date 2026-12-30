// The Units screen of a war whose armies have wings and units and nothing in between: every army, wing and unit of its battles, built
// from the chains of command. A war gives its battles and its commands (scenario/orderOfBattle.ts of its tree).
import type { Scenario, Side, UnitSpec } from '../engine/types';
import type { Command } from './commandShape';
import { eraOf } from './eras';
import { menOf } from './men';

export const LEVELS = ['Armies', 'Wings', 'Units'] as const;
export type Level = (typeof LEVELS)[number];

export interface Outing {
  battle: Scenario;
  leader: string;
  units: UnitSpec[];
}
export interface Post {
  formation: Formation;
  battle: Scenario;
  leader: string;
  units: UnitSpec[];
  under: Post[];
}
export interface Formation {
  key: string;
  side: Side;
  level: Level;
  name: string;
  full: string;
  army: string;
  outings: Outing[];
  under: Formation[];
  unit: UnitSpec | null;
}
export interface Day {
  battle: Scenario;
  leader: string;
  away: boolean;
  units: UnitSpec[];
  under: Post[];
}
export interface Strength {
  battle: Scenario;
  men: number;
  rough: boolean;
  known: number;
  of: number;
}

/** `battles` is asked when it is needed: a war's list of battles and its armies are loaded in no order. */
export function wingsOf(battles: () => Scenario[], commands: Record<string, Command[]>) {
  const levelOfUnit = (_u: Pick<UnitSpec, 'type' | 'name'>): Level => 'Units';

  let all: Formation[] | null = null;
  const posts = new Map<Scenario, Post[]>();

  /** Every formation, the armies first. */
  function formations(): Formation[] {
    if (all) return all;
    const made = new Map<string, Formation>();
    const get = (key: string, f: Omit<Formation, 'key' | 'outings' | 'under'>): Formation => {
      if (!made.has(key)) made.set(key, { key, outings: [], under: [], ...f });
      return made.get(key)!;
    };
    for (const battle of battles()) {
      const specs = new Map([...battle.units, ...battle.reinforcements.flatMap((r) => r.units)].map((u) => [u.id, u]));
      const walk = (c: Command, side: Side, army: string): Post => {
        const level: Level = c.stars === 4 ? 'Armies' : 'Wings';
        const f = get(`${side}:${army}:${c.name}`, { side, level, name: c.name, full: level === 'Armies' ? c.name : `${c.name}, ${army}`, army, unit: null });
        const own = c.units.flatMap((id) => specs.get(id) ?? []);
        const below = c.under.map((u) => walk(u, side, army));
        const single = own.map((u): Post => {
          const uf = get(`${side}:${eraOf(battle.id)}:unit:${u.name}`, { side, level: 'Units', name: u.name, full: u.name, army, unit: u });
          uf.outings.push({ battle, leader: u.leader, units: [u] });
          if (!f.under.includes(uf)) f.under.push(uf);
          return { formation: uf, battle, leader: u.leader, units: [u], under: [] };
        });
        for (const b of below) if (!f.under.includes(b.formation)) f.under.push(b.formation);
        const units = [...own, ...below.flatMap((b) => b.units)];
        f.outings.push({ battle, leader: c.leader, units });
        return { formation: f, battle, leader: c.leader, units, under: [...below, ...single] };
      };
      posts.set(battle, (commands[battle.id] ?? []).map((c) => walk(c, specs.get([...c.units, ...c.under.flatMap((u) => u.units)][0])?.side ?? battle.firstSide, c.name)));
    }
    return (all = [...made.values()].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)));
  }

  /** An army at each of its battles. */
  function daysOf(army: Formation): Day[] {
    formations();
    return [...posts].flatMap(([battle, roots]) => roots.filter((p) => p.formation === army).map((p): Day => ({ battle, leader: p.leader, away: false, units: p.units, under: p.under })));
  }

  /** Whether it stood under no army at some battle. Nothing does here. */
  const aloneIn = (_f: Formation): boolean => false;

  const ofLevel = (level: Level, side: Side | null): Formation[] => formations().filter((f) => f.level === level && (!side || f.side === side));

  const below = (f: Formation): Formation[] => f.under;

  function strengthOf(f: Formation): Strength | null {
    for (const { battle, units } of f.outings) {
      const counts = units.flatMap((u) => menOf(battle.id, u) ?? []);
      if (counts.length) return { battle, men: counts.reduce((a, b) => a + b.men, 0), rough: counts.some((c) => c.rough), known: counts.length, of: units.length };
    }
    return null;
  }

  const leadersOf = (f: Formation): { name: string; battle: Scenario }[] => f.outings.flatMap((o, i) => (f.outings.findIndex((p) => p.leader === o.leader) === i ? [{ name: o.leader, battle: o.battle }] : []));

  return { levelOfUnit, formations, daysOf, aloneIn, ofLevel, below, strengthOf, leadersOf };
}
