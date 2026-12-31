// How often the first side wins each battle, and which strategies the two commanders pick, when the computer plays both sides, many battles at a time, with a report on the way.
//   npm run balance                       -> 200 games of every battle in a campaign on offer (uncivil/src/scenario/openPlans.ts)
//   npm run balance -- 200 all            -> of every battle in the game
//   npm run balance -- 60 shiloh,corinth  -> 60 games of these, by the start of their ids
//   npm run balance:ancient               -> the same for the ancient battles
//   npm run balance:crusades              -> the same for the Crusades, and balance:sengoku for Japan
//   npm run balance:napoleon              -> the same for Napoleon's
//   --jobs=3      processes at a time, at low priority
//   --every=120   seconds between two reports of how far it has got
//   --seed=5000   other luck than the usual (1000)
//   --check       fail if a battle is not fair. On GitHub (.github/workflows/nightly-balance.yml) there is a table on the run's page either way

import { fork } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { constants, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { createGame, endTurn, fireEvents, STANDARD_RULES } from '../src/engine/rules';
import { enterEra, SIDE, SIDES } from '../src/engine/sides';
import { STRATEGIES } from '../src/engine/strategies';
import { withClimate } from '@setting/scenario/climate';
import { battlesIn } from '../src/war/campaigns';
import { BATTLES } from '@setting/scenario/index';
import { OFFERED } from '@setting/scenario/openPlans';

const CHUNK = 20;
// in the game of all eras (tsconfig.game.json) the sides are those of the war of the first battle asked for
const asked = BATTLES.find((b) => (process.argv[3] ?? '').split(',').some((id) => id && b.id.startsWith(id)));
if (asked) enterEra(asked.firstSide);
const [FIRST] = SIDES;
/** Fair is a battle that the first side wins this often, in percent. */
const FAIR = [30, 70];
const fair = (pct: number) => pct >= FAIR[0] && pct <= FAIR[1];
interface Job { battle: string; from: number; games: number }
/** In how many games a side picked a strategy, and in how many its second part began, by "side strategy". */
type Picks = Record<string, [picked: number, begun: number]>;
interface Done { battle: string; games: number; won: number; picks: Picks }

function play({ battle, from, games }: Job): Done {
  const b = withClimate({ ...BATTLES.find((x) => x.id === battle)!, advanced: [...STANDARD_RULES] });
  let won = 0;
  const picks: Picks = {};
  for (let g = 0; g < games; g++) {
    const s = createGame(b, from + g);
    fireEvents(s, 'start');
    const seen = new Map<string, boolean>();
    for (let n = 0; !s.result && n < 5000; n++) {
      const a = nextAIAction(s);
      if (a) performAction(s, a);
      else {
        const by = s.designs?.[s.active]?.strategy;
        if (by) seen.set(`${s.active} ${by.id}`, by.go || !!seen.get(`${s.active} ${by.id}`));
        endTurn(s);
      }
    }
    for (const [id, begun] of seen) {
      const n = (picks[id] ??= [0, 0]);
      n[0]++;
      if (begun) n[1]++;
    }
    if (s.result?.winner === SIDES[0]) won++;
  }
  return { battle, games, won, picks };
}

/** What each side picked, the most often first: "counterstroke 80% (began in 35%)". */
const picked = (picks: Picks, side: string, games: number): string =>
  Object.entries(picks)
    .filter(([id]) => id.startsWith(`${side} `))
    .sort((a, b) => b[1][0] - a[1][0])
    .map(([id, [n, begun]]) => `${STRATEGIES.find((s) => s.id === id.split(' ')[1])!.name} ${Math.round((100 * n) / games)}% (began in ${Math.round((100 * begun) / games)}%)`)
    .join(', ') || 'none';

function lead() {
  const args = process.argv.slice(2);
  const plain = args.filter((a) => !a.startsWith('--'));
  const option = (name: string, or: number) => Number(args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? or);
  const games = Number(plain[0] ?? 200);
  const names = (plain[1] ?? OFFERED.only?.flatMap((p) => battlesIn(p).map((b) => b.id)).join(',') ?? 'all').replace(/^all$/, '').split(',');
  const wrong = names.find((n) => !BATTLES.some((b) => b.id.startsWith(n)));
  if (wrong !== undefined) throw new Error(`No battle called ${wrong}. Try: ${BATTLES.map((b) => b.id).join(', ')}`);
  // a battle that only one side can lead (Fort Sumter) has nobody to be fair to: it is measured only when asked for by name
  const named = !!plain[1] && plain[1] !== 'all';
  const list = BATTLES.filter((b) => names.some((n) => b.id.startsWith(n)) && (named || !b.onlySide));
  const seed = option('seed', 1000);
  const jobs: Job[] = list.flatMap((b) => Array.from({ length: Math.ceil(games / CHUNK) }, (_, i) => ({ battle: b.id, from: seed + i * CHUNK, games: Math.min(CHUNK, games - i * CHUNK) })));
  const total = list.length * games;
  const so = new Map<string, Omit<Done, 'battle'>>(list.map((b) => [b.id, { games: 0, won: 0, picks: {} }]));
  const start = Date.now();
  let [done, battles, next, failed] = [0, 0, 0, false];

  const report = () => {
    const minutes = done ? Math.ceil(((Date.now() - start) * (total - done)) / done / 60000) : null;
    console.log(`-- ${battles} of ${list.length} battles done, ${total - done} games left${minutes === null ? '' : `, about ${minutes} min to go`}`);
  };
  const timer = setInterval(report, option('every', 120) * 1000);
  const workers = Array.from({ length: Math.min(option('jobs', 3), jobs.length) }, () => fork(fileURLToPath(import.meta.url), ['--worker']));
  let busy = workers.length;
  for (const w of workers) {
    const give = () => (next < jobs.length ? w.send(jobs[next++]) : w.disconnect());
    w.on('message', (m: Done) => {
      const at = so.get(m.battle)!;
      at.games += m.games;
      at.won += m.won;
      for (const [id, [picked, begun]] of Object.entries(m.picks)) {
        const n = (at.picks[id] ??= [0, 0]);
        n[0] += picked;
        n[1] += begun;
      }
      done += m.games;
      if (at.games === games) {
        battles++;
        const pct = (100 * at.won) / games;
        for (const side of SIDES) console.log(`   ${SIDE[side].name}: ${picked(at.picks, side, games)}`);
        console.log(`${m.battle} ${pct.toFixed(1)}${fair(pct) ? '' : '  <- not fair'}`);
      }
      give();
    });
    w.on('exit', (code) => {
      if (code) {
        failed = true;
        console.log(`-- a process stopped with code ${code}; its games are missing`);
      }
      if (--busy) return;
      clearInterval(timer);
      report();
      if (args.includes('--check') || process.env.GITHUB_STEP_SUMMARY) {
        const rows = list.map((b) => ({ id: b.id, name: b.title, pct: (100 * so.get(b.id)!.won) / Math.max(1, so.get(b.id)!.games) }));
        const off = rows.filter((r) => !fair(r.pct));
        console.log(off.length ? `-- not fair: ${off.map((r) => `${r.name} ${r.pct.toFixed(1)}`).join(', ')}` : '-- every battle is fair');
        // a note on the run as well, which can be read without signing in, unlike the log and the table
        if (process.env.GITHUB_ACTIONS && off.length) console.log(`::notice title=Not fair::${off.map((r) => `${r.name}: ${SIDE[FIRST].name} wins ${r.pct.toFixed(1)}%25`).join('%0A')}`);
        if (process.env.GITHUB_ACTIONS && failed) console.log('::error title=Games are missing::A process stopped before its games were done.');
        if (process.env.GITHUB_STEP_SUMMARY) {
          const head = `${off.length ? `❌ ${off.length} of ${rows.length} battles are not fair` : `✅ All ${rows.length} battles are fair`}: ${SIDE[FIRST].name} should win ${FAIR[0]} to ${FAIR[1]}% of ${games} games, the computer against itself on Normal with the standard rules.`;
          appendFileSync(process.env.GITHUB_STEP_SUMMARY, `# Balance\n\n${head}\n\n| | Battle | ${SIDE[FIRST].name} wins |\n|---|---|---:|\n${rows.map((r) => `| ${fair(r.pct) ? '✅' : '❌'} | ${r.name} | ${r.pct.toFixed(1)}% |`).join('\n')}\n\n# Strategies\n\nIn how many of the games each side picked one, and in how many its second part began.\n\n| Battle | ${SIDES.map((s) => SIDE[s].name).join(' | ')} |\n|---|---|---|\n${list.map((b) => `| ${b.title} | ${SIDES.map((s) => picked(so.get(b.id)!.picks, s, Math.max(1, so.get(b.id)!.games))).join(' | ')} |`).join('\n')}\n`);
        }
        if (off.length && args.includes('--check')) process.exitCode = 1;
      }
      if (failed) process.exitCode = 1;
    });
    give();
  }
}

if (process.argv.includes('--worker')) {
  setPriority(constants.priority.PRIORITY_LOW);
  process.on('message', (j: Job) => process.send!(play(j)));
} else lead();
