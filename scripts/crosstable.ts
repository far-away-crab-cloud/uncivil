// The score sheet of the strategy tournament (tournament.ts): every strategy down the side and across the top, and a dash where it would meet itself.

/** What was played between two: the points of the first one, and the games. By "first second". */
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
    const [key, won] = out[other] ? [other, games - points] : [pair, points];
    out[key] = { points: (out[key]?.points ?? 0) + won, games: (out[key]?.games ?? 0) + games };
  }
  return out;
}

/** Why two have not met: both only defend, one of them needs ground that this field does not have, or nobody has played it yet. */
export type Gap = 'defense' | 'ground' | 'open';
export const GAPS: Record<Gap, { mark: string; says: string }> = {
  defense: { mark: 'D', says: 'both only defend, so nobody would attack' },
  ground: { mark: 'G', says: 'one of them needs ground that this field does not have' },
  open: { mark: '?', says: 'not played yet' },
};

/** The sheet as a table in Markdown, the best at the top and those who met nobody at the foot. The total is the average of what each took, so that those who met fewer others can be compared. */
export function sheet(names: Record<string, string>, scores: Scores, gap: (a: string, b: string) => Gap = () => 'open'): string {
  const ids = Object.keys(names);
  const total = (a: string): number => {
    const got = ids.map((b) => (b === a ? undefined : outOfTen(scores, a, b))).filter((p) => p !== undefined);
    return got.length ? got.reduce((n, p) => n + p, 0) / got.length : -1;
  };
  const order = [...ids].sort((a, b) => total(b) - total(a) || (names[a] < names[b] ? -1 : 1));
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [
    row(['#', 'Strategy', ...order.map((_, i) => `${i + 1}`), 'Average']),
    row(['---:', '---', ...order.map(() => ':-:'), '---:']),
    ...order.map((a, i) => row([`${i + 1}`, names[a], ...order.map((b) => (a === b ? '–' : (outOfTen(scores, a, b)?.toFixed(1) ?? GAPS[gap(a, b)].mark))), total(a) < 0 ? '' : `**${total(a).toFixed(1)}**`])),
  ].join('\n');
}

/** Pale at 5, and greener or redder the further the points are from it. */
function shade(points: number): string {
  const [pale, full] = points >= 5 ? [[232, 245, 233], [76, 175, 96]] : [[253, 236, 234], [229, 92, 80]];
  const k = Math.min(1, Math.abs(points - 5) / 5);
  return `rgb(${pale.map((c, i) => Math.round(c + (full[i] - c) * k)).join(',')})`;
}
const MARKS: Record<string, string> = { [GAPS.defense.mark]: '#c8ccd2', [GAPS.ground.mark]: '#f7e08b', [GAPS.open.mark]: '#ccb3f0', '–': '#ffffff' };

/** The same sheet in color, as an SVG picture: GitHub shows no colors in a table. It is made from the table itself, so that the two cannot differ. Those who have met nobody yet are not in the grid, but named under it. */
export function picture(table: string): string {
  const all = table.trim().split('\n').slice(2).map((r) => r.split('|').slice(1, -1).map((c) => c.trim().replaceAll('*', '')));
  const met = all.some((r) => r.at(-1)) ? all.flatMap((r, i) => (r.at(-1) ? [i] : [])) : all.map((_, i) => i);
  const safe = (t: string) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const [NUMBER, NAME, CELL, AVERAGE, ROW] = [24, 216, 32, 46, 22];
  const grid = NUMBER + NAME;
  const right = grid + met.length * CELL + 6;
  const width = Math.max(560, right + AVERAGE + 6);
  const text = (x: number, y: number, t: string, more = '') => `<text x="${x}" y="${y + 15.5}"${more}>${t}</text>`;
  const MIDDLE = ' text-anchor="middle"';
  const BOLD = ' font-weight="bold"';
  const box = (x: number, y: number, w: number, t: string, more = '') => {
    const fill = MARKS[t] ?? (t ? shade(Number(t)) : '#ffffff');
    return `<rect x="${x}" y="${y}" width="${w}" height="${ROW}" fill="${fill}" stroke="#fff"/>${text(x + w / 2, y, t, MIDDLE + more)}`;
  };
  // a defense has its word small and gray behind its name
  const named = (t: string) => safe(t).replace(' (defense)', ' <tspan fill="#6e7781" font-size="11">defense</tspan>');
  const out = [text(NUMBER + 6, 0, 'Strategy', BOLD), ...met.map((_, i) => text(grid + (i + 0.5) * CELL, 0, `${i + 1}`, MIDDLE + BOLD)), text(right + AVERAGE / 2, 0, 'Avg.', MIDDLE + BOLD)];
  met.forEach((a, n) => {
    const y = (n + 1) * ROW;
    out.push(text(NUMBER / 2, y, `${n + 1}`, MIDDLE), text(NUMBER + 6, y, named(all[a][1])), ...met.map((b, i) => box(grid + i * CELL, y, CELL, all[a][b + 2])), box(right, y, AVERAGE, all[a].at(-1)!, BOLD));
  });
  let y = (met.length + 1) * ROW + 10;
  // what the marks in the grid mean
  const shown = new Set(met.flatMap((a) => met.map((b) => all[a][b + 2])));
  for (const g of Object.values(GAPS).filter((k) => shown.has(k.mark))) {
    out.push(box(6, y, CELL, g.mark), text(CELL + 14, y, safe(g.says)));
    y += ROW;
  }
  const others = all.filter((_, i) => !met.includes(i)).map((r) => r[1].replace(' (defense)', ''));
  if (others.length) {
    out.push(text(6, (y += 4), `Not in it yet (${others.length}):`, BOLD));
    // as many names in a line as fit
    const lines = others.reduce<string[]>((l, name) => {
      const last = `${l.at(-1) ?? ''}${l.at(-1) ? ', ' : ''}${name}`;
      return l.length && last.length * 6.7 < width - 12 ? [...l.slice(0, -1), last] : [...l, name];
    }, []);
    lines.forEach((line, n) => out.push(text(6, (y += ROW - 3), `${safe(line)}${n < lines.length - 1 ? ',' : ''}`)));
    y += ROW;
  }
  const height = y + 6;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="system-ui, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" fill="#1f2328">`,
    `<rect width="${width}" height="${height}" fill="#fff"/>`,
    ...out,
    '</svg>',
    '',
  ].join('\n');
}
