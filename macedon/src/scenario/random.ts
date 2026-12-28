// Battles drawn at random. This war offers none yet.
import type { Scenario } from '@core/engine/types';
import { BATTLES } from './index';

export { isRandomBattle, randomBattleId, readRandomId, type Custom } from './custom';
export const OFFERS_RANDOM = false as boolean;
export const newRandomSeed = (): number => Math.floor(Math.random() * 1e9) + 1;
export const beforeWeather = (battle: Scenario): Scenario => battle;
export const randomBattleById = (_id: string): Scenario => BATTLES[0];
