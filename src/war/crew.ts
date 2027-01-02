/** How many games are played out of sight at the same time: one for each of the processor's threads but one, which draws the screen. Each takes memory, so there is an end to it. */
export const crewSize = (threads = navigator.hardwareConcurrency || 2): number => Math.max(1, Math.min(24, threads - 1));
