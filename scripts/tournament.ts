// Which strategy beats which: each side is held to one of them (or to none) on the same field with the same army, everybody meets everybody,
// and the sheet has the points out of 10 (crosstable.ts). It has to carry its strategy out whether a general would pick it there or not. Every pair changes ends, and who moves first.
//   npm run tournament                 -> 20 games of every pair on the plain
//   npm run tournament -- 40 hills     -> 40 games of every pair on another field (FIELDS)
//   --jobs=3      processes at a time, at low priority
//   --only=flank,middle,envelop        -> only these strategies
//   --write       put the sheet into STRATEGIES.md
//   --draw        only the pictures in color (docs/strategies-plain.svg and so on) and the averages again, from the tables that are in STRATEGIES.md
//   --json=file   the scores in a file as well
//   --share=3/10  only the third part of ten, for ten computers at once; --from puts the parts together
//   --from=a,b    play nothing: write the sheets of the fields in these files into STRATEGIES.md, those of one field put together (and with --json into one file)
//   --trial       only that, for every strategy on this field
//   --qualify=4   games in which a strategy has to show that anybody gets a part in it on this field
//
// On GitHub: .github/workflows/tournament.yml. The numbers say how good the computer is with a strategy here, not how good it was in history.

import { fork } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { constants, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { sum } from '../src/engine/commander';
import { UNIT_STATS } from '../src/engine/data';
import { can, FOOT, kindsThat } from '../src/engine/kinds';
import { createGame, endTurn, STANDARD_RULES } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import { STRATEGIES } from '../src/engine/strategies';
import type { Objective, Scenario, Side, UnitSpec, UnitType } from '../src/engine/types';
import { ROSTER_ORDER } from '@setting/units';
import { assumed, averages, type Gap, GAPS, picture, shareOf, sheet, together, type Scores } from './crosstable';

/** No strategy at all: what everybody else is measured against. */
const NONE = 'none';
/** The same, for an army that has to keep its camp. */
const GUARD = 'guard';
const [WIDE, HIGH] = [24, 13];
/** The row that both camps are in. */
const CAMP_ROW = 6;
/** The ground, the same from both ends. */
const FIELDS: Record<string, (x: number, y: number) => string> = {
  plain: () => '.',
  hills: (x, y) => ((x === 7 || x === WIDE - 8) && y >= 4 && y <= 8 ? 'h' : (x === 11 || x === 12) && (y < 3 || y > 9) ? 'f' : '.'),
  // two tiles wide from top to bottom, with a bridge in the middle and a wide ford toward each end
  river: (x, y) => (x !== 11 && x !== 12 ? '.' : y === CAMP_ROW ? 'B' : [1, 2, 10, 11].includes(y) ? 'F' : '~'),
};
const TURNS = 16;

interface Job { field: string; a: string; b: string; from: number; games: number }
interface Done { a: string; b: string; games: number; points: number; picked: [number, number]; took: number; error?: string; crashed?: number }

const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const GUNS = ROSTER_ORDER.find((k) => UNIT_STATS[k].guns && !can(k, 'sails'))!;
const planOf = (id: string) => (id === GUARD ? 'keep' : STRATEGIES.find((s) => s.id === id)?.plan);
/** One that keeps what it has can only meet one that attacks. */
const canMeet = (a: string, b: string): boolean => a !== b && !(planOf(a) === 'keep' && planOf(b) === 'keep');

/** An army behind its camp, at the left end or the right one. */
function army(side: Side, left: boolean): UnitSpec[] {
  const at = (n: number) => (left ? n : WIDE - 1 - n);
  const one = (id: string, type: UnitType, x: number, y: number): UnitSpec => ({ id: `${side}-${id}`, side, type, x: at(x), y, hp: 100, name: id, leader: '' });
  return [
    ...Array.from({ length: 7 }, (_, i) => one(`foot${i}`, FOOT, 5, 3 + i)),
    // one who guards the camp, and two in the second line
    { ...one('guard', FOOT, 2, 6), order: { kind: 'hold', radius: 0 } },
    ...[5, 7].map((y, i) => one(`second${i}`, FOOT, 3, y)),
    ...[0, 1, 2].map((y, i) => one(`rider${i}`, RIDER, 4, y)),
    ...[10, 11, 12].map((y, i) => one(`rider${i + 3}`, RIDER, 4, y)),
    ...[4, 8].map((y, i) => one(`guns${i}`, GUNS, 4, y)),
  ];
}

/** A battle between the two: a camp each, or only one, for whoever keeps what he has. */
function battle(field: string, a: Side, plans: Record<Side, string>, aLeft: boolean, first: Side): Scenario {
  const camp = (side: Side): Objective => ({ id: `camp-${side}`, name: 'Camp', x: (side === a) === aLeft ? 2 : WIDE - 3, y: CAMP_ROW, owner: side, capturedBy: otherSide(side) }) as Objective;
  const keeper = SIDES.find((s) => planOf(plans[s]) === 'keep');
  const wins = keeper ?? otherSide(first);
  const blank = Object.fromEntries(SIDES.map((s) => [s, []]));
  return {
    id: 'tournament', title: 'Tournament', date: '', blurb: '', width: WIDE, height: HIGH, map: Array.from({ length: HIGH }, (_, y) => Array.from({ length: WIDE }, (_, x) => FIELDS[field](x, y)).join('')),
    labels: [], units: SIDES.flatMap((s) => army(s, (s === a) === aLeft)), reinforcements: [], objectives: (keeper ? [keeper] : [...SIDES]).map(camp), firstSide: first, turnLimit: TURNS, turnLimitWinner: wins, turnLimitText: '',
    routThreshold: Object.fromEntries(SIDES.map((s) => [s, 0.2])), characters: [], events: [], briefing: blank, outro: blank, advanced: [...STANDARD_RULES],
  } as unknown as Scenario;
}

let held: Partial<Record<Side, string>> = {};
/** The sides whose strategy has run its course in this battle. */
const over = new Set<Side>();
/** Those it has fitted at some time: one that ends by itself, without a second part, is over when it no longer does. */
const fitted = new Set<Side>();
/**
 * From here on a side has its own strategy and no other, and has it from the first turn, whether a general would pick it here or not. Only when its
 * second part has begun and it says itself that it has ended, it is up to the strategy again whether it begins once more.
 */
function hold(): void {
  for (const s of STRATEGIES) {
    const fits = s.fits.bind(s);
    s.fits = (look) => {
      if (held[look.side] !== s.id || (s.able && !s.able({ ...look, told: true }))) return 0;
      const fit = fits({ ...look, told: true });
      if (fit) fitted.add(look.side);
      if (look.has === s.id && (look.state.designs?.[look.side]?.strategy?.go || (s.done && fitted.has(look.side))) && !fit) over.add(look.side);
      return over.has(look.side) ? fit : 1;
    };
    // and he knows that he was told to, so that he does it as well as this field allows (Look, told)
    const { picks, spot, shut } = s;
    const [begins, counts, tasks] = [s.begins.bind(s), s.counts.bind(s), s.tasks.bind(s)];
    s.begins = (look) => begins({ ...look, told: true });
    s.counts = (look) => counts({ ...look, told: true });
    s.tasks = (look, go) => tasks({ ...look, told: true }, go);
    if (picks) s.picks = (look) => picks.call(s, { ...look, told: true });
    if (spot) s.spot = (look) => spot.call(s, { ...look, told: true });
    if (shut) s.shut = (look) => shut.call(s, { ...look, told: true });
  }
}

/** Plays these games. One that the game itself breaks down in counts for nobody: before, it made the whole pair a defeat for the first of the two. */
function play(job: Job): Done {
  const out: Done = { a: job.a, b: job.b, games: 0, points: 0, picked: [0, 0], took: 0 };
  const start = Date.now();
  for (let g = job.from; g < job.from + job.games; g++) {
    try {
      const { points, picked } = playOne(job, g);
      out.games++;
      out.points += points;
      picked.forEach((n, i) => (out.picked[i] += n));
    } catch (e) {
      out.crashed = (out.crashed ?? 0) + 1;
      out.error ??= `game ${g}: ${(e as Error).stack?.split('\n').slice(0, 3).join(' ')}`;
    }
  }
  out.took = Date.now() - start;
  return out;
}
function playOne({ field, a, b }: Job, g: number): { points: number; picked: [number, number] } {
  // both ends, and both sides first, in every four games
  const first = g % 4 < 2 ? SIDES[0] : SIDES[1];
  // against itself the points are those of whoever moves first, who has either end in turn
  const A = a === b ? first : SIDES[g % 2];
  const B = otherSide(A);
  const plans = { [A]: a, [B]: b } as Record<Side, string>;
  held = plans;
  over.clear();
  fitted.clear();
  const s = createGame(battle(field, A, plans, g % 2 === 0, first), g);
  const used = new Set<Side>();
  for (let n = 0; !s.result && n < 6000; n++) {
    const act = nextAIAction(s);
    if (act) performAction(s, act);
    else {
      // it has done something once anybody has a part in it
      if (Object.keys(s.designs?.[s.active]?.strategy?.tasks ?? {}).length) used.add(s.active);
      endTurn(s);
    }
  }
  const picked: [number, number] = [Number(used.has(A)), Number(used.has(B))];
  // with a camp each nobody has won when time runs out: then it goes by what is left of the armies
  const keeper = [a, b].some((id) => planOf(id) === 'keep');
  const [left, right] = [A, B].map((side) => sum(s.units.filter((u) => u.side === side)));
  if (s.result && (s.result.reason !== 'turnLimit' || keeper)) return { points: Number(s.result.winner === A), picked };
  return { points: Math.abs(left - right) < 0.1 * Math.max(left, right) ? 0.5 : Number(left > right), picked };
}

/** Plays all of these, a few at a time in processes of their own. */
function playAll(jobs: Job[], processes: number, every: number, each?: (d: Done) => void): Promise<Done[]> {
  return new Promise((resolve, reject) => {
    const out: Done[] = [];
    let next = 0;
    const start = Date.now();
    const timer = setInterval(() => console.log(`-- ${out.length} of ${jobs.length} done, about ${out.length ? Math.ceil(((Date.now() - start) * (jobs.length - out.length)) / out.length / 60000) : '?'} min to go`), every * 1000);
    const workers = Array.from({ length: Math.min(processes, jobs.length) }, () => fork(fileURLToPath(import.meta.url), ['--worker']));
    let busy = workers.length;
    for (const w of workers) {
      const give = () => (next < jobs.length ? w.send(jobs[next++]) : w.disconnect());
      w.on('message', (d: Done) => {
        out.push(d);
        each?.(d);
        give();
      });
      w.on('exit', (code) => {
        if (code) reject(new Error(`A process stopped with code ${code}; its games are missing.`));
        if (--busy) return;
        clearInterval(timer);
        resolve(out);
      });
      give();
    }
  });
}

const nameOf = (s: { name: string; plan: string }): string => `${s.name}${s.plan === 'keep' ? ' (defense)' : ''}`;
/** The sheets in STRATEGIES.md, by field. Each has its place there, between <!-- sheet plain --> and <!-- /sheet plain -->. */
const sheetsIn = (doc: string): Record<string, string> => Object.fromEntries([...doc.replaceAll('\r', '').matchAll(/<!-- sheet (\w+) -->\n([\s\S]*?)\n?<!-- \/sheet \1 -->/g)].map((m) => [m[1], m[2]]));
/** How many games a sheet there is from, and of which version. */
const playedIn = (doc: string, field: string): string => new RegExp(`<!-- played ${field} -->\\s*([^<]*?)\\s*<!--`).exec(doc)?.[1] ?? '';
const saysPlayed = (games: number, version: string): string => `${games} games of each pair, version ${version}`;
const VERSION = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;
/** Puts these sheets into STRATEGIES.md, in place of those that are there, the same in color into the pictures over them, and what each strategy averages on every field. */
function write(tables: Record<string, string>, played: Record<string, string> = {}): void {
  let doc = readFileSync('STRATEGIES.md', 'utf8');
  const put = (mark: string, text: string) => {
    const [from, to] = [`<!-- ${mark} -->`, `<!-- /${mark} -->`].map((m) => doc.indexOf(m));
    if (from < 0 || to < from) return console.log(`-- STRATEGIES.md has no place for the ${mark}.`);
    doc = `${doc.slice(0, from)}<!-- ${mark} -->\n${text}\n${doc.slice(to)}`;
  };
  for (const [field, table] of Object.entries(tables)) {
    put(`sheet ${field}`, table);
    if (played[field]) put(`played ${field}`, played[field]);
    writeFileSync(`docs/strategies-${field}.svg`, picture(table, assumed(field, playedIn(doc, field))));
  }
  put('averages', averages(sheetsIn(doc)));
  writeFileSync('STRATEGIES.md', doc);
}

async function lead() {
  const args = process.argv.slice(2);
  const plain = args.filter((x) => !x.startsWith('--'));
  const option = (name: string) => args.find((x) => x.startsWith(`--${name}=`))?.split('=')[1];
  const [games, field] = [Number(plain[0] ?? 20), plain[1] ?? 'plain'];
  if (!FIELDS[field]) throw new Error(`No field called ${field}. Try: ${Object.keys(FIELDS).join(', ')}`);
  const [processes, every, qualify] = [Number(option('jobs') ?? 3), Number(option('every') ?? 120), Number(option('qualify') ?? 4)];
  const only = option('only')?.split(',');
  const bothDefend = (a: string, b: string) => planOf(a) === 'keep' && planOf(b) === 'keep';
  if (args.includes('--draw')) return write(Object.fromEntries(Object.entries(sheetsIn(readFileSync('STRATEGIES.md', 'utf8'))).filter(([, t]) => t)));
  const files = option('from')?.split(',').map((f) => JSON.parse(readFileSync(f, 'utf8')) as { field: string; games: number; version?: string; fit: string[]; scores: Scores; crashes?: string[] });
  const legend = Object.values(GAPS).map((g) => `${g.mark}: ${g.says}`).join('. ');
  const report = (where: string, each: number, table: string, crashes: string[] = []) => {
    const text = `# Strategies against each other: ${where}\n\nPoints out of 10 for the strategy in the row, from ${each} games of each pair. ${legend}.\n\n${crashes.length ? `**The game broke down in ${crashes.length} pairs; those games are not counted:**\n\n${crashes.map((c) => `- ${c}`).join('\n')}\n\n` : ''}${table}\n`;
    console.log(text);
    // a share's own sheet is full of gaps: only the whole one goes on the page of the run
    if (process.env.GITHUB_STEP_SUMMARY && !option('share')) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  };
  const keep = (where: string, each: number, version: string, fit: string[], scores: Scores, crashes: string[]) => option('json') && writeFileSync(option('json')!, JSON.stringify({ field: where, games: each, version, fit, scores, crashes }));
  if (files) {
    const all = Object.fromEntries([...STRATEGIES.map((s) => [s.id, nameOf(s)]), [NONE, 'no strategy'], [GUARD, 'no strategy (defense)']]);
    // a field that was played in parts, or twice, is one sheet
    const tables: Record<string, string> = {};
    const played: Record<string, string> = {};
    for (const at of new Set(files.map((x) => x.field))) {
      const those = files.filter((x) => x.field === at);
      const fit = new Set(those.flatMap((x) => x.fit));
      const version = [...new Set(those.map((x) => x.version ?? 'unknown'))].join(' and ');
      const crashes = those.flatMap((x) => x.crashes ?? []);
      played[at] = saysPlayed(those[0].games, version);
      const scores = together(those.map((x) => x.scores));
      tables[at] = sheet(all, scores, (a, b) => (bothDefend(a, b) ? 'defense' : fit.has(a) && fit.has(b) ? 'open' : 'ground'));
      report(at, those[0].games, tables[at], crashes);
      keep(at, those[0].games, version, [...fit], scores, crashes);
    }
    return write(tables, played);
  }
  const asked = STRATEGIES.filter((s) => s.plan !== 'fight' && (!only || only.includes(s.id)));

  if (args.includes('--trial')) {
    await playAll(asked.map((s) => ({ field, a: s.id, b: NONE, from: 0, games: qualify })), processes, every, (d) =>
      console.log(`${d.a.padEnd(9)} ${planOf(d.a)!.padEnd(5)} units had a part in it in ${d.picked[0]} of ${d.games} games, points ${d.points}, ${Math.round(d.took / 1000)} s${d.error ? `  ERROR ${d.error}` : ''}`));
    return;
  }
  // first whether each one gives anybody a part here: one that needs a river or a wall that is not there would only be no strategy under another name
  const trial = await playAll(asked.map((s) => ({ field, a: s.id, b: NONE, from: 0, games: qualify })), processes, every);
  const fit = asked.filter((s) => trial.find((d) => d.a === s.id)!.picked[0] >= qualify / 2);
  for (const d of trial) if (d.error) console.log(`-- ${d.a} cannot be carried out here: ${d.error}`);
  // everybody is on the sheet, those who cannot play here as well
  console.log(`-- carried out here: ${fit.map((s) => s.id).join(', ')}`);
  const names = Object.fromEntries([...(only ? asked : STRATEGIES).map((s) => [s.id, nameOf(s)]), [NONE, 'no strategy'], [GUARD, 'no strategy (defense)']]);
  const ids = [...fit.map((s) => s.id), NONE, GUARD];
  // an attack against itself says how much the first move is worth to it
  const itself = ids.filter((a) => planOf(a) !== 'keep').map((a): Job => ({ field, a, b: a, from: 100, games }));
  const pairs = [...itself, ...ids.flatMap((a, i) => ids.slice(i + 1).filter((b) => canMeet(a, b)).map((b): Job => ({ field, a, b, from: 100, games })))];
  const jobs = option('share') ? shareOf(pairs, option('share')!) : pairs;
  console.log(`-- ${fit.length} strategies can be carried out on this field, ${pairs.length} pairs of ${games} games${jobs.length < pairs.length ? `, ${jobs.length} of them here` : ''}`);
  const done = await playAll(jobs, processes, every);
  const scores: Scores = Object.fromEntries(done.filter((d) => d.games).map((d) => [`${d.a} ${d.b}`, { points: d.points, games: d.games }]));
  const crashes = done.filter((d) => d.error).map((d) => `${d.a} against ${d.b}, ${d.crashed} of ${games}. ${d.error}`);

  const gap = (a: string, b: string): Gap => (bothDefend(a, b) ? 'defense' : ids.includes(a) && ids.includes(b) ? 'open' : 'ground');
  report(field, games, sheet(names, scores, gap), crashes);
  if (args.includes('--write')) write({ [field]: sheet(names, scores, gap) }, { [field]: saysPlayed(games, VERSION) });
  keep(field, games, VERSION, ids, scores, crashes);
}

if (process.argv.includes('--worker')) {
  setPriority(constants.priority.PRIORITY_LOW);
  hold();
  process.on('message', (j: Job) => process.send!(play(j)));
} else await lead();
