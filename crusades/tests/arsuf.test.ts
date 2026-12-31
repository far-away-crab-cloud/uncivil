// Arsuf, and what every battle of the Crusades has to have: a map that fits, units on ground they can stand on, somebody over each of
// them, pictures for everybody, and a computer that can fight it to its end from both sides.

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { TERRAIN } from '@core/engine/data';
import { ADVANCED_RULES, createGame, endTurn, holdsAll, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { enterEra } from '@core/engine/sides';
import type { Scenario } from '@core/engine/types';
import { parseAbc } from '@core/audio/abc';
import { everyUnit } from '@core/war/command';
import { linksIn } from '@core/war/placeNames';
import { tryBattle } from '../../tests/playOut';
import * as tunes from '../src/audio/tunes';
import { crabPerformance } from '../src/audio/crabTune';
import { ARSUF } from '../src/scenario/arsuf';
import { COMMANDS } from '../src/scenario/chains';
import { BATTLES, CAMPAIGN_STORY } from '../src/scenario/index';
import { QUALITY } from '../src/scenario/knownBrigades';
import { MEN_IN } from '../src/scenario/menCounts';
import { GOALS } from '../src/scenario/medalGoals';
import { PAPERS } from '../src/scenario/papers';
import { PAPER_FILES } from '../src/scenario/paperFiles';
import { everyone } from '../src/scenario/people';
import { everyPlace, faceOf } from '../src/scenario/places';
import { REAL } from '../src/scenario/realLosses';
import { STORIES } from '../src/scenario/stories';
import { BATTLE_PLACES } from '../src/scenario/where';
import { PEOPLES, SET_SHEET } from '../src/ui/armySets';
import { SHEETS } from '../src/ui/portraitSheets';
import { HITS, UNIT_STATS, type UnitType } from '../src/units';
import { conditions } from '@core/war/conditions';

const all = (sc: Scenario) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
/** What is said in an event, where it does not depend on the battle. */
const said = (e: Scenario['events'][number]) => (typeof e.lines === 'function' ? [] : e.lines);
const twice = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i);
const rules = { usual: [...STANDARD_RULES], 'every rule': ADVANCED_RULES.map((r) => r.id) };

describe.each(BATTLES.map((b) => [b.title, b] as const))('%s', (_, sc) => {
  it('has a map that fits the board, with every unit on a tile of its own that it can stand on', () => {
    const ground = parseMap(sc);
    expect([sc.width <= 22, sc.height <= 15]).toEqual([true, true]);
    expect(twice(sc.units.map((u) => `${u.x},${u.y}`))).toEqual([]);
    expect(all(sc).filter((u) => !isFinite(TERRAIN[ground[u.y][u.x]].cost[u.type])).map((u) => u.id)).toEqual([]);
    for (const o of sc.objectives) expect(sc.map[o.y][o.x], o.name).toBe('*');
  });

  it('knows everybody and everything it names', () => {
    const ids = all(sc).map((u) => u.id);
    expect(twice([...ids, ...sc.events.map((e) => e.id), ...sc.characters.map((c) => c.id)])).toEqual([]);
    expect([...ids].sort()).toEqual(COMMANDS[sc.id].flatMap(everyUnit).sort());
    expect(sc.characters.flatMap((c) => c.units ?? []).filter((u) => !ids.includes(u))).toEqual([]);
    expect(Object.keys(MEN_IN[sc.id] ? Object.fromEntries(MEN_IN[sc.id]) : {}).sort()).toEqual([...ids].sort());
    const faces = SHEETS.flatMap((s) => s.who);
    const speak = [...sc.events.flatMap(said), ...([sc.outro.crusader, sc.outro.ayyubid].flatMap((o) => (typeof o === "function" ? [] : o)))];
    for (const l of speak) for (const who of [l.speaker, l.to].filter(Boolean)) expect(sc.characters.map((c) => c.id), who).toContain(who);
    for (const l of speak) for (const u of l.units ?? []) expect(ids).toContain(u);
    for (const c of sc.characters.filter((x) => x.side !== 'neutral')) expect(faces, c.id).toContain(c.id);
  });

  it('has what is told before it, after it and about it', () => {
    for (const has of [CAMPAIGN_STORY, GOALS, PAPERS, REAL, BATTLE_PLACES]) expect(has[sc.id]).toBeDefined();
    for (const p of Object.values(PAPERS[sc.id].pictures)) if (p) expect(existsSync(`crusades/src/assets/papers/${p.file}.jpg`) && p.file in PAPER_FILES, p.file).toBe(true);
    expect(existsSync(`crusades/src/assets/places/${faceOf(sc.id)!.id}.png`)).toBe(true);
    const labels = sc.labels!.map((l) => l.text);
    for (const p of everyPlace()) for (const l of p.battles.find((b) => b.id === sc.id)?.labels ?? []) expect(labels, p.name).toContain(l);
    const texts = [sc.blurb, ...sc.briefing.crusader, ...sc.briefing.ayyubid, ...sc.events.flatMap((e) => said(e).map((l) => l.text))];
    for (const text of texts) for (const link of linksIn(text, sc)) expect(link.who, text).toBeDefined();
  });

  it.each(Object.entries(rules))('is fought to its end by the computer: %s', (_name, advanced) => {
    enterEra(sc.firstSide);
    const s = createGame({ ...sc, advanced }, 1191);
    let orders = 0;
    while (!s.result && s.turn < 40) {
      for (let a = nextAIAction(s); a && !s.result; a = nextAIAction(s)) {
        performAction(s, a);
        orders++;
      }
      if (!s.result) endTurn(s);
    }
    expect(s.result).toBeTruthy();
    expect(orders).toBeGreaterThan(50);
  });
  it('is played by the computer without anything impossible', () => tryBattle(sc, 'the usual rules' as never, 1191));
});

describe('Arsuf', () => {
  const held = (s: ReturnType<typeof createGame>, id: string, owner: string) => Object.assign(s.objectives.find((o) => o.id === id)!, { owner, capturePoints: 0 });

  it('is won by the Crusaders with Arsuf and the hillock, and not with one of them', () => {
    const s = createGame(ARSUF, 1);
    held(s, 'arsuf', 'crusader');
    expect(holdsAll(s)).toBeNull();
    held(s, 'hillock', 'crusader');
    expect(holdsAll(s)).toBe('crusader');
  });

  it('is lost by them with the baggage', () => {
    const s = createGame(ARSUF, 1);
    held(s, 'baggage', 'ayyubid');
    expect(holdsAll(s)).toBe('ayyubid');
  });

  it('has knights behind a wall of men on foot', () => {
    for (let y = 2; y <= 10; y++) expect(ARSUF.units.some((u) => u.x === 5 && u.y === y && !UNIT_STATS[u.type as UnitType].can?.includes('horses')), `row ${y}`).toBe(true);
  });
});

/** Two units alone on a plain, seven tiles apart. */
function duel(kind: UnitType, foe: UnitType) {
  const s = createGame(ARSUF, 1);
  s.terrain = s.terrain.map((row) => row.map(() => 'plain' as const));
  const [a, d] = [s.units.find((u) => u.side === 'ayyubid')!, s.units.find((u) => u.side === 'crusader')!];
  Object.assign(a, { type: kind, x: 12, y: 7, facing: 'w', leader: '', name: 'Riders' });
  Object.assign(d, { type: foe, x: 7, y: 7, facing: 'e', leader: '', name: 'Foot' });
  s.units = [a, d];
  s.active = 'ayyubid';
  s.fielded = { crusader: 100, ayyubid: 100 };
  return { s, a, d };
}

describe('whoever rides up, shoots and rides back', () => {
  it('is where they started after an attack from 2 tiles away', () => {
    const { s, a, d } = duel('mountedbow', 'spearman');
    const { attack } = performAction(s, { unitId: a.id, to: { x: 9, y: 7 }, then: 'attack', targetId: d.id });
    expect(attack?.rode).toEqual({ from: { x: 9, y: 7 }, to: { x: 12, y: 7 } });
    expect([a.x, a.y, d.hp < 100, a.hp]).toEqual([12, 7, true, 100]);
  });

  it('stays after a longer ride, or beside the enemy', () => {
    for (const [from, to] of [[13, 9], [11, 8]]) {
      const { s, a, d } = duel('mountedbow', 'spearman');
      a.x = from;
      performAction(s, { unitId: a.id, to: { x: to, y: 7 }, then: 'attack', targetId: d.id });
      expect(a.x, `${from} to ${to}`).toBe(to);
    }
  });

  it('is only the mounted bowmen', () => {
    const { s, a, d } = duel('mamluk', 'spearman');
    performAction(s, { unitId: a.id, to: { x: 9, y: 7 }, then: 'attack', targetId: d.id });
    expect(a.x).toBe(9);
  });
});

describe('the people, units and tunes', () => {
  it('have a story each, and a place on the sheets', () => {
    for (const p of everyone()) if (!['old-sergeant', 'arbalester', 'washerwoman', 'drummer-on-camel', 'turkoman-chief', 'bedouin-scout', 'archer-captain', 'water-carrier', 'baker', 'miner', 'genoese'].includes(p.character.id)) expect(STORIES[p.character.id], p.character.id).toBeDefined();
    expect(SET_SHEET.peoples).toEqual(PEOPLES);
    for (const t of Object.keys(UNIT_STATS) as UnitType[]) expect(SET_SHEET.column(t as never), t).toBeGreaterThanOrEqual(0);
  });

  it('are in some battle, those known to be better or worse than others', () => {
    const named = BATTLES.flatMap((b) => all(b).map((u) => `${u.side}:${u.name}`));
    for (const known of Object.keys(QUALITY)) expect(named, known).toContain(known);
  });

  it('has knights whose charge is the hardest, and brothers who hold', () => {
    for (const t of ['mamluk', 'raider'] as const) expect(HITS.knight.charge!, t).toBeGreaterThan(HITS[t].charge!);
    expect(UNIT_STATS.brother.nerve).toBeGreaterThan(UNIT_STATS.knight.nerve);
  });

  const played = [tunes.TITLE_TUNE, ...tunes.MENU_TUNES, tunes.CAMPAIGN_TUNE, ...tunes.CAMPAIGN_TUNES, tunes.IDLE_TUNE, tunes.DEFEAT_TUNE, tunes.COSTLY_TUNE, ...tunes.MARCHES];
  it.each(played.map((t) => [t.title, t] as const))('%s: every bar is full', (_, t) => {
    const lines = t.abc.split('\n').map((l) => l.trim());
    const head = lines.filter((l) => /^[A-Z]:/.test(l)).join('\n');
    const m = parseAbc(t.abc);
    const beats = (m.meter.num * 4) / m.meter.den;
    const bars = lines.filter((l) => !/^[A-Z]:/.test(l)).join('').split(/\|:|:\||\|/).filter((b) => b.trim());
    expect(bars.slice(m.pickup ? 1 : 0, m.pickup ? -1 : undefined).filter((b) => Math.abs(parseAbc(`${head}\n${b}`).length - beats) > 1e-6)).toEqual([]);
  });

  it('has a boss tune for the crab that fits its length', () => {
    const { cues, length } = crabPerformance();
    expect(cues.length).toBeGreaterThan(300);
    expect(cues.every((c, i) => c.at < length && (!i || c.at >= cues[i - 1].at))).toBe(true);
  });
});

it('says that the woods are dry, and not that they can burn: nobody here has powder', () => {
  expect(conditions(ARSUF)).toContain('The woods are dry.');
  expect(conditions(ARSUF)).not.toContain('fire');
});
