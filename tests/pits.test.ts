// Rifle pits: infantry that stays where it is for a turn digs them, and the tile has a star of cover more from then on.
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { packState, unpackState } from '../src/engine/keep';
import { computeDamage, coverAt, createGame, endTurn, pitAt } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { lossLine, starGoals } from '../src/engine/why';
import { doWork, WORK_HELP, WORK_LABEL, workOptions, worksStamp, workTiles } from '../src/engine/works';
import { WORKS } from '../src/replay';
import { BATTLES } from '@setting/scenario/index';
import { field, the, u } from './field';

/** Fields, woods (f), a road (=) and a hill (h) in the top row; the Confederates far to the right. */
const ground = (more = {}) => field(['.f=h....', '........', '........'], [u('a', 'union', 0, 0), u('w', 'union', 1, 0), u('r', 'union', 2, 0), u('h', 'union', 3, 0), u('horse', 'union', 0, 2, 'cavalry'), u('c', 'confederate', 7, 2)], more);
const digs = (s: GameState, id: string) => doWork(s, the(s, id), 'pit', the(s, id));
const offered = (s: GameState, id: string) => workOptions(s, the(s, id), the(s, id)).map((o) => o.kind);

describe('Dig rifle pits', () => {
  it('adds a star of cover where the infantry stands, takes its turn, and is written in the log', () => {
    const s = ground();
    expect(offered(s, 'a')).toEqual(['pit']);
    expect(coverAt(s, 0, 0)).toBe(1);
    expect(digs(s, 'a')).toMatchObject({ x: 0, y: 0, terrain: 'plain', was: 'plain', pit: true });
    expect(pitAt(s, 0, 0)).toBe(true);
    expect(coverAt(s, 0, 0)).toBe(2);
    expect(the(s, 'a')).toMatchObject({ acted: true, moved: true });
    expect(s.log).toContain('a digs rifle pits.');
    expect(s.terrain[0][0]).toBe('plain'); // the ground is what it was
  });

  it('can be done in woods and on a road, and not on a hill or where there are pits already', () => {
    const s = ground();
    for (const [id, x, before] of [['w', 1, 2], ['r', 2, 0]] as const) {
      expect(digs(s, id)).not.toBeNull();
      expect(coverAt(s, x, 0)).toBe(before + 1);
    }
    expect(offered(s, 'h')).toEqual([]);
    expect(digs(s, 'h')).toBeNull();
    endTurn(s);
    endTurn(s);
    expect(offered(s, 'a')).toEqual(['pit']);
    expect(offered(s, 'w')).toEqual([]); // woods with pits have 3 stars, and no tile has more
    digs(s, 'a');
    endTurn(s);
    endTurn(s);
    expect(offered(s, 'a')).toEqual([]);
  });

  it('is for infantry that has not moved, with no enemy next to it', () => {
    const s = ground();
    expect(offered(s, 'horse')).not.toContain('pit');
    the(s, 'a').moved = true;
    expect(offered(s, 'a')).toEqual([]);
    expect(workTiles(s, the(s, 'w'), { x: 1, y: 1 }, 'pit')).toEqual([]); // not after a march either
    const close = field(['...'], [u('a', 'union', 0, 0), u('c', 'confederate', 1, 0), u('wagon', 'confederate', 0, 0, 'wagon')].slice(0, 2));
    expect(offered(close, 'a')).toEqual([]);
  });

  it('protects whoever stands there, the enemy too', () => {
    const s = field(['...'], [u('a', 'union', 0, 0), u('c', 'confederate', 2, 0)]);
    const hit = () => computeDamage(s, the(s, 'c'), 100, the(s, 'a'), 100, 0);
    const before = hit();
    digs(s, 'a');
    expect(hit()).toBeLessThan(before);
    the(s, 'a').x = 1;
    expect(coverAt(s, 0, 0)).toBe(2);
    expect(coverAt(s, 1, 0)).toBe(1);
  });

  it('is kept in a saved battle, and redraws the map', () => {
    const s = ground();
    const stamp = worksStamp(s);
    digs(s, 'a');
    expect(worksStamp(s)).not.toBe(stamp);
    const again = ground();
    unpackState(again, packState(s));
    expect(coverAt(again, 0, 0)).toBe(2);
    expect(coverAt(again, 1, 0)).toBe(2);
  });

  it('gives way to earthworks, which infantry digs at Cold Harbor from turn 6', () => {
    const s = ground({ allDig: 1 });
    expect(offered(s, 'a')).toEqual(['dig']);
    const pits = ground();
    digs(pits, 'a');
    pits.scenario = { ...pits.scenario, allDig: 1 };
    the(pits, 'a').acted = the(pits, 'a').moved = false;
    doWork(pits, the(pits, 'a'), 'dig', the(pits, 'a'));
    expect(coverAt(pits, 0, 0)).toBe(3);
  });

  it('is not in the tutorial, has its label and help, and keeps its place in a replay', () => {
    const lesson = ground({ tutorial: { steps: [] } });
    expect(offered(lesson, 'a')).toEqual([]);
    expect(WORK_LABEL.pit).toBe('Dig rifle pits');
    expect(WORK_HELP.pit).toMatch(/1 star of cover more/);
    // a replay names work by its place in the list: the two of a siege came after it
    expect(WORKS.slice(-5)).toEqual(['pit', 'batter', 'land', 'relieve', 'give']);
  });
});

describe('rifle pits dug before the battle', () => {
  it('are there on turn 1, give their star, and are kept in a saved battle', () => {
    const s = ground({ pits: [[1, 0], [4, 1]] });
    expect(pitAt(s, 1, 0) && pitAt(s, 4, 1)).toBe(true);
    expect(pitAt(s, 0, 0)).toBe(false);
    expect(coverAt(s, 4, 1)).toBe(coverAt(s, 5, 1) + 1);
    // nobody digs a second time where they are
    expect(offered(s, 'w')).not.toContain('pit');
    const back = ground({ pits: [[1, 0], [4, 1]] });
    digs(s, 'a');
    unpackState(back, packState(s));
    expect(pitAt(back, 4, 1) && pitAt(back, 0, 0)).toBe(true);
    expect(back.works).toHaveLength(3);
  });

  it.each(BATTLES.filter((b) => b.pits).map((b) => [b.id, b] as const))('%s: on ground that can be dug, each once', (_, b) => {
    const s = createGame(b, 1);
    expect(new Set(b.pits!.map(([x, y]) => `${x},${y}`)).size).toBe(b.pits!.length);
    for (const [x, y] of b.pits!) {
      expect(['plain', 'woods', 'corn', 'stubble', 'road']).toContain(s.terrain[y][x]);
      expect(coverAt(s, x, y)).toBeGreaterThan(0);
    }
  });

  it('at Chancellorsville are under every unit General Lee has on the field, and under none of the Eleventh Corps', () => {
    const s = createGame(BATTLES.find((b) => b.id === 'chancellorsville-1863')!, 1);
    const lee = s.units.filter((x) => x.side === 'confederate' && x.id !== 'c_ga23' && x.id !== 'c_archer' && x.type !== 'ordnance');
    expect(lee.length).toBe(7);
    for (const x of lee) expect(pitAt(s, x.x, x.y)).toBe(true);
    for (const id of ['u_vongilsa', 'u_mclean', 'u_schimmel', 'u_krzy', 'u_buschbeck']) expect(pitAt(s, the(s, id).x, the(s, id).y)).toBe(false);
  });
});

describe('the computer', () => {
  /** The Union stands on the farm, which is its own to keep or the Confederates' to take, with the enemy 5 tiles off. */
  const wait = (holder: 'union' | 'confederate') =>
    field(['.......', '.......'], [u('a', 'union', 0, 1), u('c', 'confederate', 4, 0)], { turnLimitWinner: holder, objectives: [{ id: 'o', name: 'the farm', x: 0, y: 1, owner: holder, capturedBy: holder === 'union' ? 'confederate' : 'union' }] });

  it('digs rifle pits with infantry that holds its ground near the enemy', () => {
    const s = wait('union');
    expect(nextAIAction(s)).toMatchObject({ unitId: 'a', then: 'work', work: 'pit', at: { x: 0, y: 1 } });
  });

  it('does not dig on its way to an objective', () => {
    const s = wait('confederate');
    expect(nextAIAction(s)?.work).not.toBe('pit');
  });
});

describe('what the player is told', () => {
  it('says why a battle was lost', () => {
    expect(lossLine({ winner: 'union', reason: 'objective', detail: 'Henry House Hill has fallen.' }, 6, 0.2)).toBe('You lost on turn 6. Henry House Hill has fallen.');
    expect(lossLine({ winner: 'union', reason: 'rout', detail: 'The Confederate army breaks and flees the field.' }, 9, 0.2)).toBe('You lost on turn 9. The Confederate army breaks and flees the field. It was below 20% of its health.');
  });

  it('says what to keep for more stars', () => {
    expect(starGoals([50, 65])).toBe('\nYellow triangles: stars for winning\nShort one: win with 50% left for 2 stars\nTall one: win with 65% left for 3 stars');
  });
});

describe('Chancellorsville', () => {
  it('does not end with a broken Confederate army before Jackson has come', () => {
    const battle = BATTLES.find((b) => b.id === 'chancellorsville-1863')!;
    expect(battle.noRoutWhileWaiting).toEqual(['confederate']);
    const last = Math.max(...battle.reinforcements.filter((r) => r.side === 'confederate').map((r) => r.turn));
    expect(last).toBeGreaterThan(4);
    const s = createGame(battle, 1);
    for (const unit of s.units) if (unit.side === 'confederate') unit.hp = 1;
    endTurn(s);
    expect(s.result).toBeNull();
  });
});
