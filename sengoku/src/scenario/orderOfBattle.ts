// The Units screen: every army, wing and unit of the battles, built from the chains of command (chains.ts).
import { wingsOf } from '@core/war/wings';
import { COMMANDS } from './chains';
import { BATTLES } from './index';

export { LEVELS, type Day, type Formation, type Level, type Outing, type Post, type Strength } from '@core/war/wings';
export const { levelOfUnit, formations, daysOf, aloneIn, ofLevel, below, strengthOf, leadersOf } = wingsOf(() => BATTLES, COMMANDS);
