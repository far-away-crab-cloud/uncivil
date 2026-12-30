// Finds the formations of the Units screen in a text. Nothing in this war's texts is linked that way yet.
import type { Scenario, Side } from '@core/engine/types';
import type { Formation } from './orderOfBattle';

/** What an army is called, to tell it from a garrison on the wall of armies (src/war/armyChart.ts). Here everything at the top is one. */
export const isArmy = (_f: { name: string }): boolean => true;

export interface About {
  side?: Side;
  self?: Formation;
  led?: Formation[];
}

export const withChoices = (text: string, _battle: Scenario | null, _about: About = {}): string => text;
export const formationsNamedIn = (_text: string, _battle: Scenario | null, _about: About = {}): { formation: Formation; from: number; to: number }[] => [];
