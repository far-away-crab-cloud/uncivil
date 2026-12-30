// Files that players have from older versions have to go on working. The ones in tests/old were written on the day in
// their name and must never be made anew: when the format changes, add a new one beside them.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readCampaigns } from '../src/campaign';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { unpackState } from '../src/engine/keep';
import { endTurn } from '../src/engine/rules';
import { aidFor } from '../src/engine/works';
import { medalCount, replaceMedals, starsFor } from '../src/medals';
import { battleAsSaved, endOf, Player, Recorder, type Replay } from '../src/replay';
import { readReplay, replayCode } from '../src/replays';
import { readSave } from '../src/saves';
import { findBattle } from '@setting/scenario/index';
import { randomBattle, randomBattleId } from '@setting/scenario/random';
import { TITLE } from '@setting/title';
import { notOurs } from '../src/war/title';
import { playOut, start } from './playOut';

const old = (name: string) => readFileSync(new URL(`./old/${name}`, import.meta.url), 'utf8');

describe('a replay from December 23, 2026', () => {
  it('still ends as the battle did', async () => {
    const r = await readReplay(old('replay-2026-12-23.json'));
    if (typeof r === 'string') throw new Error(r);
    const end = endOf(r)!;
    expect(r.result).not.toBeNull();
    expect([end.result, end.turn]).toEqual([r.result, r.turn]);
  });

  it('shows no stuns or fires, which came in the day after', async () => {
    const r = await readReplay(old('replay-2026-12-23.json'));
    if (typeof r === 'string') throw new Error(r);
    const since = (fires: boolean) => endOf({ ...r, fires })!.log.filter((l) => /, stunned| on fire!/.test(l)).length;
    expect(since(true)).toBeGreaterThan(0); // the battle has guns that would
    expect(since(false)).toBe(0);
    expect(endOf(r)!.log.some((l) => /, stunned| on fire!/.test(l))).toBe(false);
  });

  it('comes through a bug report as a code', async () => {
    const r = await readReplay(old('replay-2026-12-23.json'));
    if (typeof r === 'string') throw new Error(r);
    const code = (await replayCode(r))!;
    for (const text of [code, `It went wrong here:\n${code}`, `${code}\nThanks for looking!`, code.replace(/(.{80})/g, '$1\n')]) expect(await readReplay(text)).toEqual(r);
  });

  it('is told apart from a save, and turned away when damaged', async () => {
    expect(await readReplay(old('save-2026-12-23.json'))).toContain('saved game');
    expect(await readReplay(old('replay-2026-12-23.json').replace('"v":1', '"v":2'))).toContain('damaged');
    expect(await readReplay('hello')).toBe(notOurs(TITLE, 'replay'));
  });
});

describe('a replay from before cover blocked a shot', () => {
  /** How many of its steps go otherwise today, and have to be put right. */
  const drift = (r: Replay) => {
    const p = new Player(r);
    const s = p.begin()!;
    while (p.next) {
      const { next, action } = p;
      if (next === 'e') p.run(s, 'e', () => endTurn(s));
      else p.run(s, 'a', () => performAction(s, action!));
    }
    return p.drifted;
  };

  it('goes as it did then, with units firing back over cover', () => {
    // a battle by the rules of then: with many guns, and cover in their way
    const s = start({ ...findBattle('port-hudson-1863')!, fireRules: 0, oldReply: true, oldNerve: true, oldLead: true, oldRout: true, oldFront: true, oldHits: true, oldAid: true, oldWire: true, oldShower: true, oldBlaze: true, oldBreak: true, oldWipe: true, oldWalls: true, oldRide: true, oldTend: true, oldPivot: true, oldCharge: true, oldFall: true, oldCover: true, oldPower: true, oldGive: true, noFalls: true, oldPace: true }, 'standard', 1, false);
    const recorder = new Recorder(s, { battle: 'port-hudson-1863', mode: 'watch', annihilation: false, advanced: s.scenario.advanced!, build: 'test' });
    playOut(s, recorder);
    const now = recorder.finish(s.result, 1);
    expect(now.fires).toBe(6); // marked as by the rules since then
    const { fires: _, ...then } = now;
    expect(drift(now)).toBeGreaterThan(0); // by today's rules it goes otherwise
    expect(drift(then)).toBe(0);
  });
});

describe('a replay from before night fell', () => {
  it('stays light', () => {
    const id = 'franklin-1864';
    const s = start(findBattle(id)!, 'standard', 1);
    const r = new Recorder(s, { battle: id, mode: 'watch', annihilation: false, advanced: s.scenario.advanced!, build: 'test' }).finish(null, 1);
    expect(new Player(r).begin()!.scenario.nights).toEqual(findBattle(id)!.nights);
    expect(new Player({ ...r, fires: 3 }).begin()!.scenario.nights).toBeUndefined();
  });

  it('has the nights of 0.3.6, if it is from then', () => {
    const id = 'atlanta-1864';
    const s = start(findBattle(id)!, 'standard', 1);
    const r = new Recorder(s, { battle: id, mode: 'watch', annihilation: false, advanced: s.scenario.advanced!, build: 'test' }).finish(null, 1);
    expect(new Player(r).begin()!.scenario.nights).toEqual([14, 15, 16]);
    expect(new Player({ ...r, fires: 4 }).begin()!.scenario.nights).toEqual([14]);
    const n = Array.from({ length: 100 }, (_, i) => i + 1).find((x) => randomBattle(x).nights)!;
    const random = new Recorder(start(randomBattle(n), 'standard', 1), { battle: randomBattleId(n), mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
    expect(new Player(random).begin()!.scenario.nights).toEqual(randomBattle(n).nights);
    expect(new Player({ ...random, fires: 4 }).begin()!.scenario.nights).toBeUndefined();
  });
});

describe('a replay from before the weather changed', () => {
  const record = (id: string) => new Recorder(start(findBattle(id)!, 'standard', 1), { battle: id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);

  it('has the bridges at Fredericksburg built, and everybody over the river, when it began on December 13', () => {
    const [then, now] = [12, 13].map((fires) => new Player({ ...record('fredericksburg-1862'), fires: fires as Replay['fires'] }).begin()!.scenario);
    expect([then.bridgeSite, then.nights, then.reinforcements.map((w) => w.turn)]).toEqual([undefined, [14], [5, 7]]);
    expect([now.bridgeSite!.length, now.nights, now.reinforcements.map((w) => w.turn)]).toEqual([4, [1, 18], [4, 9, 11]]);
  });

  it('has Kirby Smith come in from the edge of the map at First Bull Run, before there was a train', () => {
    const smith = [11, 12].map((fires) => new Player({ ...record('bull-run-1861'), fires: fires as Replay['fires'] }).begin()!.scenario).map((b) => [b.trains?.length, ...b.reinforcements.filter((w) => w.units[0].id === 'c_smith').map((w) => [w.turn, w.units[0].x, w.units[0].y])]);
    expect(smith).toEqual([[undefined, [5, 0, 13]], [2, [6, 8, 12]]]);
  });

  it('fires back by the rule as it was, once a turn, when it is from before firing back took nerve', () => {
    const [then, now] = [26, 27].map((fires) => new Player({ ...record('bull-run-1861'), fires: fires as Replay['fires'] }).begin()!.scenario);
    expect([then.oldReply, now.oldReply]).toEqual([true, undefined]);
  });

  it('has no cover that steadies, no falling back through a friend and no turn of grace for a place, when it is from before those', () => {
    const [then, now] = [27, 28].map((fires) => new Player({ ...record('bull-run-1861'), fires: fires as Replay['fires'] }).begin()!.scenario);
    expect([then.oldNerve, now.oldNerve]).toEqual([true, undefined]);
  });

  it('lets anyone attack a unit in the turn it was routed, when it is from before it got away', () => {
    const [then, now] = [37, 38].map((fires) => new Player({ ...record('bull-run-1861'), fires: fires as Replay['fires'] }).begin()!.scenario);
    expect([then.oldRout, now.oldRout]).toEqual([true, undefined]);
  });

  it('leaves a unit standing as it stood when it is attacked, when it is from before it turned to face the first attack', () => {
    const [then, now] = [38, 39].map((fires) => new Player({ ...record('bull-run-1861'), fires: fires as Replay['fires'] }).begin()!.scenario);
    expect([then.oldFront, now.oldFront]).toEqual([true, undefined]);
  });

  it('has none, and one of today has the same as the battle', () => {
    for (const id of ['atlanta-1864', randomBattleId(3)]) {
      const r = record(id);
      expect(r.fires).toBe(59);
      expect(new Player(r).begin()!.sky).toEqual(start(findBattle(id)!, 'standard', 1).sky);
      expect(new Player({ ...r, fires: 6 }).begin()!.sky).toBeUndefined();
    }
  });

  it('rains all day in the random battles where it did', () => {
    const wet = Array.from({ length: 300 }, (_, i) => new Player({ ...record(randomBattleId(i + 1)), fires: 6 }).begin()!.scenario).filter((b) => b.storm);
    expect(wet.length).toBeGreaterThan(20);
    for (const b of wet) expect([b.storm, b.startFires, b.dryWoods, b.snow || false]).toEqual([{ from: 1, cut: 0.2 }, undefined, undefined, false]);
  });
});

describe('a replay from before ambulances had supplies by the size of their army', () => {
  it('has them give back 1 health at a time', () => {
    const id = 'gettysburg-1863';
    const r = new Recorder(start(findBattle(id)!, 'standard', 1), { battle: id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
    const gives = (fires: Replay['fires']) => {
      const s = new Player({ ...r, fires }).begin()!;
      const v = s.units.find((u) => u.type === 'infantry')!;
      v.hp = v.start! - 30;
      return aidFor(s, { ...v, type: 'ambulance' }, v);
    };
    expect([gives(7), gives(8)]).toEqual([10, 20]);
  });
});

describe('a replay from before stumps and wire made men easier to hit', () => {
  it('has wire that only slows them', () => {
    const id = 'fort-sanders-1863';
    const r = new Recorder(start(findBattle(id)!, 'standard', 1), { battle: id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
    expect([8, 9].map((fires) => new Player({ ...r, fires: fires as Replay['fires'] }).begin()!.scenario.oldWire)).toEqual([true, undefined]);
    expect([9, 10].map((fires) => new Player({ ...r, fires: fires as Replay['fires'] }).begin()!.scenario.oldShower)).toEqual([true, undefined]);
    expect([10, 11].map((fires) => new Player({ ...r, fires: fires as Replay['fires'] }).begin()!.scenario.oldBlaze)).toEqual([true, undefined]);
  });
});

describe('a replay of a random battle from before there was weather', () => {
  it('has none', () => {
    const seed = Array.from({ length: 100 }, (_, i) => i + 1).find((n) => randomBattle(n).dryWoods)!;
    const id = randomBattleId(seed);
    const s = start(findBattle(id)!, 'standard', 1);
    const r = new Recorder(s, { battle: id, mode: 'watch', annihilation: false, advanced: s.scenario.advanced!, build: 'test' }).finish(null, 1);
    expect(new Player(r).begin()!.scenario.dryWoods).toBe(true);
    expect(new Player({ ...r, fires: 2 }).begin()!.scenario.dryWoods).toBeUndefined();
  });
});

describe('a save from December 23, 2026', () => {
  const read = () => {
    const f = readSave(old('save-2026-12-23.json'));
    if (typeof f === 'string') throw new Error(f);
    return f;
  };

  it('still has its campaign and medals', () => {
    const f = read();
    const { all, current } = readCampaigns(f.campaign);
    expect(current).toBe('potomac-1');
    expect(Object.keys(all['potomac-1'].results)).toEqual(['fort-sumter-1861', 'bull-run-1861']);
    replaceMedals({ medals: f.medals, honors: f.honors });
    expect([medalCount(), starsFor('fort-sumter-1861', 'union')]).toEqual([1, 3]);
  });

  it('still has its battle, which can be fought to the end', () => {
    const { battle } = read();
    // it goes on as the battle was then: at Seven Pines the one objective was Savage's Station, and three brigades were not in it
    const then = battleAsSaved(findBattle(battle!.battle)!, battle!);
    expect(then.objectives.map((o) => o.id)).toEqual(['savage']);
    expect(then.reinforcements.flatMap((r) => r.units).filter((u) => ['c_hood', 'c_pryor', 'c_colston'].includes(u.id))).toEqual([]);
    const s = start(then, 'standard', 1);
    unpackState(s, battle!.state);
    expect(s.turn).toBe(battle!.state.turn);
    for (let i = 0; !s.result && i < 5000; i++) {
      const a = nextAIAction(s);
      if (a) expect(performAction(s, a).ok).toBe(true);
      else endTurn(s);
    }
    expect(s.result).not.toBeNull();
  });
});

it('a battle saved before its ground had cliffs goes on without them', () => {
  const now = findBattle('malvern-hill-1862')!;
  const map = now.map.map((row) => row.replaceAll('R', 'h'));
  expect(map).not.toEqual(now.map);
  const s = start(now, 'standard', 1);
  const { replay } = new Recorder(s, { battle: now.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' });
  expect(battleAsSaved(now, { state: {}, replay }).map).toEqual(now.map);
  expect(battleAsSaved(now, { state: {}, replay: { ...replay, map } }).map).toEqual(map);
  // a map that is not one is not taken
  expect(battleAsSaved(now, { state: {}, replay: { ...replay, map: ['..'] } }).map).toEqual(now.map);
});
