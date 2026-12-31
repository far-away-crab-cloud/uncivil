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
