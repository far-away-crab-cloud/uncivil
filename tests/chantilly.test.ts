// Chantilly: a Union regiment is smaller than the Confederate brigades it fights, and its card says so.
import { describe, expect, it } from 'vitest';
import { createGame, STANDARD_RULES } from '../src/engine/rules';
import { Player, Recorder, type Replay } from '../src/replay';
import { findBattle } from '@setting/scenario/index';
import { start } from './playOut';

const battle = findBattle('chantilly-1862')!;
const all = (sc = battle) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
const foot = (sc = battle) => all(sc).filter((u) => u.side === 'union' && u.type === 'infantry');

describe('Chantilly', () => {
  it('starts every Union regiment at 70 health with the reason on its card, and the two brigades at full health', () => {
    const regiments = foot().filter((u) => u.hp === 70);
    expect(regiments.length).toBe(13);
    expect(new Set(regiments.map((u) => u.under))).toEqual(new Set(['a regiment, not a brigade', 'two small regiments']));
    expect(regiments.filter((u) => u.under === 'two small regiments').map((u) => u.name)).toEqual(['38th and 101st New York', '3rd and 4th Maine']);
    expect(foot().filter((u) => u.hp === undefined).map((u) => u.name)).toEqual(["Robinson's Brigade", "Poe's Brigade"]);
  });

  it('leaves the Confederates with the more health on the map at the start, as they had the more men', () => {
    const s = createGame({ ...battle, advanced: [...STANDARD_RULES] }, 1);
    const health = (side: string) => s.units.filter((u) => u.side === side).reduce((a, u) => a + u.hp, 0);
    expect(health('confederate')).toBeGreaterThan(health('union'));
    expect(s.units.find((u) => u.id === 'u_79ny')!.hp).toBe(70);
  });
});

describe('a replay of Chantilly from before level 35', () => {
  const record = new Recorder(start(battle, 'standard', 1), { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (fires: number) => new Player({ ...record, fires: fires as Replay['fires'] }).begin()!.scenario;

  it('is played with every regiment at full health', () => {
    expect(foot(then(34)).map((u) => [u.hp, u.under]).every(([hp, under]) => hp === undefined && under === undefined)).toBe(true);
    expect(foot(then(35)).filter((u) => u.hp === 70).length).toBe(13);
  });
});
