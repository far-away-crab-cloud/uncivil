# (Un)Civilization

A turn-based tactics game of seven eras (Alexander, Rome and Carthage, Julius Caesar, the Crusades, Japan, Napoleon, the American Civil War), in the browser (Phaser, TypeScript, Vite).

Before you start on anything, read these:

- [README.md](README.md): what the game does, how it is laid out, and how it is run. Keep it current with what you change.
- [TESTING.md](TESTING.md): what to run here, what is left to GitHub, and the rules for tests.
- [TODO.md](TODO.md): what is planned, and what was decided against. Keep it current.

Upstream first: work goes to `main`, which is the next version, and is carried back from there to `v1.x` or an older release's branch if it is needed, never the other way. A change that goes into an old branch alone is an exception, for what `main` has no use for, and is noted as one: otherwise the next version loses it. What is merged into `main` is published at `/next/` only: the released game at the top of the site changes when a release is published on GitHub (until 2.0.0, when `v1.x` changes). Both branches change only by pull requests: README.md, Branches and releases, says how a fix or a release gets there.

What belongs to the American Civil War goes into `uncivil/`, and nothing new that names it goes into `src/`: README.md, One engine, more than one war. `tests/setting.test.ts` fails otherwise. A side is never spelled out in `src/`: ask `src/engine/sides.ts` (`SIDES`, `otherSide`, `forBoth`, `SIDE[side].name`). A kind of unit is never named in `src/engine`: ask `src/engine/kinds.ts` what it can do (`can(unit.type, 'sails')`), and give a new ability to the kinds that have it in `uncivil/src/units.ts`.

And when it concerns them:

- [RULES.md](RULES.md): the rules of play, as for a tabletop game: what holds in every battle first, then a part for each war. The rules may be changed there first, and the code follows: when it was edited, or its test fails, do what its last section says. Changing a rule in the code changes it there, in the same commit.
- [CHANGES.md](CHANGES.md): add major gameplay changes, at the top, under the version that brings them. No jokes, no small fixes.
- [TACTICS.md](TACTICS.md): before changing how the computer chooses its moves; and [STRATEGIES.md](STRATEGIES.md) for what its commander can do with a whole army.
- [TRAITS.md](TRAITS.md): before changing what a commander's traits do.
- [LEVELS.md](LEVELS.md): before touching the balance or the difficulty.
- [UI.md](UI.md): before adding or changing a screen, a box, a list or a button.
- [STYLE.md](STYLE.md): before writing or changing orders, narration or dialog.
- [HUMOR.md](HUMOR.md): the same, for the jokes.
- [SEO.md](SEO.md): before adding or changing a page of the site, or what `index.html` tells search engines; and when a battle, a person or a place is added, for what the site then needs.
