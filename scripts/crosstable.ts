// The score sheet of the strategy tournament (tournament.ts): every strategy down the side and across the top.

/** What was played between two: the points of the first one, and the games. By "first second". One against itself has the points of whoever moved first. */
export type Scores = Record<string, { points: number; games: number }>;

/** The points out of 10 that `a` took from `b`, or nothing if they did not meet. */
export function outOfTen(scores: Scores, a: string, b: string): number | undefined {
  const [one, two] = [scores[`${a} ${b}`], scores[`${b} ${a}`]];
  const games = (one?.games ?? 0) + (two?.games ?? 0);
  return games ? (10 * ((one?.points ?? 0) + (two ? two.games - two.points : 0))) / games : undefined;
}

/** One machine's share of the pairs, such as '3/10' for the third of ten. They are dealt out like cards, so that the slow ones do not all go to one machine. */
export function shareOf<T>(all: readonly T[], share: string): T[] {
  const [mine, of] = share.split('/').map(Number);
  if (!(Number.isInteger(mine) && Number.isInteger(of) && mine >= 1 && mine <= of)) throw new Error(`${share} is not a share. Write 3/10 for the third of ten.`);
  return all.filter((_, i) => i % of === mine - 1);
}

/** The scores of several tournaments as one. The same two may stand the other way round in another. */
export function together(all: readonly Scores[]): Scores {
  const out: Scores = {};
  for (const [pair, { points, games }] of all.flatMap((s) => Object.entries(s))) {
    const other = pair.split(' ').reverse().join(' ');
    const [key, won] = other !== pair && out[other] ? [other, games - points] : [pair, points];
    out[key] = { points: (out[key]?.points ?? 0) + won, games: (out[key]?.games ?? 0) + games };
  }
  return out;
}

/** Why two have not met: both only defend, one of them needs ground that this field does not have, or nobody has played it yet. */
export type Gap = 'defense' | 'ground' | 'open';
export const GAPS: Record<Gap, { mark: string; says: string }> = {
  defense: { mark: 'D', says: 'both only defend, so nobody would attack' },
  ground: { mark: 'G', says: 'one of them needs something that this field does not have' },
  open: { mark: '?', says: 'not played yet' },
};

/** Between the two numbers of one against itself: moving first, and moving second. */
const FIRST = ' / ';

/** The sheet as a table in Markdown, the best at the top and those who met nobody at the foot. The total is the average of what each took, so that those who met fewer others can be compared. */
export function sheet(names: Record<string, string>, scores: Scores, gap: (a: string, b: string) => Gap = () => 'open'): string {
  const ids = Object.keys(names);
  const total = (a: string): number => {
    const got = ids.map((b) => (b === a ? undefined : outOfTen(scores, a, b))).filter((p) => p !== undefined);
    return got.length ? got.reduce((n, p) => n + p, 0) / got.length : -1;
  };
  const order = [...ids].sort((a, b) => total(b) - total(a) || (names[a] < names[b] ? -1 : 1));
  // against itself an attack takes exactly half, for whatever one of the two wins the other loses. So it has what it takes when it moves first and when it moves second, once that is played, and is in no average
  const itself = (a: string) => {
    if (gap(a, a) === 'defense' || total(a) < 0) return GAPS[gap(a, a)].mark;
    const own = scores[`${a} ${a}`];
    const first = own?.games ? (10 * own.points) / own.games : undefined;
    return first === undefined ? '5.0' : `${first.toFixed(1)}${FIRST}${(10 - first).toFixed(1)}`;
  };
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [
    row(['#', 'Strategy', ...order.map((_, i) => `${i + 1}`), 'Average']),
    row(['---:', '---', ...order.map(() => ':-:'), '---:']),
    ...order.map((a, i) => row([`${i + 1}`, names[a], ...order.map((b) => (a === b ? itself(a) : (outOfTen(scores, a, b)?.toFixed(1) ?? GAPS[gap(a, b)].mark))), total(a) < 0 ? '' : `**${total(a).toFixed(1)}**`])),
  ].join('\n');
}

/** Pale at 5, and greener or redder the further the points are from it. */
function shade(points: number): string {
  const [pale, full] = points >= 5 ? [[232, 245, 233], [76, 175, 96]] : [[253, 236, 234], [229, 92, 80]];
  const k = Math.min(1, Math.abs(points - 5) / 5);
  return `rgb(${pale.map((c, i) => Math.round(c + (full[i] - c) * k)).join(',')})`;
}
const MARKS: Record<string, string> = { [GAPS.defense.mark]: '#c8ccd2', [GAPS.ground.mark]: '#f7e08b', [GAPS.open.mark]: '#ccb3f0' };

/** What every game of the tournament (tournament.ts) takes for granted, for the foot of the picture: the scores hold for that and nothing else. `played` is how many games, and of which version. */
export function assumed(field: string, played: string): string[] {
  const GROUND: Record<string, string> = {
    plain: 'Flat, open ground, 24 by 13 tiles, with nothing on it',
    hills: 'Open ground, 24 by 13 tiles, with a row of hills in front of each army and woods at both ends of the middle',
    river: 'Open ground, 24 by 13 tiles, with a river between the armies that has a bridge in the middle and a wide ford on each side of it',
  };
  return [
    `${GROUND[field] ?? field}. The same from both ends.`,
    'Equal armies at full strength: 10 infantry, 6 cavalry and 2 artillery units each, in the same line of battle.',
    'Each side has a camp to take and one to hold. When one side only defends, its camp is the only one.',
    'Every strategy is used from the first turn, whether it suits the ground or not. The commanders have no traits.',
    'No surprise, no reinforcements, no weather. An army breaks below 20% strength, and the game ends after 16 turns.',
    `${played}. A score can be 2 points off by luck alone.`,
  ];
}

const DEFENDS = ' (defense)';
/** The cells of a sheet, without what is only there for the eye. */
const cellsOf = (table: string): string[][] => table.trim().split('\n').slice(2).map((r) => r.split('|').slice(1, -1).map((c) => c.trim().replaceAll('*', '')));
const mean = (all: readonly number[]): number | undefined => (all.length ? all.reduce((n, x) => n + x, 0) / all.length : undefined);

/** What each row of a sheet averages against those who attack and against those who defend. The two cannot be put together: a defense never meets another. */
function apart(rows: string[][]): Map<string, { attacks?: number; defenses?: number }> {
  const against = (r: string[], defends: boolean) => mean(rows.flatMap((o, i) => (o[1].endsWith(DEFENDS) === defends && o !== r && r[i + 2] && !Number.isNaN(Number(r[i + 2])) ? [Number(r[i + 2])] : [])));
  return new Map(rows.map((r) => [r[1], { attacks: against(r, false), defenses: against(r, true) }]));
}

/**
 * The same sheet in color, as an SVG picture: GitHub shows no colors in a table. It is made from the table itself, so that the two cannot differ. Whoever
 * has met nobody yet is not in the grid, but named under it. One that both attacks and defends has two rows in the table and one here, and its
 * cells are split by a diagonal: what it gets when it attacks over the line, and when it defends under it.
 */
export function picture(table: string, notes: readonly string[] = []): string {
  const all = cellsOf(table);
  const totals = apart(all);
  const some = all.some((r) => r.at(-1));
  const defense = (i: number) => all.findIndex((r) => r[1] === `${all[i][1]}${DEFENDS}`);
  const second = new Set(all.map((_, i) => defense(i)));
  const met = all.flatMap((r, i) => ((!some || r.at(-1)) && !second.has(i) ? [i] : []));
  const safe = (t: string) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const [NUMBER, NAME, CELL, AVERAGE, ROW] = [24, 264, 36, 60, 24];
  const right = NUMBER + NAME + met.length * CELL + 6;
  const width = Math.max(560, right + 2 * AVERAGE + 6, ...notes.map((n) => 24 + n.length * 6.4));
  const text = (x: number, y: number, t: string, more = '') => `<text x="${x}" y="${y}"${more}>${t}</text>`;
  const LINE = 16.5;
  const MIDDLE = ' text-anchor="middle"';
  const BOLD = ' font-weight="bold"';
  const isScore = (t: string) => !!t && !Number.isNaN(Number(t));
  const color = (t: string) => MARKS[t] ?? (t ? shade(Number(t)) : '#ffffff');
  const box = (x: number, y: number, w: number, t: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${ROW}" fill="${color(t)}" stroke="#fff"/>${text(x + w / 2, y + LINE, t, MIDDLE + more)}`;
  /** Two in one: attacking over the diagonal, defending under it. With only one of them the cell is whole. */
  const cell = (x: number, y: number, w: number, over: string, under = '', more = '') => {
    if (!isScore(over) || !isScore(under)) return box(x, y, w, isScore(under) ? under : over, more);
    const [r, b] = [x + w, y + ROW];
    return `<path d="M${x} ${y}H${r}L${x} ${b}Z" fill="${color(over)}"/><path d="M${r} ${y}V${b}H${x}Z" fill="${color(under)}"/><path d="M${x} ${b}L${r} ${y}" stroke="#57606a"/><rect x="${x}" y="${y}" width="${w}" height="${ROW}" fill="none" stroke="#fff"/>${text(x + 2, y + 10, over, ` font-size="10"${more}`)}${text(r - 2, b - 3, under, ` font-size="10" text-anchor="end"${more}`)}`;
  };
  const named = (t: string) => safe(t).replace(DEFENDS, ' <tspan fill="#6e7781" font-size="11">defense</tspan>');
  const out = [
    text(NUMBER + 6, LINE, 'Strategy', BOLD),
    ...met.map((_, i) => text(NUMBER + NAME + (i + 0.5) * CELL, LINE, `${i + 1}`, MIDDLE + BOLD)),
    text(right + AVERAGE / 2, LINE, 'attacks', `${MIDDLE + BOLD} font-size="11"`),
    text(right + AVERAGE * 1.5, LINE, 'defenses', `${MIDDLE + BOLD} font-size="11"`),
  ];
  let [halves, itself] = [false, false];
  met.forEach((a, n) => {
    const y = (n + 1) * ROW;
    const as = defense(a);
    out.push(text(NUMBER / 2, y + LINE, `${n + 1}`, MIDDLE), text(NUMBER + 6, y + LINE, named(all[a][1])));
    met.forEach((b, i) => {
      const bs = defense(b);
      // its own row has its two numbers, its column those of whoever meets it, and where the two cross it meets itself
      const [over, under] = a === b && as >= 0 ? (isScore(all[a][as + 2]) ? [all[a][as + 2], all[as][a + 2]] : all[a][a + 2].split(FIRST)) : as >= 0 ? [all[a][b + 2], all[as][b + 2]] : bs >= 0 ? [all[a][b + 2], all[a][bs + 2]] : all[a][b + 2].split(FIRST);
      if (a === b && all[a][b + 2].includes(FIRST) && as < 0) itself = true;
      else halves ||= isScore(over) && isScore(under);
      out.push(cell(NUMBER + NAME + i * CELL, y, CELL, over, under));
    });
    (['attacks', 'defenses'] as const).forEach((k, i) => out.push(cell(right + i * AVERAGE, y, AVERAGE, totals.get(all[a][1])![k]?.toFixed(1) ?? '', as < 0 ? '' : (totals.get(all[as][1])![k]?.toFixed(1) ?? ''), BOLD)));
  });
  let y = (met.length + 1) * ROW + 10;
  const explain = (sample: string, says: string) => {
    out.push(sample, text(CELL + 14, y + LINE, safe(says)));
    y += ROW;
  };
  if (halves) explain(cell(6, y, CELL, '6.0', '4.0'), '“No strategy” can do both: over the line it attacks, under it it defends its camp');
  if (itself) explain(cell(6, y, CELL, '6.0', '4.0'), 'On the diagonal, against itself: over the line it moves first, under it second');
  // what the marks in the grid mean
  const shown = new Set(met.flatMap((a) => met.map((b) => all[a][b + 2])));
  for (const g of Object.values(GAPS).filter((k) => shown.has(k.mark))) explain(box(6, y, CELL, g.mark), g.says);
  out.push(text(6, y + LINE, 'On the right: the average against those who attack, and against those who defend'));
  y += ROW;
  const others = all.filter((_, i) => !met.includes(i) && !second.has(i)).map((r) => r[1].replace(DEFENDS, ''));
  if (others.length) {
    out.push(text(6, (y += 4) + LINE, `Not in it yet (${others.length}):`, BOLD));
    // as many names in a line as fit
    const lines = others.reduce<string[]>((l, name) => {
      const last = `${l.at(-1) ?? ''}${l.at(-1) ? ', ' : ''}${name}`;
      return l.length && last.length * 6.7 < width - 12 ? [...l.slice(0, -1), last] : [...l, name];
    }, []);
    lines.forEach((line, n) => out.push(text(6, (y += 19) + LINE, `${safe(line)}${n < lines.length - 1 ? ',' : ''}`)));
    y += ROW;
  }
  if (notes.length) {
    out.push(text(6, (y += 6) + LINE, 'What these scores assume:', BOLD));
    for (const n of notes) out.push(text(6, (y += 19) + LINE, `• ${safe(n)}`));
    y += ROW;
  }
  const height = Math.ceil(y + 6);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="system-ui, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" fill="#1f2328">`,
    `<rect width="${width}" height="${height}" fill="#fff"/>`,
    ...out,
    '</svg>',
    '',
  ].join('\n');
}

/** What every strategy averages on each field, against those who attack and those who defend, as a table in Markdown from the sheets of those fields. The defenses come first, and the best of each kind at the top. */
export function averages(sheets: Record<string, string>): string {
  const fields = Object.keys(sheets).filter((f) => sheets[f].trim());
  const got = new Map(fields.map((f) => [f, apart(cellsOf(sheets[f]))]));
  const KINDS = ['attacks', 'defenses'] as const;
  const all = (name: string) => fields.flatMap((f) => KINDS.flatMap((k) => got.get(f)!.get(name)?.[k] ?? []));
  const names = [...new Set([...got.values()].flatMap((m) => [...m.keys()]))].filter((n) => all(n).length);
  names.sort((a, b) => Number(b.endsWith(DEFENDS)) - Number(a.endsWith(DEFENDS)) || mean(all(b))! - mean(all(a))!);
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [
    row(['Strategy', ...fields.flatMap((f) => KINDS.map((k) => `${f[0].toUpperCase()}${f.slice(1)}, against ${k}`))]),
    row(['---', ...fields.flatMap(() => ['---:', '---:'])]),
    ...names.map((n) => row([n, ...fields.flatMap((f) => KINDS.map((k) => got.get(f)!.get(n)?.[k]?.toFixed(1) ?? ''))])),
  ].join('\n');
}
