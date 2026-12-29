// What whoever has played this game before is told once, in the box New Changes (src/ui/ruleNews.ts), the latest first. Big things only.

export const NEWS: readonly { id: string; name: string; text: string }[] = [
  {
    id: 'stun-2026-12-29',
    name: 'Stones that stun',
    text: 'Siege engines and siege ships can stun a unit they hit. It does not answer attacks for the rest of the turn.',
  },
  {
    id: 'commander-2026-12-29',
    name: "The computer's commander",
    text: 'The computer now chooses an objective, gathers its army and attacks together. It used to come one unit at a time.',
  },
];
