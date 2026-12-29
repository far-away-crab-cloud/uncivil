// A commander counts for the Nerve of the units they lead, while they are on the field; and those who follow an army have a Nerve too.
import { describe, expect, it } from 'vitest';
import { LEAD, leadOf, leadOfCharacter, surname } from '../src/engine/bonus';
import { leadNews, moraleMods, moraleNeeds, nerveOf } from '../src/engine/morale';
import { workTiles } from '../src/engine/works';
import { besideOrdnance } from '../src/engine/ammo';
import type { Character, Scenario } from '../src/engine/types';
import { unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';

const RULE: Partial<Scenario> = { advanced: ['morale', 'facing', 'reprisal'] };
const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const who = (id: string, name: string, units: string[], more: Partial<Character> = {}): Character => ({ id, name, title: 'Maj. Gen.', side: 'union', units, ...more });
const make = (people: Character[], more: Partial<Scenario> = {}) =>
  field(open(9), [u('a', 'union', 2, 1), u('b', 'union', 6, 1), u('d', 'confederate', 3, 1)], { ...RULE, characters: people, ...more });

describe("A commander's number for Nerve", () => {
  it('is 1 for a named commander, 2 for one with a bonus and 3 for one whose men stand firm', () => {
    const s = make([who('smith', 'John Smith', ['a']), who('hancock', 'Winfield Scott Hancock', ['b'])]);
    expect([LEAD.named, LEAD.known, LEAD.firm]).toEqual([1, 2, 3]);
    expect(s.scenario.characters.map((c) => leadOfCharacter(s, c))).toEqual([1, 2]);
    expect(leadOfCharacter(s, who('thomas', 'George H. Thomas', []))).toBe(3);
    expect(leadOfCharacter(s, who('made', 'Made Up', [], { nerve: 0 }))).toBe(0); // a battle can give its own
    expect([surname('George H. Thomas'), surname('A. P. Hill Jr.'), surname('Thomas "Stonewall" Jackson')]).toEqual(['Thomas', 'Hill', 'Jackson']);
  });

  it('is added to the Nerve of the units they lead, and stands apart on the card', () => {
    const s = make([who('thomas', 'George H. Thomas', ['a'])]);
    const a = the(s, 'a');
    expect(leadOf(s, a)).toMatchObject({ n: 3 });
    expect(moraleMods(s, a, 0.25)[0]).toEqual({ n: 3, why: 'Thomas', lead: true });
    expect(moraleNeeds(s, a, 25, 100)).toBe(9); // 6, and 3: the most there is
    expect(unitRow(s, a).nerve).toBe('6 (+3)');
    expect(unitRow(s, a).nerveNow).toBe('Hit hard where it stands now, it would hold 9 times in 10');
    // the other brigade has no commander, and no bracket
    expect(unitRow(s, the(s, 'b')).nerve).toBe('6');
    expect(leadOf(s, the(s, 'b'))).toBeNull();
  });

  it('is not 2 more on top for standing firm, as that was before', () => {
    const s = make([who('thomas', 'George H. Thomas', ['a'])]);
    expect(moraleMods(s, the(s, 'a'), 0.25).map((m) => m.why)).not.toContain('stands firm');
    const old = make([who('thomas', 'George H. Thomas', ['a'])], { oldLead: true });
    expect(moraleMods(old, the(old, 'a'), 0.25)).toEqual([{ n: 2, why: 'stands firm' }]);
    expect(unitRow(old, the(old, 'a')).nerve).toBe('6');
  });

  it('is 1 more for a promoted commander and 1 less for a relieved one, never under 0 nor over 3', () => {
    const people = [who('smith', 'John Smith', ['a']), who('thomas', 'George H. Thomas', ['b'])];
    const up = make(people, { careers: { smith: 'promoted', thomas: 'promoted' } });
    expect(up.scenario.characters.map((c) => leadOfCharacter(up, c))).toEqual([2, 3]);
    const down = make(people, { careers: { smith: 'relieved', thomas: 'relieved' } });
    expect(down.scenario.characters.map((c) => leadOfCharacter(down, c))).toEqual([0, 2]);
    expect(leadOf(down, the(down, 'a'))).toBeNull(); // nothing to add, so no bracket
  });

  it('is lost when the commander leaves the field, and the log says so once', () => {
    const s = make([who('thomas', 'George H. Thomas', ['a', 'b'])], { leaderless: { side: 'union', from: 2, until: 3, people: ['thomas'] } });
    expect(leadNews(s)).toEqual([]);
    s.turn = 2;
    expect(leadOf(s, the(s, 'a'))).toBeNull();
    expect(moraleMods(s, the(s, 'a'), 0.25)).toEqual([{ n: -1, why: 'nobody in command' }]);
    expect(leadNews(s)).toEqual(['George H. Thomas has left the field. Their units lose +3 Nerve.']);
    expect(s.log.at(-1)).toBe('George H. Thomas has left the field. Their units lose +3 Nerve.');
    expect(leadNews(s)).toEqual([]);
  });
});

describe('Those who follow an army', () => {
  const train = (more: Partial<Scenario> = {}) => field(open(9), [u('a', 'union', 2, 1), u('w', 'confederate', 3, 1, 'ambulance'), u('o', 'confederate', 6, 1, 'ordnance'), u('f', 'confederate', 6, 0, 'infantry', 50)], { ...RULE, ...more });

  it('have a Nerve of 5, and check it like anyone', () => {
    const s = train();
    expect(nerveOf(s, the(s, 'w'))).toBe(5);
    expect(moraleNeeds(s, the(s, 'w'), 25, 100)).toBe(5);
    expect(unitRow(s, the(s, 'w')).nerve).toBe('5');
    expect(unitRow(s, the(s, 'w')).notes).toContain('Cannot fight: no fire back');
  });

  it('have none where the battle is about protecting them or getting them away, nor in a replay from before', () => {
    for (const more of [{ protect: { side: 'confederate', lose: 2 } }, { exit: { side: 'confederate', x: 0, need: 1 } }, { oldLead: true }] as Partial<Scenario>[]) {
      const s = train(more);
      expect(nerveOf(s, the(s, 'w')), JSON.stringify(more)).toBe(0);
      expect(moraleNeeds(s, the(s, 'w'), 25, 100)).toBeNull();
    }
    // the other side's are not that battle's care
    const s = train({ protect: { side: 'union', lose: 2 } });
    expect(nerveOf(s, the(s, 'w'))).toBe(5);
  });

  it('do nothing for anyone while they are routed', () => {
    const s = train();
    s.active = 'confederate';
    expect(besideOrdnance(s, 'confederate', the(s, 'f'))).toBe(true);
    the(s, 'o').routed = true;
    expect(besideOrdnance(s, 'confederate', the(s, 'f'))).toBe(false);
    const w = the(s, 'w');
    Object.assign(w, { x: 7, y: 0 });
    the(s, 'f').hp = 20; // wounded since the battle began
    const before = workTiles(s, w, w, 'tend').length;
    w.routed = true;
    expect([before, workTiles(s, w, w, 'tend').length]).toEqual([1, 0]);
  });
});
