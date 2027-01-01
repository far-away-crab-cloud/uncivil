// Caesar against Pompey: what is its own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { createGame, terrainAt } from '@core/engine/rules';
import { planOf } from '@core/war/campaigns';
import { foughtFor } from '@core/war/peoples';
import { BATTLES } from '../src/scenario';
import { PEOPLES } from '../src/ui/armySets';
import { BOATS, DYRRHACHIUM } from '../src/scenario/dyrrhachium';
import { BOGUD, MUNDA } from '../src/scenario/munda';
import { FOURTH_LINE, HORSE, PHARSALUS } from '../src/scenario/pharsalus';
import { ELEPHANTS, THAPSUS } from '../src/scenario/thapsus';

const WAR = [DYRRHACHIUM, PHARSALUS, THAPSUS, MUNDA];

it.each(WAR)('$title has two Roman armies that do not look the same, and are not called the same', (battle) => {
  expect(PEOPLES).toContain('pompey');
  const all = [...createGame(battle, 1).units, ...battle.reinforcements.flatMap((r) => r.units)];
  // the kings of Africa bring their own people, who look like those of Hannibal
  for (const u of all) expect(u.type === 'cohort' ? [u.side === 'persia' ? 'pompey' : 'caesar'] : [u.side === 'persia' ? 'pompey' : 'caesar', 'carthage'], u.name).toContain(u.people);
  expect([battle.sides!.macedon!.name, battle.sides!.persia!.name]).toEqual(['Caesarian', 'Pompeian']);
});

it('each side has a campaign of all four battles, in the era of Julius Caesar', () => {
  for (const [id, side] of [['die', 'macedon'], ['best-men', 'persia']] as const) {
    const plan = planOf(id);
    expect([plan.side, plan.of, plan.battles]).toEqual([side, 'gaul', WAR.map((b) => b.id)]);
  }
});

it('leaves the space between the two ramparts open at the sea, and lands the boats there in secret', () => {
  const s = createGame(DYRRHACHIUM, 1);
  const boats = DYRRHACHIUM.reinforcements.find((r) => r.eventId === 'boats')!;
  expect([boats.turn, boats.secret]).toEqual([BOATS, true]);
  for (const u of boats.units) {
    expect(terrainAt(s, u.x - 1, u.y), u.name).toBe('water');
    for (let x = u.x; x < 10; x++) expect(['fort', 'ditch'], `${x},${u.y}`).not.toContain(terrainAt(s, x, u.y));
  }
});

it('gives the old camp one gate, with Pullo in it', () => {
  const s = createGame(DYRRHACHIUM, 1);
  const pullo = s.units.find((u) => u.id === 'p_pullo')!;
  const row = [...Array(5)].map((_, i) => terrainAt(s, 12 + i, pullo.y));
  expect(row.map((t) => t === 'fort')).toEqual([true, true, false, true, true]);
  expect(pullo.x).toBe(14);
});

it('has the fourth line behind the right wing at Pharsalus, across from all the horse of Pompey', () => {
  const units = createGame(PHARSALUS, 1).units;
  const at = (id: string) => units.find((u) => u.id === id)!;
  const wing = Math.max(...units.filter((u) => u.type === 'cohort' && u.side === 'macedon' && !FOURTH_LINE.includes(u.id)).map((u) => u.y));
  for (const id of [...FOURTH_LINE, ...HORSE]) expect(at(id).y, id).toBeGreaterThan(wing);
  for (const id of FOURTH_LINE) expect(at(id).x).toBeLessThan(at('m_horse').x);
});

it('time is on the side of whoever sits still', () => expect(WAR.map((b) => b.turnLimitWinner)).toEqual(['macedon', 'persia', 'persia', 'persia']));

it('says on the page of somebody whom they fought for', () => {
  expect(foughtFor(BATTLES, 'pompey')).toEqual(['Pompeian']);
  expect(foughtFor(BATTLES, 'labienus')).toEqual(['Roman', 'Pompeian']);
  expect(foughtFor(BATTLES, 'cicero')).toEqual([]);
});

it('has slings across from the elephants at Thapsus, and gaps in the rampart behind them', () => {
  const s = createGame(THAPSUS, 1);
  const at = (id: string) => s.units.find((u) => u.id === id)!;
  for (const id of ['m_slingers1', 'm_slingers2']) expect(ELEPHANTS.some((e) => at(e).y === at(id).y), id).toBe(true);
  expect([...Array(9)].map((_, i) => terrainAt(s, 18, 3 + i)).filter((t) => t !== 'fort')).toHaveLength(2);
});

it('has Gnaeus Pompey up on the slope at Munda, and King Bogud near his camp, whom nobody was told about', () => {
  const s = createGame(MUNDA, 1);
  for (const u of s.units.filter((u) => u.side === 'persia' && u.type === 'cohort' && !u.id.startsWith('p_camp'))) expect(terrainAt(s, u.x, u.y), u.name).toBe('hill');
  const camp = MUNDA.objectives.find((o) => o.id === 'pompeyscamp')!;
  const bogud = MUNDA.reinforcements.find((r) => r.eventId === 'bogud')!;
  expect(bogud.turn).toBe(BOGUD);
  for (const u of bogud.units) expect(u.y - camp.y, u.name).toBeLessThanOrEqual(5);
});
