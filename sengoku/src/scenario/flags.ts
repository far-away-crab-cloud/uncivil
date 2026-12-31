// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them).
//
// Nobunaga's banner was yellow with three coins on it, one over the other. They were Chinese ones, and the writing on them is left out here. Yoshimoto's has the crest of
// the house of Imagawa, two bars in a ring. The Tokugawa had white ones; the three black dots stand for their crest, which is three leaves. The most famous banner of the Takeda was dark blue, with
// fourteen gold characters on it about wind, woods, fire and mountain. They are left out here. So are
// the six on Ishida Mitsunari's white one, which wished everybody well: a black ring stands for them.
import type { Scenario } from '@core/engine/types';
import type { Formation } from './orderOfBattle';

/** In the order of the picture sengoku/src/assets/flags/standards.png. */
export const FRAMES = ['oda', 'imagawa', 'tokugawa', 'takeda', 'hashiba', 'akechi', 'ishida'] as const;
export type Frame = (typeof FRAMES)[number];

/** Whose army it is, by its name (chains.ts) or by the battle. */
const WHOSE: [RegExp, Frame][] = [[/Tokugawa|of the East|(mikatagahara-1573|nagakute-1584|sekigahara-1600) unifier/, 'tokugawa'], [/Takeda|(mikatagahara-1573|nagashino-1575) warlord/, 'takeda'], [/Hashiba|yamazaki-1582 unifier|nagakute-1584 warlord/, 'hashiba'], [/of the West|sekigahara-1600 warlord/, 'ishida'], [/Akechi|yamazaki-1582 warlord/, 'akechi']];
export const flagOf = (f: Formation, battle?: Scenario): { frame: Frame; said: string | null } => {
  const about = `${f.name} ${battle?.id ?? ''} ${f.side}`;
  return { frame: WHOSE.find(([is]) => is.test(about))?.[1] ?? (f.side === 'unifier' ? 'oda' : 'imagawa'), said: null };
};
