# Macedon

A second war on the same engine: Alexander against Persia. `macedon/` is the project's name for its tree, as `uncivil/` is for the American Civil War's; a player never sees either. The game's own title is not chosen.

Nothing is built yet. This file is the list of what one battle needs, so that the cost is known before it is begun. The first battle is Gaugamela (331 BC).

Before any of it: the engine has to take a second war at all. [../TODO.md](../TODO.md), "Another war on the same engine", has what is left of that, in order.

## Decided for now

- **One art style only: the big heads.** Every unit is one big cartoon figure with a big head, like the Civil War's Army style Big heads (`uncivil/art/pixellab/sets/giants-*.png`), and the portraits and menu pictures are cartoons to match. No counters, no small figures, no other Army styles. Others may be chosen later.
- **Where it is played:** `https://uncivil.zaptillion.net/macedon/`, a folder of the Civil War game's site, until it has a name and a place of its own. Nothing is published there yet: the site is built from `v1.x`, and that build must also make this folder, or the next release wipes it.
- **The sheets** of both armies are in `macedon/art/pixellab/sets/` (`giants-macedon.png`, `giants-persia.png`): 256 by 256, sixteen cells of 64, all facing right.

## What Gaugamela needs made

About 50 to 60 finished pictures and sounds. With the tries that are thrown away, plan on 100 to 120 generations. The counts are rough, and for one style of art only.

### The units: about 14 pictures

One picture for each kind of unit of each army. The silhouettes and the counters are cut from these by script, as they are for the Civil War.

Alexander's army:

- [ ] The phalanx (foot companions with the long pike)
- [ ] Hypaspists (shield bearers)
- [ ] Companion cavalry
- [ ] Thessalian cavalry
- [ ] Light horse (scouts and lancers)
- [ ] Javelin men (the Agrianians)
- [ ] Archers

Darius's army:

- [ ] The royal guard on foot
- [ ] Greek mercenaries
- [ ] Levy infantry
- [ ] Heavy cavalry (Bactrians and others in armor)
- [ ] Steppe cavalry (Scythians)
- [ ] Scythed chariots
- [ ] Elephants (Arrian counts 15; whether they fought is not known, so they may be left out)
- [ ] Archers

Each further Army style (Realistic, Comic book, Cats and the rest) is another sheet of all of these. None is planned for the first battle.

### The people: about 14 portraits

- [ ] Alexander
- [ ] Parmenion, who led the left
- [ ] Philotas, who led the Companions
- [ ] Hephaestion
- [ ] Craterus
- [ ] Cleitus
- [ ] Coenus
- [ ] Perdiccas
- [ ] Nicanor, who led the hypaspists
- [ ] Darius
- [ ] Bessus, who led the Persian left
- [ ] Mazaeus, who led the Persian right
- [ ] Two or three more of Darius's commanders, to be chosen from the sources when the battle is laid out

### The sounds: 6 to 8

- [ ] Spears and shields meeting
- [ ] A cavalry charge without gunfire
- [ ] Arrows
- [ ] Javelins
- [ ] Chariots
- [ ] Elephants, if they are in
- [ ] Horns and trumpets, for the start of a turn and for the end of the battle

The engine's sounds for footsteps, hooves and water can be used as they are.

### The main menu: 2 or 3 pictures

- [ ] Alexander and Darius facing each other, as the two generals do now
- [ ] A title picture

### The music: 4 to 6 pieces

- [ ] The menu
- [ ] One for each army
- [ ] Victory
- [ ] Defeat

The Civil War's tunes are real songs of its time, written out as notes. Almost no music is left from Alexander's time, so these are newly composed or generated, and the game says so where it credits them.

### The rest: a handful

- [ ] The plain's ground, if the fields the engine has do not pass for it
- [ ] A map for the campaign screen
- [ ] The standards of the two armies

## The rules it needs

Most of these kinds fit the rules as they are: how far a unit moves and reaches, its Nerve, what it does to each other kind, and attacks from the side and from behind. Three things have no rule yet. They are built in the engine, for any war, and name none: each is something a kind can do (`Trait` in `src/engine/kinds.ts`), and this tree only says which of its kinds have it. [../TODO.md](../TODO.md) lists them as the engine's work.

- [ ] **Strong to its front,** for the phalanx: very strong to its front, weak at its sides. The facing rule gives more damage from the side and from behind, but nothing makes one kind harder to hurt from the front than the others.
- [ ] **Spent after one charge,** for the scythed chariots: one charge straight ahead, and spent after it. They do little once the line in front of them opens lanes to let them through, as Alexander's did.
- [ ] **Frightens horses,** for the elephants: cavalry near them is less steady, and hit hard they may run back through their own line. Only if they are in the battle at all.

## What it needs written

- [ ] The kinds of unit and what each can do (`macedon/src/units.ts`, as `uncivil/src/units.ts`).
- [ ] The two sides, with their words, colors and shapes (`macedon/src/sides.ts`). The shapes must tell them apart without color.
- [ ] The battle: the ground, both armies as they stood, the objectives, and what ends it.
- [ ] Orders, narration and the notes of each kind of unit, by STYLE.md.
- [ ] The real losses, with their sources. The ancient figures disagree widely, and the game says so.

## To decide

- The game's title, and where it is published.
- Whether Gaugamela stands alone or opens a campaign (the Granicus and Issus come before it).
- Whether the crab walks into this war too.
