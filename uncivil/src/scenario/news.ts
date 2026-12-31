// What whoever has played this game before is told once, in the box New Changes (src/ui/ruleNews.ts), the latest first. Big things only.

export const NEWS: readonly { id: string; name: string; text: string }[] = [
  {
    id: 'pace-2026-12-29',
    name: 'Longer marches',
    text: 'Infantry now moves 4 tiles and cavalry 7.\nWhen the unit a commander is with is destroyed or routed, the units under them may run.',
  },
  {
    id: 'commander-2026-12-29',
    name: "The computer's commander",
    text: 'The computer now chooses an objective, gathers its army and attacks together. It used to come one unit at a time.',
  },
  {
    id: 'muskets-2026-12-29',
    name: 'Muskets and bayonets',
    text: 'Infantry now fires at an enemy 2 tiles away, and uses the bayonet on one beside it. Every unit has a damage, an armor and a toughness on its card.\nNobody runs out of ammunition any more.',
  },
  {
    id: 'realistic-ground-2026-12-28',
    name: 'The ground looks realistic',
    text: 'The battlefields are now drawn in muted colors, with dusty roads. The bright cartoon ground and thirteen more looks are under Terrain style in the Options.',
  },
  {
    id: 'easy-2026-12-23',
    name: 'The computer has been set to Easy',
    text: 'It is currently being set to Easy as the game is still being balanced. You can choose Normal or Hard under Difficulty in the Options if you wish to make the game more difficult.',
  },
  {
    id: 'random-off-2026-12-24',
    name: 'Random battles are off for now',
    text: 'They are being built anew, and will come back later. One that you have saved can no longer be played.',
  },
  {
    id: 'potomac-only-2026-12-25',
    name: 'Only the Army of the Potomac for now',
    text: 'Its three campaigns can be played. The others, the Confederate ones and the whole war are coming soon. A campaign you have begun in one of them is kept.',
  },
  {
    id: 'virginia-2026-12-26',
    name: 'The Army of Northern Virginia is back',
    text: 'Its three campaigns can be played again, as the Confederates. The other campaigns and the whole war are not listed for now.',
  },
  {
    id: 'battles-2026-12-27',
    name: 'Battles outside the open campaigns are put away',
    text: 'Select battle lists the 21 battles of the six campaigns that are open. The other 40 come back with their campaigns. A battle you have saved and your replays are kept.',
  },
  {
    id: 'front-2026-12-27',
    name: 'A unit turns to face the first attack',
    text: "A unit turns to face the first enemy beside it that attacks it in a turn, and not again that turn.\nSo it takes two beside it to get at its side or rear: one to turn it, and one to strike.\nFire from a distance turns nobody, and a pinned unit does not turn.\nThe small arrow in the upper right corner of its tile points the way it faces.",
  },
  {
    id: 'rout-2026-12-27',
    name: 'Routed units get away',
    text: 'In the turn a unit is routed, only cavalry can attack it.\nFrom its side\'s next turn on anyone can, and any attack destroys it.',
  },
  {
    id: 'lead-2026-12-27',
    name: 'Commanders count for Nerve',
    text: "A unit's card now shows its Nerve as \"6 (+3)\": its own, and what its commander adds while on the field. Most commanders add 1 or 2, and a few add 3.\nWhen a commander leaves the field, their units lose it.\nWagons, ambulances and the Signal Corps have a Nerve of 5, and can be routed.",
  },
  {
    id: 'hold-2026-12-26',
    name: 'Driven off a place',
    text: "When a unit is driven off a place its side has to keep, nobody can take that place before the turn ends.\nRifle pits, farmhouses and villages give 1 more Nerve. A unit that is driven back can pass through a friend behind it.",
  },
  {
    id: 'reply-2026-12-26',
    name: 'Firing back takes nerve',
    text: "A unit fires back at the first enemy that attacks it in a turn. At each one after that only if its nerve holds: with Nerve 6 that is 6 times in 10, then 4, then 2.\nForts and earthworks count 3 more.",
  },
  {
    id: 'facing-2026-12-26',
    name: 'Units have a front, sides and a rear',
    text: "The small arrow in the upper right corner of a unit's tile points to its front.\nAn attack at its side does 15% more damage. One from behind does 30% more, and is not fired back at.\nA unit turns toward what it attacks. The order Face turns it another way.",
  },
  {
    id: 'nerve-2026-12-26',
    name: 'Units have a Nerve, and can lose it',
    text: "Nerve, from 1 to 9, is how many times in 10 a unit holds when one attack takes a fifth of its health. Infantry has 6, guns 7.\nIf it does not hold it is pinned for a turn, or driven back a tile by an enemy beside it. With 30 health or less it is routed, and runs.\nThe numbers are on the unit's card and in the forecast of an attack.",
  },
  {
    id: 'pits-2026-12-26',
    name: 'Infantry can dig rifle pits',
    text: 'Infantry that has not moved, with no enemy next to it, has a new order: Dig rifle pits. The tile it stands on has 1 star of cover more for the rest of the battle, up to 3 stars. It takes the whole turn. The computer digs them too, when it has ground to hold.',
  },
  {
    id: 'star-goals-2026-12-26',
    name: 'Your army\'s bar shows what to keep for 2 and 3 stars',
    text: 'The two gold notches on your bar in the side panel are those goals. Point at the bar, or tap it under Objectives on a phone, to read them as numbers.',
  },
  {
    id: 'unbroken-2026-12-26',
    name: 'An army that still has its objectives at 200/200 cannot break',
    text: 'This is for the army that wins when time runs out. To break it, the other side must first start to take one of its objectives, so that it has fewer than 200 capture points. The side panel says which objectives those are, and the log says when the army can break again.',
  },
  {
    id: 'targets-2026-12-25',
    name: 'The computer has learned to aim',
    text: 'It chooses its targets better at every level. On Normal and Hard its units also attack together, and it is not so easily baited.',
  },
  {
    id: 'big-heads-2026-12-26',
    name: 'New looks for the armies',
    text: 'The armies now have big heads, so that every unit is easy to see. The original figures and ten more sets, from realistic to comical, are under Army style in the Options.',
  },
];
