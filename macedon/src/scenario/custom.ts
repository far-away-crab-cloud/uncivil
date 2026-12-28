// Battles made up by the player. This war has none yet.
export type Custom = Partial<Record<string, string>>;
export interface Setting {
  key: string;
  name: string;
  options: [value: string, name: string][];
}
export const SETTINGS: { name: string; settings: Setting[] }[] = [];
export const possible = (_c: Custom): boolean => false;
export const RANDOM_PREFIX = 'random-';
export const isRandomBattle = (id: string): boolean => id.startsWith(RANDOM_PREFIX);
export const randomBattleId = (seed: number, _custom: Custom = {}): string => `${RANDOM_PREFIX}${seed}`;
export const readRandomId = (id: string): { seed: number; custom: Custom } => ({ seed: Number(id.slice(RANDOM_PREFIX.length)) || 1, custom: {} });
