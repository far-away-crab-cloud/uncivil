# Traits

What a commander is like, as the computer plays him. Every commander has the same nine traits, each from 1 to 5. What he can do with an army is in [STRATEGIES.md](STRATEGIES.md), and how the computer picks each move in [TACTICS.md](TACTICS.md).

- **A trait is what somebody is like,** not one thing he does in one battle. No trait names a strategy or a map.
- **The levels go by history,** never by balance. They are in `scenario/manners.ts` of each war, each with what it is based on.
- **One rating per person,** in every battle. A battle names who commands in `chief`. In the arena the player can set the levels for one game.
- **A commander nobody has rated** plays the usual way, and has no traits on his page.
- A trait is only used through `mannerOf`, `mannerIn` or `mannerFor`. `src/engine/manner.ts` turns the levels into the numbers below.

## What each one does

| Trait | Levels 1 to 5 | Usual | What it does |
|---|---|---|---|
| Judgment | 0, 0.3, 0.6, 0.8, 1 | 0 | How well he sees through a decoy or a front that looks weak, and how well he defends his own objectives while he attacks ([below](#who-comes-back-to-defend)). At 5 nothing deceives him. |
| Timing | 0, 0.25, 0.5, 0.75, 1 | 0 | How well he sees the moment to strike, and how promptly he acts on it ([below](#the-moment-to-strike)). From 0.75 he also keeps to a breakthrough once his assault group is in, and counts 3 or more tiles in a row with no enemy as a gap. |
| Courage | 2, 1.5, 1, 0.75, 0.5 | 1 | How much danger to the unit he fights with counts: below 1 only while he goes in with a strategy whose second phase has begun, above 1 always. Only where he is on the map in person. |
| Tenacity | 0.8, 1.2, 2, 3, Infinity | Infinity | How many times as strong as his own units within 2 tiles of him the enemies there have to be before he draws back up to 3 tiles, with up to 2 units next to him (`src/engine/tenacity.ts`). Only where he is on the map in person. Where losing his unit loses the battle, it also sets how much he minds a tile the enemy could reach next turn: 1.5, 1.5, 1, 0.7 or 0.7 times as much as usual. |
| Caution | 1, 1.2, 1.5, 1.7, 2 | 1.5 | How many times as strong as the enemy he wants to be before he attacks. It also changes when a second phase starts. |
| Patience | 0, 1, 2, 3, 4 | 2 | How many turns he waits for his units to come up. |
| Stubbornness | 0.3, 0.4, 0.5, 0.7, 1 | 1 | How bad an attack has to go before he calls it off ([below](#when-he-calls-it-off)). 1 means he never does. It is also how much better another strategy has to fit before he leaves the one he has: 0.1, 0.25, 0.4, 0.6 or 0.8, usually 0.5. |
| Reserve | 0, 0.07, 0.13, 0.19, 0.25 | 0 | The share of his army, rounded, that he can send back to defend on top of those his judgment sends. |
| Overconfidence | 0, 0.25, 0.5, 0.8, 1 | 0 | How much his numbers lower the odds he wants, and how many cavalry units he sends after a decoy. It hides what the enemy is up to from him: he counts up to 60% less of those who come for his objectives, and reads their signs up to 60% worse. Where losing his unit loses the battle, it is also how many tiles beyond his post he goes to attack while his army is the stronger: 0, 0, 1, 1 or 2. He never does so where more than one enemy unit at full health could reach him next turn. |

## Who comes back to defend

A general who attacks also has to hold what is his. How well he does it goes by his Judgment (`WARY`, `reckons` and `atHome` in `src/engine/hunch.ts`), and a general without traits does it like Judgment 3.

- **How early he sees it:** he notices an enemy unit that could be at his objective in 1 turn with Judgment 1, and in up to 5 turns with Judgment 5.
- **Who is really coming:** each turn he looks where every enemy unit has moved since the last one. With Judgment 5 he counts only those that have come closer to the objective, or could be there next turn. The poorer his judgment, the more he also counts those that only pass by, and the more he overrates those that do come: by up to 75% with Judgment 1. So a few units that only pretend to attack draw more men away from a poor general.
- **How many he sends:** enough to stop those he reckons with: 0.8 times as strong, whatever his Caution, because they stand there and the enemy has to attack them. At the most it is 25% of his attackers with Judgment 1, 41% with 3, 63% with 4, and with 5 all of them if it takes that many.
- **Who has the initiative:** he sends nobody back for an enemy who would get there less than a turn before half of his own army is at the nearest objective it wants, or after that. That enemy has to turn around himself, or loses his own objective first (`GUARD` and `INITIATIVE` in `src/engine/commander.ts`).
- **When they go:** the nearest first and the cavalry last, and each only when he would be too late if he left a turn later. Until then he goes on attacking.

## The moment to strike

An army usually gathers before it goes in. A general with good timing sees when it is better not to wait (`isMoment` and `late` in `src/engine/commander.ts`).

- **The moment** is when at least 30% of his attackers could be upon a part of the enemy's army next turn, and are at least 0.8 times as strong as that part with everybody within 2 tiles who would help it. Cover counts for the enemy, and one that is not ready counts half. So it comes when the enemy is split up or worn. A trap, or a strategy that meets a threat first, waits for its own trigger all the same.
- **Whether he sees it:** each turn the chance is his timing, from 0% at 1 to 100% at 5.
- **How promptly he goes:** when the time has come, by plan or because he sees the moment, he goes in that same turn with a chance of 10% at 1, 55% at 3 and 100% at 5. If he doesn't, he tries again the next turn. An attack that has begun goes on, and in the last turns nobody hesitates.

## When he calls it off

An attack that has begun goes on until it has won or the general gives it up (`FAILED` and `drawnOff` in `src/engine/commander.ts`). He does so when one of these is true, and then nobody goes in for 2 turns:

- **It costs too much:** since it began his army has lost a bigger share than the enemy's, by his Stubbornness less 0.2. So at 1 a difference of 10% is enough, at 3 it takes 30%, and at 5 he never gives up.
- **Too few are left in it:** fewer than 1.3, less his Stubbornness, of those he wants for it. That is all of them at 1, 80% at 3 and 60% at 4. It counts also when he has sent some of them home to defend, which is why good judgment needs it: whoever sends men back and attacks with the rest loses both.

In the last turns nobody gives up.

## Where each one is used

| Trait | In the code |
|---|---|
| Judgment | `atHome`, `reckons` and `readsRight` in `src/engine/hunch.ts`; what he believes in `src/engine/belief.ts` |
| Timing | `isMoment` and `late` in `src/engine/commander.ts`; breaking through the middle in `src/engine/strategies.ts` |
| Courage | `courageOf` in `src/engine/targets.ts` |
| Tenacity | `src/engine/tenacity.ts`; `preciousWay` in `src/engine/commander.ts` |
| Caution | the odds in `takeWith` in `src/engine/commander.ts`; when he acts on a hunch, in `src/engine/hunch.ts` |
| Patience | `takeWith` in `src/engine/commander.ts`, `waits` in `src/engine/strategies.ts` |
| Stubbornness | `drawnOff` in `takeWith`; `keeps` when he picks a strategy |
| Reserve | `reserveOf` and the guards in `takeWith` |
| Overconfidence | `mannerOf` and the decoys in `src/engine/commander.ts`; `reckons` and `readsRight` in `src/engine/hunch.ts` |

On screen they are on a commander's page (`src/ui/traitList.ts`) and on the Traits tab of the arena.

## How much each one matters

Measured in the arena on January 1, 2027: two commanders alike in everything but one trait, Medium otherwise, with the same five units of hoplites and three of cavalry on a plain field, changing ends. With 96 games a pair 10% either way is luck, with 288 about 6%. All of them began from the same lineup on the same ground, where only the luck differs, so a small change can turn most of them at once: compare commanders over many armies, formations and grounds instead, a few games on each.

| Trait | Games won | Against | Games |
|---|---|---|---|
| Judgment 5 | 56% | 3 | 864 |
| Timing 5 | 62% | 3 | 288 |
| Timing 5 | 88% | 1 | 288 |
| Reserve 5 | 55%, within luck | 1 | 192 |
| Overconfidence 1 | 80% | 5 | 288 |
| Stubbornness 1 | 47% | 5 | 288 |
| The plain Strong | 69% | the plain Medium | 96 |

- **Courage and Tenacity** do nothing in the arena, where nobody is on the map in person.
- **Stubbornness** decides nothing by itself there: 1 against 5 is about even. But calling off an attack matters for Judgment: without that rule Judgment 5 won only 47% against 3.
- **Caution and Patience** have their best level in the middle, and not at 5: whoever waits for two to one gives the other the first blow.
- **Overconfidence** is the one trait that is better low.
