# Rules of play: the ancient battles

What is different in Rather Ancient. The two games on this engine share one book of rules, [RULES.md](../RULES.md): the turn, moving, attacking and firing back, Nerve, facing, capturing, winning and difficulty are there, and hold here too. This file has the ancient units and ground, and what each unit can do.

**This is the place to change them.** Edit a number here and ask a Claude Code session to bring the game in line. `SETTING=macedon npx vitest run macedon/tests/rulebook.test.ts` compares every table with the code. After a change in the code, the same command with `UPDATE_RULES=1` writes the tables anew.

## 1. The units

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve | Special |
| --- | --- | --- | --- | --- | --- | --- |
| Phalanx (Pha) | 3 | 1 | yes | yes | 7 | Hedge of pikes |
| Guards (Gua) | 3 | 1 | yes | yes | 8 | – |
| Hoplites (Hop) | 3 | 1 | yes | yes | 6 | – |
| Levies (Lev) | 3 | 1 | yes | yes | 4 | – |
| Heavy cavalry (HC) | 6 | 1 | yes | no | 7 | – |
| Light cavalry (LC) | 7 | 1 | yes | no | 5 | – |
| Horse archers (HAr) | 7 | 1–2 | yes | no | 5 | – |
| Javelineers (Jav) | 4 | 1–2 | yes | no | 5 | – |
| Archers (Arc) | 3 | 1–2 | no | no | 5 | – |
| Scythed chariots (Cha) | 6 | 1 | yes | no | – | One charge |
| Elephants (Ele) | 3 | 1 | yes | no | 6 | Frightens horses |
| War galleys (Gal) | 5 | 1 | yes | no | 6 | – |
| Siege ships (SSh) | 3 | 1 | yes | no | 6 | Batters walls |
| Troop ships (TSh) | 4 | 1 | yes | no | 6 | Lands troops |
| Wall guards (WG) | 3 | 1–2 | yes | yes | 6 | Stands on a city wall |
| Siege engines (Eng) | 1 | 2–6 | no | no | 6 | Batters walls, Throws over cover, Stones scatter |
| Legionaries (Leg) | 3 | 1 | yes | yes | 6 | Line relief |
| Triarii (Tri) | 3 | 1 | yes | yes | 8 | Line relief |
| Warriors (War) | 4 | 1 | yes | yes | 5 | Gives ground |
| Slingers (Sli) | 4 | 1–3 | no | no | 5 | – |
| Hero (Hero) | 6 | 1 | yes | no | 8 | Hero |

- **Nerve** is how many times in 10 a unit holds when it is hit hard. Scythed chariots make no nerve checks, and neither do ships when they are hit.
- **Moves and attacks:** a unit with "no" may move, or attack, but not both in one turn, and it does not fire back.
- **Mounted units** cannot take an objective, and nor can elephants, ships, engines, or men who only throw and shoot. Men on foot with a shield and a spear or a sword can.

## 2. What each can do

The full wording of these rules is in [RULES.md, chapter 16](../RULES.md#16-rules-that-no-unit-of-this-war-uses).

- **Hedge of pikes:** a phalanx takes 30% less damage from an enemy in the tile in front of it, and more than others do from one at its side or behind it.
- **One charge:** scythed chariots do full damage in their first attack. After that, and when they answer an attack, they do 25% of it.
- **Frightens horses:** cavalry, chariots and heroes have 2 less Nerve beside an enemy elephant. An elephant that is routed runs through its own side's units beside it, and each loses 1.5 health.
- **Hero:** a friendly unit beside him has 2 more Nerve. If he falls, his units lose his command, and the battle goes on unless [the battle](#6-the-battles) says otherwise.
- **Line relief:** legionaries and triarii can change places with a worn unit beside them that is one of the two, even if it has attacked this turn.
- **Gives ground:** warriors can be told to step back. Until their next turn an attack on their front does 40% less damage and does not test their Nerve, and the attacker has to follow them.

## 3. Sieges

1. **The wall.** Only wall guards can stand on a city wall, and nobody can cross it. Every tile of it has a strength. At Tyre the wall has a strength of 20, at Syracuse 20, and 15 at the gate. A bar over a tile that has been hit shows what is left.
2. **Battering.** Siege ships and siege engines attack a wall like any other target. A blow takes up to 5 off it, less if the unit is hurt, and does the unit's full damage to whoever stands on that part. They cannot batter a wall of their own side.
   - A siege ship has to touch the wall, and a corner is enough.
   - A siege engine throws 2 to 6 tiles, so it can stay out of reach: wall guards on it reach 2. It throws over the wall too, at anybody in range inside the city.
3. **A breach.** At 0 the tile is a breach for the rest of the battle. Men on foot can climb it, and horses, chariots, elephants and engines cannot.
4. **Stones go wide.** A stone thrown at a unit does huge damage, but hits the tile it is aimed at only 40% of the time. Otherwise it comes down on one of the tiles around it, and whoever is there takes all of it, one's own men too. A stone thrown at a wall never misses.
5. **Landing.** A troop ship beside a breach, a quay or a beach can put its men ashore, and is those men from then on. Troops aboard are lost with their ship.

## 4. Damage

How a hit is worked out is in [RULES.md](../RULES.md#damage). The table has the base damage of a unit at full health on open ground, before anything a unit can do is counted. Rows attack, columns are hit, and – is none at all.

The numbers are low: men with shields, fighting hand to hand, wear each other down slowly. (In the code each is written at twice its size and multiplied by 0.5.) The stones of siege engines are the exception, and are meant to be terrible.

### Damage table

| Attacker | Pha | Gua | Hop | Lev | HC | LC | HAr | Jav | Arc | Cha | Ele | Gal | SSh | TSh | WG | Eng | Leg | Tri | War | Sli | Hero |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phalanx | 20 | 20 | 21 | 28 | 20 | 20 | 15 | 20 | 25 | 23 | 13 | 5 | 5 | 5 | 20 | 25 | 20 | 21 | 24 | 25 | 15 |
| Guards | 19 | 20 | 21 | 28 | 19 | 21 | 16 | 23 | 26 | 23 | 13 | 5 | 5 | 5 | 23 | 26 | 20 | 21 | 24 | 26 | 14 |
| Hoplites | 17 | 18 | 20 | 26 | 17 | 19 | 14 | 21 | 25 | 20 | 11 | 5 | 5 | 5 | 21 | 25 | 18 | 20 | 23 | 25 | 13 |
| Levies | 9 | 9 | 11 | 18 | 9 | 11 | 8 | 14 | 18 | 13 | 5 | 3 | 3 | 3 | 14 | 18 | 9 | 11 | 14 | 18 | 7 |
| Heavy cavalry | 13 | 18 | 18 | 30 | 20 | 25 | 25 | 30 | 33 | 25 | 8 | – | – | – | 30 | 33 | 18 | 18 | 24 | 33 | 15 |
| Light cavalry | 8 | 10 | 11 | 20 | 14 | 19 | 21 | 25 | 28 | 23 | 5 | – | – | – | 25 | 28 | 10 | 11 | 16 | 28 | 11 |
| Horse archers | 8 | 8 | 9 | 14 | 10 | 13 | 13 | 13 | 14 | 15 | 13 | – | – | – | 13 | 14 | 8 | 9 | 12 | 14 | 8 |
| Javelineers | 9 | 9 | 10 | 15 | 11 | 13 | 11 | 14 | 15 | 25 | 20 | 10 | 10 | 10 | 14 | 15 | 9 | 10 | 13 | 15 | 8 |
| Archers | 9 | 9 | 10 | 16 | 11 | 13 | 12 | 14 | 15 | 23 | 18 | 11 | 11 | 11 | 14 | 15 | 9 | 10 | 13 | 15 | 8 |
| Scythed chariots | 15 | 18 | 20 | 30 | 13 | 13 | 10 | 10 | 15 | 15 | 5 | – | – | – | 10 | 15 | 18 | 20 | 25 | 15 | 9 |
| Elephants | 18 | 18 | 20 | 28 | 25 | 25 | 15 | 13 | 15 | 20 | 18 | – | – | – | 13 | 15 | 18 | 20 | 24 | 15 | 19 |
| War galleys | 7 | 7 | 7 | 10 | 7 | 8 | 7 | 9 | 10 | 8 | 5 | 20 | 25 | 28 | 8 | 8 | 7 | 7 | 9 | 10 | 5 |
| Siege ships | 3 | 3 | 3 | 5 | 3 | 3 | 3 | 4 | 5 | 4 | 2 | 5 | 5 | 5 | 120 | 4 | 3 | 3 | 4 | 5 | 2 |
| Troop ships | 4 | 4 | 4 | 6 | 4 | 4 | 4 | 5 | 6 | 5 | 3 | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 5 | 6 | 3 |
| Wall guards | 7 | 7 | 8 | 13 | 12 | 14 | 12 | 14 | 15 | 20 | 13 | 11 | 15 | 15 | 15 | 17 | 7 | 8 | 11 | 15 | 9 |
| Siege engines | 110 | 110 | 110 | 115 | 110 | 115 | 110 | 115 | 115 | 110 | 100 | 105 | 105 | 105 | 115 | 110 | 110 | 110 | 113 | 115 | 83 |
| Legionaries | 18 | 20 | 21 | 28 | 18 | 20 | 15 | 23 | 26 | 23 | 16 | 5 | 5 | 5 | 23 | 26 | 20 | 21 | 24 | 26 | 14 |
| Triarii | 18 | 19 | 21 | 27 | 22 | 24 | 17 | 21 | 25 | 23 | 15 | 5 | 5 | 5 | 21 | 25 | 19 | 21 | 24 | 25 | 17 |
| Warriors | 14 | 16 | 18 | 24 | 14 | 17 | 13 | 22 | 25 | 18 | 9 | 4 | 4 | 4 | 22 | 25 | 16 | 18 | 21 | 25 | 11 |
| Slingers | 7 | 7 | 8 | 14 | 9 | 12 | 11 | 13 | 14 | 17 | 12 | 7 | 7 | 7 | 13 | 14 | 7 | 8 | 11 | 14 | 7 |
| Hero | 16 | 23 | 24 | 35 | 24 | 29 | 29 | 34 | 36 | 28 | 12 | – | – | – | 34 | 36 | 23 | 24 | 30 | 36 | 18 |

## 5. Ground

The number is what a tile costs to enter, and – means that the unit cannot go there. The letters are those of [the units](#1-the-units). Each ★ takes 10% off a hit on a unit at full health. Each 💀 is the opposite: a unit there is hit 10% harder by anyone who is not in the same kind of ground.

### Terrain table

| Terrain | Cover | Nerve | Pha, Gua, Hop, Lev, Jav, Arc, Leg, Tri, War, Sli | HC, LC, HAr, Hero | Cha, Eng | Ele | Gal, SSh, TSh | WG |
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
