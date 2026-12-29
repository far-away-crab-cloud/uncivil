# Rules of play: the ancient battles

What is different in Rather Ancient. The two games on this engine share one book of rules, [RULES.md](../RULES.md): the turn, moving, attacking and firing back, Nerve, facing, capturing, winning and difficulty are there, and hold here too. This file has the ancient units and ground, and what each unit can do.

**This is the place to change them.** Edit a number here and ask a Claude Code session to bring the game in line. `SETTING=macedon npx vitest run macedon/tests/rulebook.test.ts` compares every table with the code. After a change in the code, the same command with `UPDATE_RULES=1` writes the tables anew.

## 1. The units

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve | Special |
| --- | --- | --- | --- | --- | --- | --- |
| Phalanx (Pha) | 3 | 1 | yes | yes | 7 | Hedge of pikes |
| Guards (Gua) | 3 | 1 | yes | yes | 8 | – |
| Hoplites (Hop) | 3 | 1 | yes | yes | 6 | – |
| Levies (Lev) | 4 | 1 | yes | yes | 4 | – |
| Heavy cavalry (HC) | 6 | 1 | yes | no | 7 | – |
| Light cavalry (LC) | 7 | 1 | yes | no | 5 | – |
| Horse archers (HAr) | 7 | 1–2 | yes | no | 5 | – |
| Javelineers (Jav) | 4 | 1–2 | yes | no | 5 | – |
| Archers (Arc) | 4 | 1–3 | no | no | 5 | – |
| Scythed chariots (Cha) | 6 | 1 | yes | no | – | One charge |
| Indian chariots (ICh) | 5 | 1–2 | yes | no | 5 | – |
| Elephants (Ele) | 3 | 1–2 | yes | no | 6 | Frightens horses |
| War galleys (Gal) | 5 | 1 | yes | no | 6 | – |
| Siege ships (SSh) | 3 | 1 | yes | no | 6 | Batters walls |
| Troop ships (TSh) | 4 | 1 | yes | no | 6 | Lands troops |
| Wall guards (WG) | 4 | 1–3 | yes | yes | 6 | Stands on a city wall |
| Siege engines (Eng) | 1 | 2–6 | no | no | 6 | Batters walls, Throws over cover, Stones scatter |
| Legionaries (Leg) | 3 | 1–2 | yes | yes | 6 | Line relief |
| Triarii (Tri) | 3 | 1 | yes | yes | 8 | Line relief |
| Warriors (War) | 4 | 1 | yes | yes | 5 | Gives ground |
| Slingers (Sli) | 4 | 1–3 | no | no | 5 | – |
| Hero (Hero) | 6 | 1 | yes | no | 8 | Hero |

- **Nerve** is how many times in 10 a unit holds when it is hit hard. Scythed chariots make no nerve checks, and neither do ships when they are hit.
- **Move:** men on foot move 4 tiles and horses 7, and armor of 3 or more costs 1. The phalanx is the exception: its pikes slow it to 3.
- **Moves and attacks:** a unit with "no" may move, or attack, but not both in one turn, and it answers an attack only hand to hand. Siege engines never answer.
- **Mounted units** cannot take an objective, and nor can elephants, ships, engines, or men who only throw and shoot. Men on foot with a shield and a spear or a sword can.

## 2. What each can do

The full wording of these rules is in [RULES.md, chapter 16](../RULES.md#16-rules-that-no-unit-of-this-war-uses).

- **Hedge of pikes:** a phalanx takes 30% less damage from an enemy in the tile in front of it, and more than others do from one at its side or behind it.
- **One charge:** scythed chariots do full damage in their first attack. After that, and when they answer an attack, they do 25% of it.
- **Charge:** heavy cavalry and heroes do 30% more damage hand to hand, warriors 25% and light cavalry 15%, when they attack 2 tiles or more from where they began the turn. The tiles are counted in a straight line. There is no charge against a unit in cover, or into the front of a phalanx. Here it takes the place of the charge in [RULES.md, facing](../RULES.md#facing).
- **Indian chariots** have archers aboard and no scythes. They shoot 2 tiles, can move and shoot in one turn, and have no single charge.
- **Frightens horses:** cavalry, chariots and heroes have 2 less Nerve beside an enemy elephant. An elephant that is routed runs through its own side's units beside it, and each loses 1.5 health.
- **Hero:** a friendly unit beside him has 2 more Nerve. If he falls, the whole army makes a nerve check ([commanders](#7-commanders)), his units lose his command, and the battle goes on unless [the battle](#6-the-battles) says otherwise.
- **Two throws:** legionaries can throw their javelins at a unit 2 tiles away, twice in a battle. They throw only when they attack, not in answer. The ammunition column of their card counts the throws, and after the second they have the sword only.
- **Line relief:** legionaries and triarii can change places with a worn unit beside them that is one of the two, even if it has attacked this turn.
- **Gives ground:** warriors can be told to step back. Until their next turn an attack on their front does 40% less damage and does not test their Nerve, and the attacker has to follow them. An attack at their side or from behind does all of its damage, also when they turn to face it. They step to a tile where fewer enemies are beside them, so it can be a tile to the side.

## 3. Sieges

1. **The wall.** Only wall guards can stand on a city wall, and nobody can cross it. Every tile of it has a strength. At Tyre the wall has a strength of 20, at Syracuse 20, and 15 at the gate. A bar over a tile that has been hit shows what is left.
2. **Battering.** Siege ships and siege engines attack a wall like any other target. A blow takes up to 5 off it, less if the unit is hurt, and does the unit's full damage to whoever stands on that part. They cannot batter a wall of their own side.
   - A siege ship has to touch the wall, and a corner is enough.
   - A siege engine throws 2 to 6 tiles, so it can stay out of reach: wall guards on it reach 3. It throws over the wall too, at anybody in range inside the city.
3. **A breach.** At 0 the tile is a breach for the rest of the battle. Men on foot can climb it, and horses, chariots, elephants and engines cannot.
4. **Stones go wide.** A stone thrown at a unit does huge damage, but hits the tile it is aimed at only 40% of the time. Otherwise it comes down on one of the tiles around it, and whoever is there takes all of it, one's own men too. A stone thrown at a wall never misses.
5. **Landing.** A troop ship beside a breach, a quay or a beach can put its men ashore, and is those men from then on. Troops aboard are lost with their ship.

## 4. Damage

Every attack, melee or ranged, is worked out with one equation. It gives what the target loses, out of 100 health:

```
damage = (base damage - armor) × (1 - toughness / 10) × class multiplier
         × power
         × (1 - stars of cover / 10)
         × luck
         × charge × direction × commanders × veteran stars
         × weather × special rules × difficulty
```

- **Base damage** is the attacker's **melee** damage against a unit in the next tile, and its **ranged** damage against one 2 tiles away or more. That is the only difference between the two.
- **Armor** is what the target wears and carries. It is taken off every hit, so it stops much of a weak blow and little of a strong one. What gets past it is never less than 1. It goes from 0 to 10: 0 is a tunic, 1 or 2 a light shield or padded linen, 3 mail or bronze, 4 the same with a great shield, and 10 would be a knight in full plate. No unit has more than 4 today.
- **Toughness** is the target's too. Each point of toughness takes 10% off what gets through. The least is 1.
- **Class multiplier:** some units do more or less to a class of unit. Foot against foot has none. Where it holds for only one of the two ways to fight, the table says which.
- **Power** is how much of its damage the attacker still does. It goes down in steps of 20% as the attacker loses health: 100% with 9 or 10 health on its card, 80% with 7 or 8, 60% with 5 or 6, 40% with 3 or 4, and 20% with 1 or 2. The damage on a unit's card in a battle has power counted already; the base damage is the full number, from [the table](#damage-armor-and-toughness). The target's own health makes no difference.
- **Cover:** each star of the ground the target stands on takes 10% off.
- **Luck** makes a hit up to 10% more or less: it is from 0.9 to 1.1.
- **The last two lines** are in [the table of factors](#the-factors), with the number of each.

The game works with fractions all the way, and rounds once, at the end, to a whole number. A factor that does not apply is 1, and changes nothing.

Two exceptions: the stones of siege engines ignore armor and toughness, and the ram of a siege ship goes by its own rule against wall guards: it takes 75 off them.

### The factors

Those that apply are all multiplied together.

| Factor | When | Number |
| --- | --- | --- |
| Charge | heavy cavalry or hero, attacking the next tile from 2 tiles or more away, at a target in the open and not into the front of a phalanx | × 1.3 |
| Charge | light cavalry, attacking the next tile from 2 tiles or more away, at a target in the open and not into the front of a phalanx | × 1.15 |
| Charge | warriors, attacking the next tile from 2 tiles or more away, at a target in the open and not into the front of a phalanx | × 1.25 |
| Direction | heavy or light cavalry or a hero, at the side of the target | × 1.3 |
| Direction | the same, from behind it | × 1.6 |
| Direction | anyone else, at the side of the target | × 1.15 |
| Direction | anyone else, from behind it | × 1.3 |
| Direction | anyone else, at the side of a phalanx, or from behind it | × 1.3, or × 1.6 |
| Direction | heavy or light cavalry or a hero, at the side of a phalanx, or from behind it | × 1.45, or × 1.9 |
| Direction | into the front of a phalanx, from the next tile | × 0.7 |
| Commanders | the attacker is led by one known for attack | × 1.15 |
| Commanders | the target is led by one known for defense | × 0.85 |
| Veteran stars | the attacker has 1 or more | × 1.05 |
| Veteran stars | it has 2 or more, and is answering an attack | × 1.1 more |
| Veteran stars | the target has 3 | × 0.95 |
| Weather | ranged, in rain or a thunderstorm | × 0.8 |
| Weather | ranged, in torrential rain | × 0.6 |
| Weather | ranged, in fog or at night | × 0.6 |
| Weather | ranged, in snowfall | × 0.8 |
| Special rules | scythed chariots after their first attack, or answering one | × 0.25 |
| Special rules | at the front of warriors who give ground, from the next tile | × 0.6 |
| Special rules | the target is in ground with 💀, and the attacker is not | × 1.1 for one 💀, × 1.2 for two, × 1.3 for three |
| Special rules | the Flanking rule, if it is turned on: friends of the attacker beside the target, up to 3 | × 1.1 for one, × 1.2 for two, × 1.3 for three |
| Difficulty | Easy: hits by the computer, and hits on it | × 0.95, and × 1.02 |
| Difficulty | Hard: hits by the computer | × 1.03 |

A unit turns to face the first enemy beside it that attacks it in a turn, so that attack always meets its front ([RULES.md, facing](../RULES.md#facing)).

### Every number: a melee attack

No one attack has every factor at work: there is no charge into cover, and weather counts only for ranged attacks. So here are two, with every number of the equation in the order it has there. Between them each factor counts at least once.

Light cavalry charges legionaries in the open:

| Factor | Number | Where it comes from | So far |
| --- | --- | --- | --- |
| Melee damage | 18 | the light cavalry. From [the table of units](#damage-armor-and-toughness) | 18 |
| Armor | - 4 | the legionaries. From [the table of units](#damage-armor-and-toughness), and the card | 14 |
| Toughness | × 0.8 | the legionaries have 2: 1 - 2 / 10. From [the table of units](#damage-armor-and-toughness), and the card | 11.2 |
| Class multiplier | × 0.75 | light cavalry against foot. From [the table of units](#damage-armor-and-toughness) | 8.4 |
| Power | × 0.8 | the light cavalry have 76 of 100 health left: 8 on the card | 6.72 |
| Cover | × 1 | none: they are in the open, or there would be no charge | 6.72 |
| Luck | × 1.1 | drawn by the game for each attack, from 0.9 to 1.1: this is the best there is | 7.392 |
| Charge | × 1.15 | light cavalry, from 2 tiles or more away | 8.501 |
| Direction | × 1.3 | cavalry at the side of the legionaries, who have turned to another enemy | 11.051 |
| Commanders | × 1.15 | the commander of the light cavalry is known for attack | 12.709 |
| Veteran stars | × 1.05 | the light cavalry have 1 star from an earlier battle of a campaign | 13.344 |
| Weather | × 1 | none: it counts only for ranged attacks | 13.344 |
| Special rules | × 1.1 | the Flanking rule is turned on, and one friend of the light cavalry is beside the legionaries | 14.679 |
| Difficulty | × 1.02 | Easy, and the player attacks the computer | 14.972 |
| Damage |  | rounded, only here | **15** |

### Every number: a ranged attack

Archers shoot at elephants in woods, in the rain:

| Factor | Number | Where it comes from | So far |
| --- | --- | --- | --- |
| Ranged damage | 14 | the archers. From [the table of units](#damage-armor-and-toughness) | 14 |
| Armor | - 0 | the elephants. From [the table of units](#damage-armor-and-toughness), and the card | 14 |
| Toughness | × 0.6 | the elephants have 4: 1 - 4 / 10. From [the table of units](#damage-armor-and-toughness), and the card | 8.4 |
| Class multiplier | × 1.5 | archers against elephants. From [the table of units](#damage-armor-and-toughness) | 12.6 |
| Power | × 0.6 | the archers have 55 of 100 health left: 6 on the card | 7.56 |
| Cover | × 0.8 | the elephants are in woods, with 2 stars: 1 - 2 / 10. From [the terrain table](#terrain-table) | 6.048 |
| Luck | × 0.9 | drawn by the game for each attack, from 0.9 to 1.1: this is the worst there is | 5.443 |
| Charge | × 1 | none: only for an attack on the next tile | 5.443 |
| Direction | × 1 | none: only for an attack on the next tile | 5.443 |
| Commanders | × 0.85 | the commander of the elephants is known for defense | 4.627 |
| Veteran stars | × 0.95 | the elephants have 3 stars from earlier battles of a campaign | 4.395 |
| Weather | × 0.8 | it rains | 3.516 |
| Special rules | × 1 | none applies | 3.516 |
| Difficulty | × 0.95 | Easy, and the computer attacks | 3.34 |
| Damage |  | rounded, only here | **3** |

### Worked examples: power, cover and a charge

With average luck.

| Attack | What counts | Calculation | Damage |
| --- | --- | --- | --- |
| Legionaries on warriors | Full power, in the open | (21 - 0) × (1 - 3 / 10) = 14.7 | 15 |
| Legionaries on warriors | The legionaries have 6 health left: 60% power | (21 - 0) × (1 - 3 / 10) × 0.6 = 8.82 | 9 |
| Legionaries on warriors | The warriors stand in woods (2 stars) | (21 - 0) × (1 - 3 / 10) × (1 - 2 / 10) = 11.76 | 12 |
| Heavy cavalry on legionaries | A charge (+30%) | (22 - 4) × (1 - 2 / 10) × 1.3 = 18.72 | 19 |
| Heavy cavalry on legionaries | A charge, with 5 health left: 60% power | (22 - 4) × (1 - 2 / 10) × 0.6 × 1.3 = 11.23 | 11 |
| Archers on levies | Archers with 8 health left, 80% power, at levies in woods | (14 - 1) × (1 - 1 / 10) × 0.8 × (1 - 2 / 10) = 7.49 | 7 |

### Damage, armor and toughness

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Phalanx | foot | 20 | – | 2 | 3 | ships ×0.5 |
| Guards | foot | 21 | – | 3 | 2 | ships ×0.5 |
| Hoplites | foot | 20 | – | 4 | 1 | ships ×0.5 |
| Levies | foot | 14 | – | 1 | 1 | ships ×0.5 |
| Heavy cavalry | horse | 22 | – | 3 | 2 | elephants ×0.5, ships: none, a charge +30% |
| Light cavalry | horse | 18 | – | 0 | 2 | foot ×0.75, elephants ×0.5, ships: none, a charge +15% |
| Horse archers | horse | 10 | 14 | 0 | 2 | ships: none |
| Javelineers | light troops | 10 | 14 | 0 | 2 | ranged: elephants ×1.5, ranged: chariots ×1.5 |
| Archers | light troops | 8 | 14 | 0 | 1 | ranged: elephants ×1.5, ranged: chariots ×1.5 |
| Scythed chariots | chariots | 14 | – | 0 | 2 | foot ×1.5, ships: none |
| Indian chariots | chariots | 10 | 14 | 0 | 3 | ships: none |
| Elephants | elephants | 18 | 10 | 0 | 4 | ships: none, melee: horse ×1.5, melee: light troops ×0.75 |
| War galleys | ships | 12 | – | 0 | 4 | ships ×2 |
| Siege ships | ships | 8 | – | 0 | 4 | ships ×1.5 |
| Troop ships | ships | 9 | – | 0 | 4 | – |
| Wall guards | foot | 14 | 14 | 2 | 1 | ships ×1.5 |
| Siege engines | engines | – | 70 | 3 | 3 | ignores armor and toughness |
| Legionaries | foot | 21 | 14, 2 times a battle | 4 | 2 | ships ×0.5, melee: elephants ×1.25 |
| Triarii | foot | 21 | – | 4 | 1 | horse ×1.25, ships ×0.5 |
| Warriors | foot | 18 | – | 0 | 3 | ships ×0.5, a charge +25% |
| Slingers | light troops | 8 | 13 | 0 | 1 | – |
| Hero | horse | 25 | – | 4 | 3 | elephants ×0.75, ships: none, a charge +30% |

### Damage table: melee

What the equation gives for each pair in the next tile, with the attacker at full power, on open ground, with average luck and no bonuses: all but its first line is then 1. Rows attack, columns are hit, and – is none at all.

| Attacker | Pha | Gua | Hop | Lev | HC | LC | HAr | Jav | Arc | Cha | ICh | Ele | Gal | SSh | TSh | WG | Eng | Leg | Tri | War | Sli | Hero |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phalanx | 13 | 14 | 14 | 17 | 14 | 16 | 16 | 16 | 18 | 16 | 14 | 12 | 6 | 6 | 6 | 16 | 12 | 13 | 14 | 14 | 18 | 11 |
| Guards | 13 | 14 | 15 | 18 | 14 | 17 | 17 | 17 | 19 | 17 | 15 | 13 | 6 | 6 | 6 | 17 | 13 | 14 | 15 | 15 | 19 | 12 |
| Hoplites | 13 | 14 | 14 | 17 | 14 | 16 | 16 | 16 | 18 | 16 | 14 | 12 | 6 | 6 | 6 | 16 | 12 | 13 | 14 | 14 | 18 | 11 |
| Levies | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | 4 | 4 | 4 | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Heavy cavalry | 14 | 15 | 16 | 19 | 15 | 18 | 18 | 18 | 20 | 18 | 15 | 7 | – | – | – | 18 | 13 | 14 | 16 | 15 | 20 | 13 |
| Light cavalry | 8 | 9 | 9 | 11 | 12 | 14 | 14 | 14 | 16 | 14 | 13 | 5 | – | – | – | 11 | 11 | 8 | 9 | 9 | 16 | 10 |
| Horse archers | 6 | 6 | 5 | 8 | 6 | 8 | 8 | 8 | 9 | 8 | 7 | 6 | – | – | – | 7 | 5 | 5 | 5 | 7 | 9 | 4 |
| Javelineers | 6 | 6 | 5 | 8 | 6 | 8 | 8 | 8 | 9 | 8 | 7 | 6 | 6 | 6 | 6 | 7 | 5 | 5 | 5 | 7 | 9 | 4 |
| Archers | 4 | 4 | 4 | 6 | 4 | 6 | 6 | 6 | 7 | 6 | 6 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 4 | 6 | 7 | 3 |
| Scythed chariots | 13 | 13 | 14 | 18 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | – | – | – | 16 | 8 | 12 | 14 | 15 | 13 | 7 |
| Indian chariots | 6 | 6 | 5 | 8 | 6 | 8 | 8 | 8 | 9 | 8 | 7 | 6 | – | – | – | 7 | 5 | 5 | 5 | 7 | 9 | 4 |
| Elephants | 11 | 12 | 13 | 15 | 18 | 22 | 22 | 11 | 12 | 14 | 13 | 11 | – | – | – | 14 | 11 | 11 | 13 | 13 | 12 | 15 |
| War galleys | 7 | 7 | 7 | 10 | 7 | 10 | 10 | 10 | 11 | 10 | 8 | 7 | 14 | 14 | 14 | 9 | 6 | 6 | 7 | 8 | 11 | 6 |
| Siege ships | 4 | 4 | 4 | 6 | 4 | 6 | 6 | 6 | 7 | 6 | 6 | 5 | 7 | 7 | 7 | 75 | 4 | 3 | 4 | 6 | 7 | 3 |
| Troop ships | 5 | 5 | 5 | 7 | 5 | 7 | 7 | 7 | 8 | 7 | 6 | 5 | 5 | 5 | 5 | 6 | 4 | 4 | 5 | 6 | 8 | 4 |
| Wall guards | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | 13 | 13 | 13 | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Legionaries | 13 | 14 | 15 | 18 | 14 | 17 | 17 | 17 | 19 | 17 | 15 | 16 | 6 | 6 | 6 | 17 | 13 | 14 | 15 | 15 | 19 | 12 |
| Triarii | 13 | 14 | 15 | 18 | 18 | 21 | 21 | 17 | 19 | 17 | 15 | 13 | 6 | 6 | 6 | 17 | 13 | 14 | 15 | 15 | 19 | 15 |
| Warriors | 11 | 12 | 13 | 15 | 12 | 14 | 14 | 14 | 16 | 14 | 13 | 11 | 5 | 5 | 5 | 14 | 11 | 11 | 13 | 13 | 16 | 10 |
| Slingers | 4 | 4 | 4 | 6 | 4 | 6 | 6 | 6 | 7 | 6 | 6 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 4 | 6 | 7 | 3 |
| Hero | 16 | 18 | 19 | 22 | 18 | 20 | 20 | 20 | 23 | 20 | 18 | 11 | – | – | – | 21 | 15 | 17 | 19 | 18 | 23 | 15 |

### Worked examples: melee

| Attack | Calculation | In the table |
| --- | --- | --- |
| Legionaries on warriors | (21 - 0) × (1 - 3 / 10) = 14.7 | 15 |
| Warriors on legionaries | (18 - 4) × (1 - 2 / 10) = 11.2 | 11 |
| Heavy cavalry on legionaries | (22 - 4) × (1 - 2 / 10) = 14.4 | 14 |
| Elephants on heavy cavalry | (18 - 3) × (1 - 2 / 10) × 1.5 = 18 | 18 |
| Light cavalry on phalanx | (18 - 2) × (1 - 3 / 10) × 0.75 = 8.4 | 8 |

### Damage table: ranged

The same for a target 2 tiles away or more, with the ranged damage as the base damage.

| Attacker | Pha | Gua | Hop | Lev | HC | LC | HAr | Jav | Arc | Cha | ICh | Ele | Gal | SSh | TSh | WG | Eng | Leg | Tri | War | Sli | Hero |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Horse archers | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | – | – | – | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Javelineers | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 17 | 15 | 13 | 8 | 8 | 8 | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Archers | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 17 | 15 | 13 | 8 | 8 | 8 | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Indian chariots | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | – | – | – | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Elephants | 6 | 6 | 5 | 8 | 6 | 8 | 8 | 8 | 9 | 8 | 7 | 6 | – | – | – | 7 | 5 | 5 | 5 | 7 | 9 | 4 |
| Wall guards | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | 13 | 13 | 13 | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Siege engines | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 |
| Legionaries | 8 | 9 | 9 | 12 | 9 | 11 | 11 | 11 | 13 | 11 | 10 | 8 | 4 | 4 | 4 | 11 | 8 | 8 | 9 | 10 | 13 | 7 |
| Slingers | 8 | 8 | 8 | 11 | 8 | 10 | 10 | 10 | 12 | 10 | 9 | 8 | 8 | 8 | 8 | 10 | 7 | 7 | 8 | 9 | 12 | 6 |

### Worked examples: ranged

| Attack | Calculation | In the table |
| --- | --- | --- |
| Archers on levies | (14 - 1) × (1 - 1 / 10) = 11.7 | 12 |
| Archers on legionaries | (14 - 4) × (1 - 2 / 10) = 8 | 8 |
| Legionaries on warriors | (14 - 0) × (1 - 3 / 10) = 9.8 | 10 |
| Javelineers on elephants | (14 - 0) × (1 - 4 / 10) × 1.5 = 12.6 | 13 |
| Siege engines on hoplites | 70: armor and toughness are ignored | 70 |

## 5. Ground

The number is what a tile costs to enter, and – means that the unit cannot go there. The letters are those of [the units](#1-the-units). Each ★ takes 10% off a hit on a unit there. Each 💀 is the opposite: a unit there is hit 10% harder by anyone who is not in the same kind of ground.

### Terrain table

| Terrain | Cover | Nerve | Pha, Gua, Hop, Lev, Jav, Arc, Leg, Tri, War, Sli | HC, LC, HAr, Hero | Cha, ICh, Eng | Ele | Gal, SSh, TSh | WG |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Plain | – | – | 1 | 1 | 1 | 1 | – | 1 |
| Road | – | – | 1 | 1 | 1 | 1 | – | 1 |
| Woods | ★★ | – | 1 | 2 | – | 2 | – | 1 |
| Hill | ★★ | – | 2 | 2 | 3 | 2 | – | 2 |
| Stream | – | – | – | – | – | – | – | – |
| Deep water | – | – | – | – | – | – | 1 | – |
| Ford | – | – | 2 | 2 | 3 | 2 | – | 2 |
| Bridge | – | – | 1 | 1 | 1 | 1 | – | 1 |
| Village | ★★★ | +1 | 1 | 1 | 2 | 1 | – | 1 |
| Wall | ★★★ | – | 1 | 2 | – | – | – | 1 |
| Iron spikes | -💀💀 | – | 2 | – | – | – | – | 2 |
| Soft ground | – | – | 2 | 3 | – | 3 | – | 2 |
| Cliff | – | – | – | – | – | – | – | – |
| City wall | ★★★ | +1 | – | – | – | – | – | 1 |
| Breach | ★ | – | 2 | – | – | – | – | 2 |
| Objective | – | – | 1 | 1 | 1 | 1 | – | 1 |

## 6. The battles

A battle can also be won by breaking the enemy army: it breaks when the health it has left falls below its share of all that it has brought to the field.

| Battle | First | Turns | Time runs out | Goals | Breaks below |
| --- | --- | --- | --- | --- | --- |
| Chaeronea | Macedonian | 9 | Greek | Macedonian: take The road to Thebes | 20% each |
| The Granicus | Macedonian | 9 | Persian | Macedonian: take The ridge | 20% each |
| Issus | Macedonian | 10 | Persian | Macedonian: take Darius's chariot; Persian: do not lose King's Kinsmen | 20% each |
| Tyre | Macedonian | 14 | Tyrian | Macedonian: take The temple of Melqart | 20% each |
| Gaugamela | Macedonian | 14 | Persian | Macedonian: take Darius's chariot; Persian: take Macedonian camp; Persian: do not lose King's Kinsmen | 20% each |
| The Persian Gates | Macedonian | 6 | Persian | Macedonian: take The Persian camp | 20% each |
| The Hydaspes | Macedonian | 10 | Indian | Macedonian: take Porus's standard; Indian: do not lose Porus's Elephant | 20% each |
| The Trebia | Roman | 10 | Carthaginian | Roman: get 4 units off the map | 20% each |
| Lake Trasimene | Carthaginian | 8 | Roman | Roman: do not lose Flaminius's Escort | 20% each |
| Cannae | Roman | 10 | Carthaginian | Roman: take Hannibal's standard | 20% each |
| Syracuse | Roman | 14 | Syracusan | Roman: take The market of Achradina | 20% each |
| The Metaurus | Roman | 10 | Carthaginian | Roman: take Hasdrubal's camp | 20% each |
| Ilipa | Roman | 10 | Carthaginian | Roman: take Hasdrubal's camp | 20% each |
| Zama | Roman | 11 | Carthaginian | Roman: take Hannibal's camp | 20% each |

An army that wins when time runs out does not break while its objective is untouched ([RULES.md, chapter 10](../RULES.md#10-winning)). At the Trebia and at Lake Trasimene some men are still to come when the battle begins, and it keeps that secret: a player alone against the computer is told only if they are the player's own.

## 7. Commanders

A commander's units have more Nerve while the commander is on the field ([RULES.md, chapter 8](../RULES.md#8-commanders)). An advantage of their own is given to them battle by battle:

**When a commander falls.** If the unit a commander is with is destroyed or routed by an attack or by the answer to one, the units under that commander make a nerve check at once:

1. The commander has to be on the map with a unit of their own. Several units led by "Driver of the elephants" or "Libyan captain" have no one man to lose.
2. The units that the commander leads make the check. For a king or a hero it is the whole army.
3. Each holds as many times in 10 as its own Nerve says. Nothing counts for or against it: no commander, no friend beside it, no wall.
4. A unit that fails within 3 tiles of where the commander stood is **routed**. One farther off is **pinned** and does not move on its side's next turn, or for the rest of this one if it is its side's turn and it has not moved yet.
5. A unit that is routed by this sets off no more checks, unless it has a commander of its own with it.
6. Units that are running already and ships make no check. Where the fall of a commander ends the battle, it ends at once.

### Famous commanders

| Commander | Known for | Their units | Stand firm | At |
| --- | --- | --- | --- | --- |
| Philip | Gives ground in good order | -15% damage taken | – | Chaeronea |
| Alexander | Leads the charge himself | +15% damage dealt | – | Chaeronea, The Granicus, Issus, Gaugamela, The Persian Gates, The Hydaspes |
| Theagenes | The Sacred Band does not give ground | -15% damage taken | – | Chaeronea |
| Parmenion | Sixty-five years old, and never yet surprised | -15% damage taken | – | The Granicus |
| Memnon | Has fought Macedonians before, and won | -15% damage taken | – | The Granicus |
| Spithridates | Rides for the king himself | +15% damage dealt | – | The Granicus |
| Parmenion | Sixty-six years old, and never yet surprised | -15% damage taken | – | Issus |
| Nabarzanes | Nearly all of the cavalry, in one place | +15% damage dealt | – | Issus |
| Oxathres | Stands in front of his brother | -15% damage taken | – | Issus |
| Alexander | First across the gangway | +15% damage dealt | – | Tyre |
| Azemilcus | Nowhere else to go | -15% damage taken | – | Tyre |
| Parmenion | Seventy years old, and never yet surprised | -15% damage taken | – | Gaugamela |
| Bessus | The best cavalry of the empire | +15% damage dealt | – | Gaugamela |
| Mazaeus | Knows this ground | +15% damage dealt | – | Gaugamela |
| Craterus | Has been waiting for the trumpets | +15% damage dealt | – | The Persian Gates |
| Ariobarzanes | Has beaten him here once already | -15% damage taken | – | The Persian Gates |
| Coenus | Sent round the far wing | +15% damage dealt | – | The Hydaspes |
| Seleucus | Opens the ranks for an elephant, and closes them behind it | -15% damage taken | – | The Hydaspes |
| Porus | Does not leave the field | -15% damage taken | – | The Hydaspes |
| Sempronius | Wants this over before the elections | +15% damage dealt | – | The Trebia |
| Hannibal | Has had breakfast | -15% damage taken | – | The Trebia |
| Mago | From behind | +15% damage dealt | – | The Trebia |
| Flaminius | In a hurry | +15% damage dealt | – | Lake Trasimene |
| Hannibal | Above the mist | +15% damage dealt | – | Lake Trasimene |
| Maharbal | Closes the door | +15% damage dealt | – | Lake Trasimene |
| Paullus | Was against this | -15% damage taken | – | Cannae |
| Servilius | Straight through the middle | +15% damage dealt | – | Cannae |
| Hannibal | Has thought about it | -15% damage taken | – | Cannae |
| Maharbal | In a hurry | +15% damage dealt | – | Cannae |
| Libyan captain | In Roman armor | -15% damage taken | – | Cannae |
| Captain of horse | Round the back | +15% damage dealt | – | Cannae |
| Marcellus | The Sword of Rome | +15% damage dealt | – | Syracuse |
| Archimedes | Has worked it out | +15% damage dealt | – | Syracuse |
| Epicydes | Behind a good wall | -15% damage taken | – | Syracuse |
| Nero | Has marched for a week | +15% damage dealt | – | The Metaurus |
| Livius | Not in a hurry | -15% damage taken | – | The Metaurus |
| Hasdrubal | Barca | -15% damage taken | – | The Metaurus |
| Scipio | Has had breakfast | +15% damage dealt | – | Ilipa |
| Marcius | Saved this army once already | +15% damage dealt | – | Ilipa |
| Masinissa | Will remember this | +15% damage dealt | – | Ilipa |
| Libyan captain | The best men Hasdrubal has | -15% damage taken | – | Ilipa |
| Scipio | Has thought about elephants beforehand | -15% damage taken | – | Zama |
| Laelius | Comes back | +15% damage dealt | – | Zama |
| Centurion of the Fifth | Has been waiting for this for fourteen years | -15% damage taken | – | Zama |
| Hannibal | Seventeen years together | -15% damage taken | – | Zama |
| Celtic chief | Has been paid in advance | +15% damage dealt | – | Zama |
