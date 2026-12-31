// The moving diagrams of the Strategies page in the Archives: each strategy played out by a few counters on a small field, over and over.
// The army that has the strategy is always the red one with square counters, and comes from the left. What moves when is all here, and
// strategyStage.ts draws it. A place is a column (0 to 7) and a row (0 to 6), and may lie between two.

/** Infantry, cavalry and artillery: small letters for the army itself, capitals for its enemy. */
export type Counter = 'f' | 'h' | 'g' | 'F' | 'H' | 'G';
export type Ground = 'hill' | 'wall' | 'works' | 'river' | 'bridge' | 'camp';
export type Spot = readonly [column: number, row: number];

/** One step: who goes how far, who shoots at whom, who is hit when they have arrived, and who is beaten by it. Names stand in a row with spaces, and `a*` is everybody whose name begins with a. */
export interface Step {
  go?: Record<string, Spot>;
  fire?: Record<string, string | Spot>;
  hit?: string;
  gone?: string;
}

export interface Film {
  ground?: readonly (readonly [what: Ground, column: number, row: number, turned?: boolean])[];
  units: Record<string, readonly [Counter, number, number]>;
  steps: readonly Step[];
}

export const COLUMNS = 8;
export const ROWS = 7;
/** How long a piece of ground that lies along a row is, in columns. */
export const LYING = 50 / 48;

/** Counters in a column, one for each row: a1, a2 and so on. */
const line = (name: string, kind: Counter, column: number, rows: readonly number[]): Film['units'] => Object.fromEntries(rows.map((row, i) => [`${name}${i + 1}`, [kind, column, row]]));
/** The same thing on every row of a column, but for those left out. */
const all = (what: Ground, column: number, without: readonly number[] = []): NonNullable<Film['ground']> => [0, 1, 2, 3, 4, 5, 6].filter((r) => !without.includes(r)).map((r) => [what, column, r] as const);
/** The same thing lying along a row, from edge to edge: a little longer than the columns, which end short of the edges. */
const along = (what: Ground, row: number): NonNullable<Film['ground']> => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [what, i * LYING - (LYING - 1) * 3.5, row, true] as const);

const CAMP: NonNullable<Film['ground']> = [['camp', 7, 3]];
const OURS: NonNullable<Film['ground']> = [['camp', 0, 3]];

export const STRATEGY_FILMS: Record<string, Film> = {
  flank: {
    ground: CAMP,
    units: { ...line('a', 'f', 1, [1, 2, 3, 4, 5]), h1: ['h', 0, 0], h2: ['h', 1, 0], ...line('E', 'F', 5, [1, 2, 3, 4, 5]) },
    steps: [{ go: { 'a*': [3, 0] }, hit: 'E*' }, { go: { 'h*': [5, 0] }, hit: 'E3 E4' }, { go: { h1: [1, 1], h2: [1, 3] }, hit: 'E1 E3', gone: 'E1 E3' }, { hit: 'E2 E4', gone: 'E2 E4' }],
  },
  middle: {
    ground: CAMP,
    units: { ...line('a', 'f', 1, [2, 3, 4]), b1: ['f', 1, 0], b2: ['f', 1, 6], h1: ['h', 0, 3], h2: ['h', 0, 2], ...line('E', 'F', 5, [0, 1, 2, 3, 4, 5, 6]) },
    steps: [{ go: { 'a*': [3, 0], 'b*': [2, 0], 'h*': [2, 0] }, hit: 'E3 E4 E5' }, { hit: 'E4 E5', gone: 'E4 E5' }, { go: { a2: [1, 1], a3: [0, 1] }, hit: 'E6' }, { go: { h1: [5, 0], h2: [3, 1] }, hit: 'E3 E6' }],
  },
  oblique: {
    ground: CAMP,
    units: { ...line('a', 'f', 1, [0, 1, 2]), a4: ['f', 0, 1], ...line('b', 'f', 0, [3, 4, 5]), ...line('E', 'F', 5, [0, 1, 2, 3, 4, 5]) },
    steps: [{ go: { 'a*': [3, 0], 'b*': [1, 0] }, hit: 'E1 E2 E3' }, { hit: 'E1 E2', gone: 'E1 E2' }, { go: { a1: [1, 1] }, hit: 'E3' }, { hit: 'E3', gone: 'E3' }, { go: { 'a1 a3': [0, 1] }, hit: 'E4' }, { hit: 'E4', gone: 'E4' }],
  },
  apart: {
    units: { a1: ['f', 0, 0], a2: ['f', 0, 1], a3: ['f', 1, 0], a4: ['f', 1, 1], b1: ['f', 1, 5], b2: ['f', 0, 5], E1: ['F', 4, 0], E2: ['F', 5, 0], E3: ['F', 4, 1], D1: ['F', 6, 5], D2: ['F', 7, 5], D3: ['F', 6, 4] },
    steps: [{ go: { 'a*': [2, 0], b1: [3, 0], b2: [3, 0], 'D*': [-1, 0] }, hit: 'E1 E3 D1 b1' }, { hit: 'E1 E3', gone: 'E1 E3' }, { go: { a3: [1, 0], a4: [1, 0] }, hit: 'E2' }, { hit: 'E2', gone: 'E2' }, { go: { a3: [0, 3], a4: [1, 2], a1: [1, 3], a2: [0, 3] }, hit: 'D1 D3' }, { hit: 'D1 D3', gone: 'D1 D3' }],
  },
  stop: {
    ground: [['camp', 4, 3]],
    units: { ...line('a', 'f', 0, [1, 2, 3, 4, 5]), ...line('E', 'F', 4, [1, 2, 3, 4, 5]), D1: ['F', 7, 2], D2: ['F', 7, 4] },
    steps: [{ go: { 'a*': [3, 0] }, hit: 'E* a1 a5' }, { hit: 'E* a5', gone: 'E2 E4 a5' }, { go: { 'E*': [2, 0], 'a*': [1, 0] } }, { go: { 'E*': [-1, 0], 'D*': [-2, 0] }, hit: 'a*' }, { hit: 'E1 E3 D1 D2' }],
  },
  turning: {
    ground: [['camp', 5, 1], ['camp', 7, 5]],
    units: { ...line('a', 'f', 1, [0, 1, 2, 3]), b1: ['f', 0, 5], b2: ['f', 0, 6], ...line('E', 'F', 4, [0, 1, 2, 3]) },
    steps: [{ go: { 'b*': [3, 0], 'a*': [1, 0] } }, { go: { 'b*': [3, 0] } }, { go: { E3: [1, 3], E4: [1, 1] }, hit: 'b1 E3' }, { go: { 'a*': [1, 0] }, hit: 'E1 E2' }, { hit: 'E1 E2', gone: 'E1 E2' }, { go: { a2: [2, 0], a1: [1, 0] } }],
  },
  assault: {
    ground: [...all('works', 4.3), ...CAMP],
    units: { ...line('a', 'f', 1, [2, 3, 4]), ...line('b', 'f', 0, [2, 3, 4]), ...line('E', 'F', 5, [1, 2, 3, 4, 5]) },
    steps: [{ go: { 'a*': [2.3, 0], 'b*': [2, 0] }, hit: 'E3' }, { hit: 'E3 a2', gone: 'E3' }, { go: { a2: [1.7, 0] }, hit: 'E2 E4' }, { go: { b2: [2, 0] }, hit: 'E2 E4', gone: 'E2 E4' }, { go: { a2: [1, 0], 'a1 a3': [1.7, 0] } }],
  },
  ring: {
    ground: all('wall', 4, [3]),
    units: { c1: ['f', 4, 1], c2: ['f', 4, 5], a1: ['f', 1, 1], a2: ['f', 1, 5], a3: ['f', 0, 3], E1: ['F', 6, 3], E2: ['F', 7, 3], E3: ['F', 7, 2] },
    steps: [{ go: { a1: [2, 1], a2: [2, -1], a3: [2, 0] } }, { go: { E1: [-3, 0] } }, { hit: 'E1', gone: 'E1' }, { go: { E2: [-4, 0], E3: [-1, 1] } }, { hit: 'E2', gone: 'E2' }, { go: { E3: [1, 0] } }],
  },
  charge: {
    units: { h1: ['h', 1, 2], h2: ['h', 1, 3], h3: ['h', 1, 1], a1: ['f', 0, 2], a2: ['f', 0, 3], Q1: ['G', 5, 2], Q2: ['G', 5, 3], E1: ['F', 6, 6] },
    steps: [{ fire: { 'Q*': 'h2' }, hit: 'h2' }, { go: { 'h1 h2': [3, 0], h3: [4, 0], 'a*': [2, 0] }, hit: 'Q1 Q2' }, { hit: 'Q1 Q2', gone: 'Q1 Q2' }, { go: { 'a*': [3, 0], h1: [-1, -2], h2: [-1, 2] } }, { go: { E1: [0, -3] }, hit: 'a2 E1' }, { go: { E1: [1, 2] } }],
  },
  battery: {
    ground: [...all('works', 4.3), ...CAMP],
    units: { ...line('g', 'g', 1, [1, 3, 5]), ...line('a', 'f', 0, [2, 3, 4]), ...line('E', 'F', 5, [1, 2, 3, 4, 5]) },
    steps: [{ fire: { 'g*': 'E3' }, hit: 'E3' }, { fire: { 'g*': 'E3' }, hit: 'E3' }, { fire: { 'g*': 'E3' }, hit: 'E3', gone: 'E3' }, { go: { a1: [3.3, 0], a2: [5, 0], a3: [3.3, 0] }, hit: 'E2 E4' }, { hit: 'E2 E4', gone: 'E2 E4' }],
  },
  reserve: {
    ground: CAMP,
    units: { ...line('a', 'f', 2, [1, 2, 3, 4]), r1: ['f', 0, 2], r2: ['f', 0, 3], ...line('E', 'F', 5, [1, 2, 3, 4]) },
    steps: [{ go: { 'a*': [2, 0] }, hit: 'E*' }, { hit: 'E* a1 a4' }, { hit: 'E2 E3', gone: 'E2' }, { go: { r1: [5, 0], r2: [3, 0] }, hit: 'E1 E3' }, { hit: 'E1 E3', gone: 'E1 E3' }],
  },
  counter: {
    ground: OURS,
    units: { ...line('a', 'f', 2, [1, 2, 3, 4]), h1: ['h', 1, 0], h2: ['h', 1, 5], ...line('E', 'F', 6, [1, 2, 3, 4]) },
    steps: [{ go: { 'E*': [-3, 0] }, hit: 'a* E*' }, { hit: 'E* a2' }, { hit: 'E1 E4', gone: 'E1 E4' }, { go: { 'h*': [2, 0], 'a1 a4': [1, 0] }, hit: 'E2 E3' }, { go: { 'E*': [3, 0], 'a*': [2, 0], 'h*': [2, 0] }, hit: 'E2 E3' }],
  },
  anchor: {
    ground: [...OURS, ...along('river', 6.1)],
    units: { ...line('a', 'f', 2, [2, 3, 4, 5]), h1: ['h', 0, 2], h2: ['h', 1, 2], ...line('E', 'F', 6, [2, 3, 4, 5]), K1: ['H', 6, 1], K2: ['H', 6, 0] },
    steps: [{ go: { h1: [2, -2], h2: [1, -1] } }, { go: { 'E*': [-3, 0], 'K*': [-3, 0] }, hit: 'a* h*' }, { hit: 'K* E*' }, { hit: 'K*', gone: 'K2' }, { go: { K1: [3, -1] }, hit: 'E* a*' }],
  },
  envelop: {
    units: { ...line('m', 'f', 3, [2, 3, 4]), w1: ['f', 3, 1], w2: ['f', 3, 5], h1: ['h', 3, 0], h2: ['h', 3, 6], ...line('E', 'F', 6, [2, 3, 4]), E4: ['F', 7, 3] },
    steps: [{ go: { 'E*': [-2, 0] }, hit: 'm*' }, { go: { 'm*': [-2, 0] } }, { go: { 'E*': [-2, 0] }, hit: 'm*' }, { go: { 'w*': [-1, 0], h1: [1, 2], h2: [1, -2] }, hit: 'E*' }, { go: { h1: [0, 1] }, hit: 'E*', gone: 'E1 E3' }, { hit: 'E2 E4', gone: 'E2 E4' }],
  },
  feint: {
    units: { h1: ['h', 2, 2], h2: ['h', 2, 4], a1: ['f', 1, 0], a2: ['f', 1, 6], a3: ['f', 0, 3], ...line('E', 'F', 6, [2, 3, 4]) },
    steps: [{ go: { 'h*': [3, 0] }, hit: 'E1 E3' }, { go: { 'h*': [-4, 0], 'E*': [-3, 0] } }, { go: { 'E*': [-1, 0] }, hit: 'h*' }, { go: { a1: [1, 1], a2: [1, -1], a3: [1, 0] }, hit: 'E*' }, { hit: 'E1 E3', gone: 'E1 E3' }, { go: { E2: [3, 0] } }],
  },
  river: {
    ground: [...all('river', 4), ['bridge', 4, 3]],
    units: { a1: ['f', 0, 1], a2: ['f', 1, 2], a3: ['f', 1, 4], a4: ['f', 0, 5], E1: ['F', 6, 3], E2: ['F', 6, 2], E3: ['F', 6, 4], E4: ['F', 7, 2], E5: ['F', 7, 4] },
    steps: [{ go: { E1: [-3, 0], E2: [-1, 1] } }, { go: { E1: [0, -1], E2: [-2, 0], E3: [-1, -1] } }, { go: { a1: [3, 0], a2: [1, 0], a3: [1, -1], a4: [3, -1] }, hit: 'E1 E2' }, { hit: 'E1 E2', gone: 'E1 E2' }, { go: { E3: [1, 1] } }],
  },
  delay: {
    ground: OURS,
    units: { ...line('a', 'f', 4, [2, 3, 4]), ...line('b', 'f', 2, [1.5, 2.5, 3.5]), ...line('E', 'F', 7, [2, 3, 4]) },
    steps: [{ go: { 'E*': [-2, 0] }, hit: 'E*' }, { go: { 'a*': [-3, 0] } }, { go: { 'E*': [-2, 0] }, hit: 'E*' }, { go: { 'b*': [-2, 0] } }, { go: { 'E*': [-1, 0] }, hit: 'E* a*' }],
  },
  being: {
    units: { ...line('a', 'f', 3, [2, 3, 4]), ...line('E', 'F', 6, [2, 3, 4]) },
    steps: [{ go: { 'E*': [-1, 0] } }, { go: { 'a*': [-2, 0] } }, { go: { 'E*': [-1, 0] } }, { go: { 'a*': [-1, 0] } }, { go: { 'E*': [3, 0] } }, { go: { 'a*': [3, 0] } }],
  },
  converge: {
    ground: CAMP,
    units: { ...line('a', 'f', 1, [3, 4, 5]), c1: ['f', 0, 1], c2: ['f', 0, 0], ...line('E', 'F', 5, [3, 4, 5]) },
    steps: [{ go: { 'c*': [3, 0], 'a*': [1, 0] } }, { go: { c1: [2, 0], c2: [3, 0] } }, { go: { 'a*': [2, 0], c1: [0, 1], c2: [0, 3] }, hit: 'E*' }, { hit: 'E1 E2', gone: 'E1 E2' }],
  },
  recon: {
    units: { s1: ['h', 1, 1], s2: ['h', 1, 5], ...line('a', 'f', 0, [2, 3, 4]), ...line('E', 'F', 5, [1, 2, 3, 4, 5]), D1: ['F', 7, 2], D2: ['F', 7, 1] },
    steps: [{ go: { 's*': [3, 0] }, hit: 'E1 E5' }, { go: { D1: [-1, 0], D2: [-1, 0] }, hit: 's1' }, { go: { 's*': [-2, 0] } }, { go: { a1: [4, 1], a2: [4, 1], a3: [4, 1] }, hit: 'E3 E4 E5' }, { hit: 'E3 E4 E5', gone: 'E4 E5' }],
  },
  draw: {
    ground: [['camp', 6, 3]],
    units: { d1: ['h', 1, 0], d2: ['h', 1, 1], ...line('a', 'f', 0, [3, 4, 5]), ...line('E', 'F', 5, [2, 3, 4]) },
    steps: [{ go: { d1: [3, 1], d2: [3, 1] }, hit: 'E1' }, { go: { 'd*': [-3, -1] } }, { go: { E1: [-2, -1], E2: [-1, -2] } }, { go: { a1: [4, 0], a2: [4, 0], a3: [5, 0] }, hit: 'E3' }, { hit: 'E3', gone: 'E3' }, { go: { a1: [2, 0], a2: [1, 0] } }],
  },
  crossing: {
    ground: [...all('river', 4), ['bridge', 4, 1], ['bridge', 4, 5]],
    units: { c1: ['f', 1, 1], c2: ['f', 1, 2], a1: ['f', 1, 5], a2: ['f', 0, 5], a3: ['f', 0, 4], E1: ['F', 6, 1], E2: ['F', 6, 2], E3: ['F', 6, 5] },
    steps: [{ go: { 'c*': [2, 0] }, hit: 'c1' }, { go: { E3: [-1, -3], E1: [-1, 0] } }, { go: { a1: [2, 0], a2: [2, 0], a3: [1, 0] } }, { go: { a1: [3, 0], a2: [3, 0], a3: [2, 1] } }, { go: { a1: [0, -2], a2: [0, -2], a3: [3, -1] }, hit: 'E2 E3' }, { hit: 'E2 E3', gone: 'E2 E3' }],
  },
  shifts: {
    ground: all('wall', 4),
    units: { w1: ['f', 4, 2], w2: ['f', 4, 4], r1: ['f', 1, 2], r2: ['f', 1, 4], ...line('E', 'F', 7, [2, 4]) },
    steps: [{ go: { 'E*': [-2, 0] }, hit: 'w*' }, { hit: 'w*' }, { go: { w1: [-2, -1], w2: [-2, 1], 'r*': [3, 0] } }, { hit: 'E*' }, { go: { 'E*': [2, 0] } }],
  },
  center: {
    units: { a1: ['f', 1, 3], a2: ['f', 1, 4], a3: ['f', 0, 3], w1: ['f', 1, 1], w2: ['f', 1, 0], ...line('E', 'F', 5, [1, 2, 3, 4, 5]) },
    steps: [{ go: { a1: [3, 0], a2: [3, 0], a3: [3, 0], w1: [3, 0], w2: [4, 0] }, hit: 'E1 E3 E4' }, { hit: 'E1 E3', gone: 'E1 E3' }, { go: { w2: [0, 1], a1: [1, 0] }, hit: 'E2' }, { hit: 'E2', gone: 'E2' }],
  },
  hook: {
    ground: OURS,
    units: { ...line('a', 'f', 2, [2, 3, 4, 5]), h1: ['h', 2, 1], r1: ['f', 0, 1], r2: ['f', 0, 2], ...line('E', 'F', 6, [2, 3, 4, 5]), K1: ['H', 6, 1], K2: ['H', 6, 0], K3: ['H', 7, 0] },
    steps: [{ go: { 'E*': [-3, 0], 'K*': [-3, 0] }, hit: 'a* h1' }, { go: { h1: [-2, -1], 'K1 K2': [-1, 0] } }, { go: { 'r*': [1, 0] }, hit: 'K1 K2' }, { hit: 'K1 K2', gone: 'K1 K2' }, { go: { r1: [1, 0] }, hit: 'E1 K3' }],
  },
  echelon: {
    units: { ...line('a', 'f', 1, [1, 2, 3, 4, 5]), ...line('E', 'F', 5, [1, 2, 3, 4, 5]) },
    steps: [{ go: { a1: [3, 0] }, hit: 'E1' }, { go: { E3: [1, -2], a2: [3, 0] }, hit: 'a1 E2' }, { go: { E4: [1, -2] }, hit: 'a1 a2' }, { go: { a3: [4, 0], a4: [4, 0] } }, { go: { a5: [3, 0] }, hit: 'E5 E2' }, { hit: 'E2 E5', gone: 'E2 E5' }],
  },
  hollow: {
    units: { a1: ['f', 1, 0], a2: ['f', 1, 1], b1: ['f', 0, 2.5], b2: ['f', 0, 3.5], c1: ['f', 1, 5], c2: ['f', 1, 6], E1: ['F', 4, 0], E2: ['F', 4, 1], ...line('M', 'F', 6, [2, 3, 4]), D1: ['F', 4, 5], D2: ['F', 4, 6] },
    steps: [{ go: { 'a* c*': [2, 0], 'b*': [1, 0] }, hit: 'E* D*' }, { hit: 'E* D*', gone: 'E1 D2' }, { hit: 'E2 D1', gone: 'E2 D1' }, { go: { a2: [2, 1], a1: [3, 1], c1: [2, -1], c2: [3, -1], 'b*': [2, 0] }, hit: 'M*' }],
  },
  wings: {
    ground: CAMP,
    units: { a1: ['f', 1, 0], a2: ['f', 1, 1], a3: ['f', 0, 0], b1: ['f', 0, 2.5], b2: ['f', 0, 3.5], c1: ['f', 1, 5], c2: ['f', 1, 6], c3: ['f', 0, 6], ...line('E', 'F', 5, [0, 1]), ...line('M', 'F', 5, [2, 3, 4]), ...line('D', 'F', 5, [5, 6]) },
    steps: [{ go: { 'a* c*': [3, 0], 'b*': [2, 0] }, hit: 'E* D*' }, { hit: 'E* D*', gone: 'E1 D2' }, { hit: 'E2 D1', gone: 'E2 D1' }, { go: { a1: [1, 0], a2: [0, 0], c2: [1, 0], a3: [2, 1], c3: [2, -1], 'b*': [2, 0] }, hit: 'M*' }, { hit: 'M*', gone: 'M1 M3' }],
  },
  free: {
    ground: OURS,
    units: { ...line('a', 'f', 2, [0, 1, 2]), ...line('b', 'f', 2, [3, 4, 5]), ...line('E', 'F', 6, [0, 1, 2]), E4: ['F', 7, 1] },
    steps: [{ go: { 'E*': [-3, 0] }, hit: 'a*' }, { go: { b1: [1, 0], b2: [2, -1], b3: [2, -1] }, hit: 'a* E3' }, { hit: 'E3', gone: 'E3' }, { go: { b2: [1, -2], b1: [0, -1], b3: [0, -1] }, hit: 'E2 E4' }, { hit: 'E2 E4', gone: 'E2 E4' }],
  },
  refuse: {
    ground: OURS,
    units: { ...line('a', 'f', 3, [1, 2, 3, 4, 5]), ...line('E', 'F', 6, [2, 3, 4, 5]), K1: ['H', 7, 0], K2: ['H', 7, 1] },
    steps: [{ go: { 'E*': [-1, 0], 'K*': [-1, 0] } }, { go: { a1: [-2, 0], a2: [-1, 0] } }, { go: { 'E*': [-1, 0], K1: [-4, 0], K2: [-3, 0] }, hit: 'a* E*' }, { hit: 'K1 K2 a1' }, { hit: 'K*', gone: 'K1' }, { go: { K2: [3, 0] }, hit: 'E* a3' }],
  },
  divert: {
    ground: [['camp', 6, 1], ['camp', 7, 5]],
    units: { ...line('a', 'f', 1, [0, 1, 2]), h1: ['h', 0, 5], h2: ['h', 0, 6], ...line('E', 'F', 5, [0, 1, 2]), E4: ['F', 6, 0] },
    steps: [{ go: { 'h*': [4, 0], 'a*': [1, 0] } }, { go: { E3: [1, 2], E4: [1, 3] } }, { go: { 'h*': [-1, 0], 'a*': [1, 0] } }, { go: { 'a*': [1, 0] }, hit: 'E1 E2' }, { hit: 'E1 E2', gone: 'E1 E2' }, { go: { a2: [2, 0], a1: [1, 0] } }],
  },
  scatter: {
    ground: OURS,
    units: { ...line('a', 'f', 1, [1, 2, 3, 4]), ...line('E', 'F', 6, [1, 2, 3, 4, 5]), K1: ['H', 7, 1], K2: ['H', 7, 2] },
    steps: [{ go: { 'E*': [-1, 0], 'K*': [-1, 0] } }, { go: { 'E*': [0, 1], K1: [-3, -1], K2: [-3, -1] } }, { go: { a1: [1, -1], a2: [1, -1], a3: [2, 0] }, hit: 'K*' }, { hit: 'K*', gone: 'K*' }, { go: { a1: [-1, 1], a2: [-1, 1], a3: [-2, 0] } }],
  },
  edge: {
    ground: [['camp', 0, 3], ...[1, 2, 3, 4, 5].flatMap((r): NonNullable<Film['ground']> => [['hill', 4, r], ['hill', 5, r]])],
    units: { ...line('a', 'f', 1, [1, 2, 3, 4, 5]), ...line('E', 'F', 6, [1, 2, 3, 4, 5]) },
    steps: [{ go: { 'E*': [-1, 0] } }, { go: { E2: [-2, 0], E3: [-2, 0] } }, { go: { 'a1 a2 a3 a4': [1, 0] }, hit: 'E2 E3' }, { hit: 'E2 E3', gone: 'E2 E3' }, { go: { 'a1 a2 a3 a4': [-1, 0] } }],
  },
  past: {
    ground: [['camp', 6, 1], ['camp', 6, 5]],
    units: { a1: ['f', 1, 1], a2: ['f', 1, 2], ...line('b', 'f', 0, [2, 3, 4, 5]), ...line('E', 'F', 5, [0, 1, 2]), E4: ['F', 6, 0], K1: ['F', 6, 4] },
    steps: [{ go: { 'a*': [2, 0], 'b*': [2, 0] } }, { go: { 'b*': [2, 1] } }, { go: { b2: [1, 0], b3: [1, 0] }, hit: 'K1' }, { hit: 'K1', gone: 'K1' }, { go: { b3: [1, -1] } }],
  },
  behind: {
    ground: [['camp', 5, 3]],
    units: { ...line('a', 'f', 1, [2, 3, 4]), h1: ['h', 1, 0], h2: ['h', 0, 0], ...line('E', 'F', 4, [2, 3, 4]) },
    steps: [{ go: { 'h*': [3, 0], 'a*': [1, 0] } }, { go: { h1: [3, 0], h2: [3, 0], 'a*': [1, 0] }, hit: 'a* E*' }, { go: { h1: [0, 2], h2: [1, 3] }, hit: 'E* a*' }, { go: { h1: [-2, 0], h2: [-2, 1] }, hit: 'E*' }, { hit: 'E*', gone: 'E*' }, { go: { a2: [2, 0] } }],
  },
  passing: {
    ground: OURS,
    units: { a1: ['f', 2, 0], a2: ['f', 3, 0], a3: ['f', 4, 0], a4: ['f', 5, 0], ...line('E', 'F', 7, [3, 4]), ...line('K', 'F', 6, [3, 4]) },
    steps: [{ go: { 'E*': [-2, 0], 'K*': [-2, 0] } }, { go: { 'E*': [-1, 0], 'K*': [-1, 0] } }, { go: { a2: [0, 2], a3: [0, 2], a4: [0, 2], a1: [0, 2] }, hit: 'K1 E1' }, { hit: 'K1 E1', gone: 'K1 E1' }, { go: { a2: [0, 1], a3: [0, 1] }, hit: 'K2 E2' }, { hit: 'K2 E2', gone: 'K2 E2' }] },
  lightly: {
    ground: [['camp', 0, 3], ...all('river', 4, [1, 5]), ['bridge', 4, 1], ['bridge', 4, 5]],
    units: { a1: ['f', 3, 2], a2: ['f', 3, 4], a3: ['f', 2, 2], a4: ['f', 2, 3], a5: ['f', 2, 4], ...line('E', 'F', 7, [1, 2, 3, 4, 5]) },
    steps: [{ go: { a1: [0, -1], a2: [0, 1], a3: [-0.5, 0], a4: [-0.5, 0], a5: [-0.5, 0] } }, { go: { E1: [-2, 0], E2: [-1, -1] } }, { hit: 'a1 E1' }, { go: { a1: [-1, 0], E1: [-2, 0] } }, { go: { a3: [0.5, 0] }, hit: 'E1' }, { hit: 'E1', gone: 'E1' }] },
  exploit: {
    ground: CAMP,
    units: { ...line('a', 'f', 2, [2, 3, 4]), ...line('b', 'f', 0, [2, 3, 4]), ...line('E', 'F', 3, [2, 3, 4]), K1: ['F', 6, 2], K2: ['F', 6, 4] },
    steps: [{ hit: 'a* E*' }, { hit: 'E*', gone: 'E*' }, { go: { b1: [3, -1], b2: [3, 0], b3: [3, 1] } }, { go: { b1: [2, 0], b2: [2, 0], b3: [2, 0] }, hit: 'K*' }, { hit: 'K*', gone: 'K*' }, { go: { b2: [2, 0], 'a*': [1, 0] } }] },
  anvil: {
    ground: [['camp', 4, 3]],
    units: { ...line('a', 'f', 0, [2, 3, 4]), h1: ['h', 0, 0], h2: ['h', 0, 6], E1: ['F', 4, 2], E2: ['F', 4, 4], E3: ['F', 3, 3] },
    steps: [{ go: { 'h*': [4, 0] } }, { go: { h1: [3, 2], h2: [3, -2] } }, { go: { 'a*': [2, 0] }, hit: 'a* E*' }, { go: { 'E*': [2, 0], 'a*': [2, 0] } }, { hit: 'E* h*' }, { hit: 'E*', gone: 'E*' }, { go: { a2: [0.5, 0] } }] },
  elephants: {
    ground: CAMP,
    units: { ...line('a', 'f', 2, [2, 4]), ...line('b', 'f', 0, [1, 2, 3, 4, 5]), G1: ['H', 5, 2], G2: ['H', 5, 4], ...line('E', 'F', 6.5, [1, 2, 3, 4, 5]) },
    steps: [{ go: { 'G*': [-1, 0] } }, { fire: { a1: 'G1', a2: 'G2' }, hit: 'G*' }, { go: { 'a*': [-0.8, 0] } }, { go: { 'G*': [1.5, 0] }, hit: 'E2 E4' }, { hit: 'E2 E4', gone: 'G*' }, { go: { 'b*': [5, 0] }, hit: 'E*' }] },
  ground: {
    ground: [['camp', 0, 3], ...[1, 2, 3, 4, 5].map((r): NonNullable<Film['ground']>[number] => ['hill', 1, r])],
    units: { ...line('a', 'f', 3, [1, 2, 3, 4, 5]), ...line('E', 'H', 7, [1, 2, 3, 4, 5]) },
    steps: [{ go: { 'a*': [-2, 0] } }, { go: { 'E*': [-3, 0] } }, { go: { 'E*': [-2, 0] }, hit: 'E*' }, { hit: 'E2 E4 a3', gone: 'E2 E4' }, { go: { 'E1 E3 E5': [4, 0] } }] },
  help: {
    ground: [['camp', 3, 1]],
    units: { a1: ['f', 0, 1], a2: ['f', 0, 2], ...line('b', 'f', 1, [4, 5, 6]), E1: ['F', 3, 2], K1: ['F', 7, 4], K2: ['F', 7, 5] },
    steps: [{ go: { a1: [2, 0], a2: [2, 0], b1: [2.5, 0], b2: [2, 0], b3: [2, 0] }, hit: 'E1' }, { go: { 'K*': [-2, 0] }, hit: 'E1' }, { go: { b2: [1, 0], b3: [1.5, 0] }, hit: 'K*' }, { hit: 'K* E1', gone: 'K* E1' }, { go: { a2: [1, 0] } }] },
  army: {
    ground: [['camp', 7, 0]],
    units: { ...line('a', 'f', 0, [1, 2, 3, 4, 5]), ...line('E', 'F', 5, [3, 4, 5]), K1: ['F', 7, 1] },
    steps: [{ go: { 'a*': [2, 0] } }, { go: { a1: [1.5, 1], a2: [2, 1], a3: [2, 1], a4: [2, 1], a5: [2, 1] }, hit: 'E*' }, { hit: 'E* a4' }, { hit: 'E*', gone: 'E*' }, { go: { a1: [1.5, -1], a2: [2, -2] }, hit: 'K1' }, { hit: 'K1', gone: 'K1' }] },
  guard: {
    ground: [['hill', 3, 1], ['hill', 3, 2]],
    units: { a1: ['f', 2, 1], a2: ['f', 2, 2], ...line('b', 'f', 0, [1, 2, 3, 4]), ...line('E', 'F', 6, [1, 2, 3]) },
    steps: [{ go: { 'a*': [1, 0], 'b*': [0, 1] } }, { go: { 'E*': [-2, 0], b1: [2, 2], b2: [2, 2], b3: [0.5, 1], b4: [0.5, 1] }, hit: 'a*' }, { go: { b1: [1.5, 0], b2: [2, 0] }, hit: 'E*' }, { hit: 'E3 E2', gone: 'E3 E2' }, { hit: 'E1', gone: 'E1' }] },
  inside: {
    ground: [['camp', 1, 3], ...all('wall', 4, [3])],
    units: { a1: ['f', 4, 1], a2: ['f', 4, 2], a3: ['f', 4, 4], a4: ['f', 4, 5], a5: ['f', 1, 2.9], ...line('E', 'F', 6, [2, 3, 4]) },
    steps: [{ go: { E2: [-2, 0] } }, { go: { E2: [-1.2, 0], E1: [-1, 1], E3: [0.5, 0] } }, { fire: { a2: 'E2', a3: 'E2' }, hit: 'E2' }, { fire: { a1: 'E2', a4: 'E2' }, hit: 'E2', gone: 'E2' }, { go: { E1: [1, 0] } }] },
  mobile: {
    units: { ...line('a', 'f', 3, [2, 3, 4]), s1: ['h', 1, 1], s2: ['h', 1, 0], s3: ['h', 1, 5], ...line('E', 'F', 6, [2, 3, 4]) },
    steps: [{ go: { 'E*': [-2, 0] }, hit: 'a*' }, { go: { 'a*': [-2, 0] } }, { go: { 'E*': [-2, 0] }, hit: 'a*' }, { go: { s1: [1, 0], s2: [2, 2] }, hit: 'E1' }, { hit: 'E1', gone: 'E1' }, { go: { s3: [1, 0], s2: [0, 1] }, hit: 'E2 E3' }],
  },
  narrows: {
    ground: [['hill', 3, 0.2], ['hill', 3, 1.5], ['hill', 3, 4.5], ['hill', 3, 5.8], ...OURS],
    units: { a1: ['f', 3, 3], a2: ['f', 2, 3], a3: ['f', 1, 2], E1: ['F', 6, 3], E2: ['F', 7, 2], E3: ['F', 7, 4], E4: ['F', 6, 1], E5: ['F', 6, 5] },
    steps: [{ go: { E1: [-2, 0] }, hit: 'E1 a1' }, { hit: 'E1', gone: 'E1' }, { go: { E2: [-3, 1], E3: [-2, -1] }, hit: 'E2 a1' }, { hit: 'E2', gone: 'E2' }, { go: { E3: [-1, 0], E4: [0, 2] }, hit: 'E3 a1' }],
  },
  crest: {
    ground: [['hill', 3, 1.4], ['hill', 3, 3], ['hill', 3, 4.6]],
    units: { ...line('a', 'f', 1.5, [2, 3, 4]), ...line('E', 'F', 6, [2, 3, 4]), Q1: ['G', 7, 1], Q2: ['G', 7, 5] },
    steps: [{ fire: { Q1: [3.4, 1.4], Q2: [3.4, 4.6] } }, { fire: { Q1: [3.4, 3], Q2: [3.4, 3] } }, { go: { 'E*': [-3, 0] } }, { go: { 'a*': [0.5, 0] }, hit: 'E*' }, { hit: 'E*', gone: 'E1 E3' }, { go: { E2: [3, 0], 'a*': [1, 0] } }],
  },
  spoil: {
    ground: OURS,
    units: { ...line('a', 'f', 1, [2, 3, 4]), h1: ['h', 1, 1], E1: ['F', 5, 2], E2: ['F', 5, 3], D1: ['F', 7, 1], D2: ['F', 7, 4], D3: ['F', 7, 5] },
    steps: [{ go: { D1: [-0.5, 0] } }, { go: { 'a*': [3, 0], h1: [4, 0] }, hit: 'E*' }, { hit: 'E*', gone: 'E*' }, { go: { 'a*': [-3, 0], h1: [-4, 0] } }, { go: { D1: [-0.5, 1], D2: [-1, 0], D3: [-1, 0] } }],
  },
  heights: {
    ground: [['hill', 3.6, 1.6], ['hill', 3.6, 3], ['hill', 3.6, 4.4]],
    units: { ...line('a', 'f', 0, [2, 3, 4]), ...line('E', 'F', 7, [2, 3, 4]) },
    steps: [{ go: { 'a*': [3.6, 0], 'E*': [-1, 0] } }, { go: { 'E*': [-1.4, 0] }, hit: 'E*' }, { hit: 'E* a2' }, { go: { 'a*': [0.1, 0] }, hit: 'E1 E3', gone: 'E1 E3' }, { go: { E2: [2.4, 0], 'a*': [1, 0] } }],
  },
};

/** How long the parts of a step take, and how long the field stands still at the end before it all begins again, in milliseconds. */
export const PACE = { go: 1300, fire: 500, hit: 550, gone: 350, rest: 350, end: 2200 };

export interface Shown { name: string; kind: Counter; x: number; y: number; alpha: number }

/** Those of these names that are on the field. */
export const named = (film: Film, names: string): string[] => names.split(' ').flatMap((n) => (n.endsWith('*') ? Object.keys(film.units).filter((u) => u.startsWith(n.slice(0, -1))) : [n]));

const lengthOf = (s: Step): number => (s.go ? PACE.go : 0) + (s.fire ? PACE.fire : 0) + (s.hit ? PACE.hit : 0) + (s.gone ? PACE.gone : 0) + PACE.rest;
export const filmLength = (film: Film): number => PACE.rest * 2 + film.steps.reduce((n, s) => n + lengthOf(s), 0) + PACE.end;

/** Everything as it stands `ms` after the beginning: the counters, the shots on their way, and where somebody is being hit. */
export function filmAt(film: Film, ms: number): { units: Shown[]; shots: Spot[]; hits: Spot[] } {
  const at = new Map(Object.entries(film.units).map(([name, [kind, x, y]]) => [name, { name, kind, x, y, alpha: 1 }]));
  let left = Math.max(0, ms) - PACE.rest * 2;
  const [shots, hits]: [Spot[], Spot[]] = [[], []];
  for (const s of film.steps) {
    if (left <= 0) break;
    if (s.go) {
      const k = Math.min(1, left / PACE.go);
      const eased = k * k * (3 - 2 * k);
      for (const [names, [dx, dy]] of Object.entries(s.go))
        for (const u of named(film, names).map((n) => at.get(n)!)) {
          if (!u.alpha) continue;
          u.x += dx * eased;
          u.y += dy * eased;
        }
      left -= PACE.go;
      if (left <= 0) break;
    }
    if (s.fire) {
      const k = left / PACE.fire;
      if (k < 1)
        for (const [names, to] of Object.entries(s.fire))
          for (const u of named(film, names).map((n) => at.get(n)!)) {
            const [x, y] = typeof to === 'string' ? [at.get(to)!.x, at.get(to)!.y] : to;
            shots.push([u.x + (x - u.x) * k, u.y + (y - u.y) * k]);
          }
      left -= PACE.fire;
      if (left <= 0) break;
    }
    if (s.hit) {
      if (left < PACE.hit) for (const u of named(film, s.hit).map((n) => at.get(n)!)) if (u.alpha) hits.push([u.x, u.y]);
      left -= PACE.hit;
      if (left <= 0) break;
    }
    if (s.gone) {
      for (const n of named(film, s.gone)) at.get(n)!.alpha = Math.min(at.get(n)!.alpha, Math.max(0, 1 - left / PACE.gone));
      left -= PACE.gone;
    }
    left -= PACE.rest;
  }
  return { units: [...at.values()].filter((u) => u.alpha > 0), shots, hits };
}

/** When each step is over, for the tests: the field has to make sense at every one of them. */
export function stepEnds(film: Film): number[] {
  let t = PACE.rest * 2;
  return film.steps.map((s) => (t += lengthOf(s)) - 1);
}
