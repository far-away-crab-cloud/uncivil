# How the interface looks and behaves

Read this before adding or changing a screen, a box, a list or a button, so that new ones match the old. It says how things
are now, and what was asked for along the way. What the text itself says is in [STYLE.md](STYLE.md). When something
here changes, change it here in the same commit.

## The look

- **Bright and bold, like a handheld game.** Everything has a thick navy edge (`EDGE`) and a hard shadow. Buttons are plates that lean to the
  right, with a darker lip at the foot (`drawPlate`); panels are cream with round corners (`panel`), dialog boxes have a blue frame, and headings sit on plaques.
  Quiet blue and red stripes are behind the menus (`drawBackdrop`); the main menu has the bright ones, with the two generals, Grant and Lee. A game may have a picture of its own over the whole main menu instead (`scene` in its `ui/pictures.ts`), as (Un)Civilization has: the name goes over it, the buttons in one or two rows under the faces, and nothing may stand over a face, on a phone neither. The colors are in
  `src/ui/theme.ts` and `LOOKS` in `src/ui/widgets.ts`, and `uncivil/art/build_interface.py` makes the pieces. No brown, no wood.
- **One pixel lettering** everywhere, through `lettering(size)`. Only newspaper headlines have a face of their own.
- The screen is 1280 by 720 in the game's own measure, whatever the window. The map is on the left, with the side panel to
  its right.
- **Button colors mean something:** gold is the one most players want next, or the tab that is open; cream is an ordinary one; blue
  and red belong to the Union and the Confederacy, and blue also to a second kind of action, such as loading a file. At most one gold button on a
  screen, besides tabs. Red is also for what can't be undone, such as deleting a profile.
- **Never by color alone.** Some players are colorblind. Sides are also a square and a circle, and figures that face west or east. The letters U and C are an option, off by default. A
  condition also has a mark or a word, and yes and no are a check mark and an X.
- Pictures are pixel art, drawn sharp and not smoothed. A paper or picture lies straight, because a tilt blurs its pixels.
- Icons are big enough to recognize. If it takes knowing what it is to see it, it is too small.
- Keep it uncluttered. What can be said when the player points at something isn't also printed beside it: the dial's phase of the day and the
  attribute headings are examples.

## Words on the screen

- Labels are short, everyday and in sentence case: "Spiked Logs", not "Set spiked logs"; "Health", not "HP". An option's
  name doesn't repeat where it is: in Options it is "Dialog", not "Dialog options".
- The tabs and buttons of one row all have letters of the same size. If one label doesn't fit, all of them get smaller, or that button gets wider.
- A button says what happens: "Put out fire", "What the papers said", "Back to the campaign".
- Times go by the 24-hour clock, or the 12-hour one if the player chose it in Options. Everything that shows a time uses the same choice. Only spoken
  lines write it out.
- Something that is not ready is shown in gray with the reason ("Coming soon"), and can't be started.

## Buttons and menus

- The main menu is a column under the game's name, each button shorter than the one over it, and small things are links in the bar at the foot: the profile, the full screen, installing, sharing, reports and the list of changes. On a phone the buttons stand two by two. Pointing at a button makes it grow to the right, with a note beside it that says
  what it does. Every item needs such a note.
- **Play game** and **Archives** open a second column with **Back** at the end. Archives is what there is to read: Units (the order of battle), Unit types, Strategies, People, Places,
  Music and Sound, Dispatches (each war has its own word for its news), Replays.
- A unit whose army's commander is with it in person (`inPerson` on the character) has a crown on its head on the map, never over the face (`headOf`), unless its figure wears one already (`wearsCrown`), and one at the end of the head of its panel, and a line "In person:" with his name where the unit's own leader is somebody else.
- An option that has nothing to act on is grayed out, reads "none", and its note says why: Historical mode in a battle with no record of where its units went.
- **In a game with eras, the era is the first box at the top left** of Select battle and every screen under Archives (but Strategies, which are the same in every era) and Achievements (`EraBox` in `src/ui/eraBox.ts`), and not on the main menu, where it changes nothing to be seen, with "All eras" and a count in brackets after each name; tabs beside it have counts too, but on a phone. An empty tab is not shown.
- **The sides of the era are tabs after its box** on People and Unit types, in their colors, with how many each has (`src/ui/tabRow.ts`). A screen under Archives has an address of its own (`src/screenLink.ts`): a new one gets a word there, and what can be open on it is found by name.
- **The way back is the first button from the left**, in the menus as well.
- **Music and Sound** has two tabs, Music and Sound effects. The effects are listed by what makes them, the war's kinds of units first and then what happens in a battle, with only what that war has (`src/audio/soundList.ts`); a recording with several takes has a button for each beside Play, and what a kind lays over its attack (`over` in its look) is a row of its own.
- **A screen opened from a second column has Back before Main menu**, at the bottom left: Back goes to where the player came from, a step at a time, as Esc does, and ends at that column of the main menu (`wayOut` in `src/ui/wayOut.ts`). A screen opened from the main menu itself has Main menu alone. On a phone the one arrow at the top left is Back.
- On a menu screen, **Main menu** is at the bottom left, **Options** as large at the top right (`MENU_OPTIONS`), and the name of the screen at the top left, with its tabs and
  the magnifying glass after it.
- Options are grouped in submenus and work at once, with no OK button. Each profile keeps its own, but for the sound, the colors and the keys, which all share. The advanced rules are there too.
- A box with a list opens with one click and stays open until something is picked, or a click beside it. Nothing needs the mouse button held down.
- What marks the open tab stays inside the border of its button.
- Anything that can't be undone asks first, or needs a second click.
- Screens come back as they were left: the tab, the place in the list, and what was picked.

## Lists, scrolling and searching

- **Text or a list that doesn't fit scrolls.** It is never cut off, and never shrunk until it is hard to read: a little smaller first, then a scrollbar
  (`makeScrollbar`). A long list has the blue scrollbar with the gold block; `slim` is only for a few lines inside a panel.
- A scrollbar shows only when there is something to scroll. The wheel, its arrows, its block and, on a touch screen, a slide of the finger all
  move it, a line or a row at a time.
- It doesn't move while something lies over it (`paused`).
- The up and down keys move through a list, and the chosen row stays in sight.
- **The magnifying glass** opens a search box in place of the heading. The list narrows with each letter. It looks at names
  first, then at what is said about them. Esc closes it and brings everything back. Whoever just starts typing
  on such a screen means the search: it opens by itself, with that letter in it. So no letter or digit is a key for anything else there. It comes after the other tabs or buttons (`Finder`). The boxes of the arena to pick from have it too, at the top right (`pickBox`), and the commanders can be sorted by name or by a trait.
- Nothing found is said in words, not shown as an empty box.
- Tables may color what is good green and what is bad red, with a number or a mark that says the same.

## Notes when you point at something

- Whatever may need explaining has a note when it is pointed at: the headings of the unit table, the dial, the weather, the wind, the eval
  bar, marks and percentages. It says what the thing is, then what it does in the game.
- In the side panel the explanation is above the table it explains.
- Pointing at a place, an objective, a corps or a unit in the panel makes it glow on the map, dimmer and brighter again in two seconds (`breathe`).
- A unit on the map has the flag of its corps only while that corps is chosen, in the panel or on a phone beside the objectives, in the upper right corner of its tile.
- A note is a help and never the only way to learn something that is needed to play: a phone has nothing to point with.

## Boxes over the screen

- A box that is a web page over the game (the bug report, the changes, the keys) gets the same frame and leaning buttons from `boxLook` (`src/ui/boxLook.ts`). What it says scrolls, and its buttons stay in view on the smallest phone; where something is typed, they are clear of the phone's keyboard. A tap beside it never throws away what was written. What can't be undone, such as deleting a profile, stands apart from the other buttons.
- A box dims what is behind it, and nothing behind it can be clicked or reached with a key while it is open.
- Esc or the right button closes the topmost box, one at a time. So does **Close**, and a click beside a page or a newspaper. A new box that is only read does the same.
- In a battle, the clock and the computer wait while a page or a box is open, and go on where they were.
- **Names are links.** Anybody on the People screen, any place on the Places screen and any formation on the Units screen named in any text is blue and underlined, and a click opens the page over the screen.
  The letters of the text itself are colored (`linkWords`): never lay a second copy of them on top, which is hard to read.
  Closing it goes back to the same line of the same text (`linkNames`). A name that may be two people or two places stays plain. A place or a formation is a link only the first time a text names it, so that the text is not all links.
  A formation is the one of that battle and of the side that speaks. Where that doesn't settle it, numbers after the name are the links, "First Corps ([1] or [2])": lay out `withChoices(text, battle)` before `linkNames` (`uncivil/src/scenario/formationNames.ts`).
- On a phone the buttons of a newspaper are beside it, and on a tablet in a row under it: whichever lets the page be larger.
- After a battle the player lost, a plate across the top edge of each front page says why: the turn, and what ended it. The paper is the winner's.
- **How a war's news looks and what it is called is the war's own** (`<war>/src/ui/paperLook.ts`): a newspaper, or a scroll between two rods that a herald reads out, which is unrolled from the top and has no edition or price. No screen names a newspaper itself.
- A newspaper comes in the first time like in an old film, in one of four ways at random (`src/ui/paperEntrances.ts`), in a second or two, with **Read more on Wikipedia** and the button onward under it. Pages come back without it.
- Nothing flashes or flickers: some people cannot stand it, and some get ill from it. Light changes slowly and evenly, and lightning
  is only a sky that grows lighter. What should catch the eye uses `breathe` (`src/ui/breathe.ts`), which never goes fully dark.
- Clicking a battle again that was already fought shows its description, not the newspaper; **What the papers said** opens that.
- **A box with more than one page has tabs** standing on its top edge (`makeTabs`, `src/ui/tabs.ts`), each with a small picture and a name. The open one is lighter and underlined.
- News of a changed rule is shown once, in the Changes box, only for something a player would notice.

## Campaigns

- The map shows the battles fought and those that can be fought next. A battle that was fought has the stars it earned over it, and says the real
  number when it is pointed at. Who won it is a square or a circle as well as a color.
- The description pane has the story, then **Conditions and Weather**, which must match what the battle does.
- A battle that ended otherwise than the real one says so afterward, and what really happened. It is not repeated in the description of the next one.
- **The timeline has both sides' campaigns:** the armies of the side that is being looked at in rows at the top, the other side's at the bottom, and between them every battle of them all with its name, on a thin line from the one to the other (`drawTimeline` in `src/ui/timeline.ts`). The bar of the campaign that is being looked at is gold, and its months are a gold band with a dark edge through every row; its battles have their names in bold, the others in gray. A row says whose army it is by a square (Union) or a circle (Confederate) before its name. Names that would run into each other go on lines of their own (`nameLines` in `src/ui/timelineNames.ts`); with many armies listed there is no room for names, and pointing at a bar or between the rows names the battles there. A click on a bar of either side opens that campaign.
- Only what is open can be chosen. What is still to come is in gray, also in the list of results. A campaign that is not offered for now is not listed at all.
- A campaign says how it stands in the same words wherever it is listed (`campaignState` in `src/ui/campaignWords.ts`): **Locked**, with the campaign to finish first, **Not started**, **Active**, or how it finished. Its battles are counted the same way before it is begun as after: 0/8, then 3/8.
- Under the picture at the end of a campaign are the words about it and the button onward, also on a phone, where the results have **Next campaign** (**Next** on a tablet) in the bar. There is one line of words under the results on a phone, which leaves the table larger.

## In a battle

- **The side panel has two pages, Battle and Orders, turned by the tabs on its left edge** (`edgeTab` in `src/ui/ordersPanel.ts`). The open one is gold and its words stand upright along the edge. They are there only while the commander's orders can be shown. Orders begins under the objectives, so the strength of both armies and the state of every objective are in view on both pages. Both pages have whose turn it is at the top and the arrows with End Turn at the foot. Where a computer leads both sides, Orders has a tab for each army at its top, with its flag, and the commander's name under them, and the map shows the orders of the one whose tab is gold. His name is a link to his page on the People screen, and the name of a strategy to that strategy's page, both over the battle, which waits. Pointing at the commander's name lights up the unit he is with; one who is not on the map has "(off map)" after his name. Orders has its headings on the same pale blue bands as Battle, and its tick boxes always stand in the same place at the foot. Whatever needs the other page brings it back: the battle while a unit's orders are chosen and at the end.
- **The tables of results in the arena are shaded** from green for winning to red for losing, the deeper the clearer, and a change since the last run has an arrow up or down as well, so that it is not told by color alone. The row that is being played has a yellow frame and says which game it is at (`shadeOf` and `markChange` in `src/ui/arenaPage.ts`).
- **The arena has three more pages, Arena, Traits and Tournament** (`src/ui/arenaPage.ts`, `tourneyPage.ts`), with their tabs above the other two, and opens on Arena. Start, Pause and Reset stay at the bottom under all five, and mean the tournament while its tab is open (`ArenaButtons`), so that a battle can be stopped while something is read. Two quick clicks on Reset put back the usual setup; a single one waits a third of a second for the second. When the last game is over a box over the map says so, with the score (`overBox`), and stays until it is closed. If a commander goes through all strategies it is a table instead (`triedBox`), which **By strategy** beside the score opens while the games are still played. It is drawn as one picture, since a round robin has more than a thousand squares; each has its number as well as its color. At its top left corner a bar fills while the games are played, with the number of them and the round in words (`progressBar`). What can be done with such a table is at its top right corner, in words: Copy table, Save, Restore (`tableButtons`). At the bottom, among the buttons that close a box, nobody saw Copy. A button that cannot be pressed says why: Still playing, and not a gray Play again. On the map each figure looks where its unit faces and stands on a base with its side's color and shape (`FigureLook.looks` and `marked` in `src/ui/figures.ts`): either army can stand at either end, and both may have the same soldiers. A commander's name is a link to his page there as on Orders, and **Pick another**, beside the name of his army, changes him. **Army** under it opens a box with every people in the game, by era (`peopleBox`): picking one changes the kinds on all three lines and keeps how many there are of each. A * behind the name means that a line was changed since. The list of strategies is in alphabetical order; each says whether it is for the attack, the defense or both, and a star marks those he could pick himself as things stand. A line there is a name and a value between two arrows, or a box to tick. Nothing can be changed while games are being played, and the arrows are gone then, but for the speed of games on the map: Watch or Fast. Games played out of sight stay there until they are over. Orders is always there in the arena, and has its own box at the top to show or hide them.
- **The top bar** is striped blue, as the menus are, with three navy plates over the map (`src/ui/topBar.ts`): the time dial with the time over the
  date, the battle's name in gold over the middle of the map, and the weather with its vane. They have the same place and size in every battle,
  and a long name is made smaller. **Main menu** and **Options** are over the side panel. A plate is flat, since it is only read; a button is
  raised. A phone has the same bar, with the turn and the goals on the last plate, and says over its menu which battle it is and when. In a replay that menu has two columns, to fit under it. The arrow points to where the wind comes from, as the
  words under it say when it is pointed at. The hand of the dial goes with the sun.
- **The side panel** has, from the top, whose turn it is, the turns, the objectives, then the unit that was picked or the list of units. A ship with troops aboard says which right under its name, where any other unit has its kind, and the last line of its card says what they can do ashore.
  Each army's bar has a black mark where it breaks. The mark is open in the middle while that army cannot break, and the line under the bars then
  names the objectives that keep it from breaking, with their points, in two lines at most. To the player who has to take them it says what to do: "Carthaginians cannot break until you start to take Hannibal's standard." In a battle with a way off the map, the zone in which those who leave keep their army from breaking has a dashed yellow edge. The player's own bar has two gold notches on its top edge, at
  what to keep of the army for 2 and for 3 stars, the second one taller; the note on the bar says what the triangles are and gives both as numbers. Only where a medal can be won.
  Whose turn it is stands on a plate in that side's color, with its square or circle. The headings of the objectives and the casualties are on pale
  blue bands. Where nothing is pointed at, it says what the space is for.
  In the list a dark box round the silhouette of a kind heads the units of that kind, so that they read as one group.
  A small picture says what kind of unit it is. While a unit's order is being chosen the panel stays about that unit.
- On a phone or tablet a long name in a menu's top bar goes in two lines rather than in small letters.
- A unit's picture in a list that is less than 24 pixels high has one thin frame, and the figure takes the rest of the room.
- On a phone or tablet the map moves no more than it must when a place is chosen: to beside the orders or above them, whichever is nearer.
- While a unit's orders are up, the enemies it can attack from there stay marked, and a click or tap on one takes aim at it, as Attack does.
- The chosen unit stands on a gold tile in a thick frame. While its orders are up or its target is chosen, gold corners over it and over the pins beside it
  mark it, since a large figure hides its tile. Its commanders have thin ones, with their stars on their hats, or at
  their feet where another unit stands behind them or in the map's top row, and not over the faces or the top bar.
- An enemy that the chosen unit cannot attack because it was routed in this turn says **got away**, in the same small plate as blocked, wherever it stands: a march up to it would be for nothing. A click on an enemy that is too far gives the numbers (`whyNot`): how far the unit fires, and how near it can get.
- With a unit chosen that fires at a distance, the enemies in range that cover keeps it from hitting say **blocked**, and the cover has a dashed
  box. Pointing at one, or tapping it, draws the line as far as what is in the way.
- A click on an enemy that the chosen unit can't attack now says why over it, such as **Too close to fire at** (`src/ui/whyNot.ts`), and the unit
  stays chosen. It stands on a navy plate clear of the figure. Words over the map never run off its edge (`inSight` in `src/ui/mapView.ts`).
- A commander's name never covers the chosen unit.
- The commanders' stars and lines are shown while a unit is being looked at, and go away when its orders open.
- As the turn comes, each unit that was hit shows what it lost until an order is given. The **Lost** mark of one that is gone fades away in
  8 seconds, since an enemy may stand there now.
- A place that a battle is fought over until dark (Malvern Hill's crest) is marked on the map like an objective: a box, and a pole with its
  holder's flag and a badge with a star, or the holder's letter if the player has those on. While nobody holds it the box is gold and the pole bare. The badge has a gold rim
  and is drawn over the units: they crowd round such a place until the rest of the marker is hidden.
- The objective says who has to do what and by when. Turns left are **hold out** if time is on the player's side and
  **time to win** if not. Units and places it is about have a gold star or a dotted outline on the map.
- **What a click will do is shown before it is done:** blue tiles to move to, boxes for a longer march with the turn it arrives, red for
  attacks, and a forecast with the damage both ways and the chance of fire.
- Each objective in the list says how it stands: held 200/200, capture 120/200, TAKEN. Pointing at it there, or resting on its tile on the map, opens a note with its capture points, how many turns they take, who wins by it, and the army it keeps from breaking (`objectiveNote` in `src/ui/goalLine.ts`); the map gives none while a unit's orders are being chosen. A place with more than 200 capture points has a line in the orders of both sides (`pointsLine` in `src/war/nights.ts`). A place the player has to keep, with none of their units on it, says
  **no unit on it** instead of held: the first enemy to walk onto it begins to take it (`objectiveStatus` in `src/ui/goalLine.ts`). With an enemy
  on it, it says **enemy on it 120/200**: the player has to drive that unit off. In the turn its holder was driven off it, it says
  **safe this turn**: nobody can take it before the turn ends. A line too long for the panel is drawn smaller, never cut.
- **A unit driven off a place its side has to keep is announced by name** in the middle of the map ("1st Brigade (Jackson) is driven off Henry House Hill!")
  and in the log, and the forecast of an attack that could do it names the place ("May be driven off Henry House Hill: 30–40%").
- **What befalls an attacked unit is written one line above the other** over it (Stunned!, No fire back!, Pinned!), never one on top of another.
- A battle with both a place to capture and a way off the map (Appomattox Court House) has one line for those who got away, "Away by the Lynchburg Road: 0 of 5",
  and the places under it.
- **The last line of the objectives says who wins when the turns run out**, and what would prevent it where that fits on the line: "Persians win in 12 turns unless Babylon falls" (`unlessFallen` in `src/engine/why.ts`, `holdWords` in `src/ui/goalLine.ts`).
- A phone has all the objectives in one line. When it does not fit it gets fewer words, never letters too small to read: `shortGoal` in `src/ui/goalLine.ts`.
- Where one unit decides the battle, the objective says in one line what the player has to do about it, with the health it has: "Flaminius must survive: 100 health left" or "Sink CSS Tennessee (100 health)" (`src/ui/goalLine.ts`).
- **The arrow keys, and the arrows over End Turn, go only to units that still wait for an order** (`nextInOrder`), and are grayed out when none does.
- **After an order that ends a unit's turn, the nearest unit that still waits for one is selected** (`nextToOrder`), unless **Go to the next unit** is off in the options. Not in the tutorial, and not while a dialog is up. Undo selects the unit whose order was taken back, by the same option: it is the one to give other orders to.
- **What happened while the player could only watch is marked on the map** when the turn begins: health lost and units gone, until the first order. The marks step aside while a unit is chosen, and never cover the ! of a unit still to act.
- Skulls on a tile mean that whoever stands there takes more damage, stars that they take less.
- A unit that is capturing keeps at it next turn unless it gets new orders. An order for several tiles, such as digging, can be dragged with the mouse.
- **The mouse wheel zooms the map**, never the panel, the bars or the boxes. At the usual size the whole map is seen and nothing moves. Closer, a click counts when the button is let go, since it may be a drag. What the game shows the player (a move, the next unit, an objective) is brought into view, with as little movement as it takes.
- **The line about the computer's orders folds away** into the top of the map with the arrow beside it, and the arrow that is left brings it back. The orders on the units stay.
- **The side panel can be hidden** with the arrow on its edge, and the map is then at least as wide as the screen. Nothing may be out of reach because of it: whatever the game asks in the panel brings it back until it is answered, and so does dialog, which needs the whole map. Not on a touch screen, nor in the tutorial.
- Any unit can be looked at while the computer plays.
- The marks of the units (letter, strength, flag, chevron) are drawn above all the figures, so that a tall one never hides those of the unit behind it.
- An enemy that can be struck has a red frame over all the figures, and stands in front of its neighbors while it does. The yellow frame of the unit pointed at is over the figures too.
- In a set of Army style everything has one scale: every man the same height, build and outline, and horses, wagons, guns and boats to fit them. Both sides have the same figures. A set that moves does so gently, and a unit that has acted stands still. The Confederates have the First National flag.
- In every Terrain style each kind of ground keeps its shape, so that woods, hills, water, roads and works are known at a glance, and the ground stays quieter than the units on it.
- **Units still to move stand out twice:** a gold ! on the upper left corner of the tile of each one that waits for orders, in the same place for every kind of unit, on the player's own turn only, and gray for
  those that have acted. Letters and strength keep their colors. The chosen unit has no pin.
- The names of places on the map are larger on a tablet, and larger still on a phone. They keep clear of the soldiers, of each other and of the arrows for those still to come (`src/ui/mapNames.ts`).
- Fog is a pale veil and banks that drift slowly with the battle's wind (`src/ui/fog.ts`). The thick ones lie under the units, and only a faint layer passes over them, so that figures, numbers and marks stay easy to read.
- **A unit's strength is at the middle of the bottom of its tile,** the one place that no neighbor's ! reaches, with the chevron of a green or veteran unit over it: gold with a +, green with a −, always pointing up. Its digits are drawn as bars (`src/ui/digits.ts`): in the pixel lettering an 8 looks like a 0 there. An objective's badge stands higher than the ! of a unit there.
- **A unit's front is a small white arrow on a dark disc in the upper right corner of its tile**, which points north, east, south or west like a compass needle, north being the top of the map (`makeUnitCounter` in `src/ui/draw.ts`). The flag of its corps takes that corner while it is shown, and the gold star of a unit the objective is about sits below it. Its card says which way it faces ("Facing: South") and where its back is, and that it has turned to face an attack this turn. The forecast of an attack says when it comes at the side or from behind, or that the target will turn to face it. **Face** in the menu of orders asks which way, with four buttons: north, east, south, west. The help of each names the edge of the map as it lies on the screen. Cancel there goes back to the other orders.
- **A unit that will not fire back again this turn has a crossed-out circle** on the upper left of its tile, and its card says why ("No more fire back this turn"). One that has fired back and may again says how often, and how likely the next time is. The forecast gives the chance with the counterattack: "Counterattack: up to 12%, 6 times in 10".
- **The notes on a unit's card take three lines at most**, the whole width of the table, with no heading (`NOTE_LINES` in `src/ui/unitTable.ts`). Each is a few words. Where they do not fit, what is always true of the unit goes first, from the last of it: its kind's note, which way it faces, why it started below 100. The news of this turn stays: pinned or routed, an enemy at its side or behind it, the fire back it has left (`notesThatFit` in `src/ui/unitRow.ts`). A unit with many lines under its card (night, rain, a charge) gets fewer lines of notes still, so that nothing is written over the log. A note says nothing that the map or a column says already: no "Takes objectives" on every brigade, no "Done this turn" on the side that waits.
- **A unit whose nerve has failed is marked by a shape, not a color:** an arrow pointing at the ground over a pinned unit, a white flag on a staff over a routed one (`makeUnitCounter` in `src/ui/draw.ts`). Its card says Pinned or Routed in the notes, with what that means in a few words, and has Nerve as it stands now in a column of its own, headed by a clenched fist (a flag there was taken for an objective). The column has the unit's own Nerve and, in brackets, what its commander adds while on the field: "6 (+3)". Pointing at the heading says that the bracket is the commander's and is lost when the commander leaves the field; above that it says what it comes to where the unit stands, and only what makes it more or less there ("Hit hard where it stands now, it would hold 7 times in 10: −1 enemies on two sides, +1 friends beside it"; `nerveNow` in `src/ui/unitRow.ts`): the commander is on the plate above the card. A commander who leaves the field is announced over the map and in the log, with what counts for and against it in the notes, so that the number shown is the one that counts: how many times in 10 it holds, from 1 to 9. No text speaks of dice: the game has none. The card also says, in a few words, when an enemy stands at its side or behind it, and when it holds a place it can be driven off. A unit that does not fight says "Cannot fight: no fire back, no nerve checks", and in a battle saved or recorded before there was Nerve every card says "From before Nerve: no nerve checks", so that a bare dash is never left unexplained.
- **A unit that the battle has sent somewhere** (`errand`) has its way drawn on the map like a march the player ordered, with the turn it gets to each part, and its card says who ordered it where and until when it takes no other orders. It walks there when its side's turn ends.
- What a unit loses or wins back stands over it for a second on a navy plate. The box that says what an attack would do goes away as soon as it is ordered. The two losses of an attack stand beside each other (`sideBySide` in `src/ui/mapView.ts`).
- While dialog points out a place, only the name over its ring is shown, not the one on the map as well.
- The view of a phone's map goes a little past its top and left edges, so that no unit's ! is cut off there.
- Zoomed out on a phone until it is narrower than the screen, the map stands to the left of the buttons, not under them (`acrossMap` in `src/ui/turnView.ts`).
- On a tablet a battle begins with the whole map above the buttons (`wholeMap`, the same file), and it can't be made smaller than that.
- Choosing a unit moves the map only if the unit or its reach is under the card or the buttons: what is beside the card stays where it is.
- **What holds a unit back is stamped across its picture on the card,** as a clerk would stamp a paper: one word in red ink, slanted, in a frame, on a slip of pale paper so that it reads over a dark picture (`stampFor` in `unitRow.ts`, `makeStamp` in `stamp.ts`). ROUTED, STUNNED, PINNED or NO AMMO, the worst first, and at most 7 letters. The marks on the map stay small; the card is where nobody may miss it.
- **The small buttons beside the arrows** are for looking, not for orders: the letter with the red seal shows the orders again, that one box and nothing after it (`readOrders`), the telescope shows what the one unit that is clicked can reach, the field glasses what the whole enemy can. One of those two is on at a time, with a gold frame. One unit's reach has a bar across each tile, the enemy's as a whole a stripe from corner to corner; neither is blue, which is where a unit can go. Ground in range that cover shields is dark blue in both. Each has a key and a note when pointed at, and a phone has both in its row.
- **The enemy's reach is drawn over the units in it** as well as under them: a figure hides the ground it stands on. Ground that is in range but behind cover is dark blue with its stripe the other way, never red, and a unit there has the word "blocked" on it, as an enemy has that a selected gun cannot hit.
- **Nobody finds out from the end of a battle who won it on time.** In the last 3 turns the banner of each turn has a second line that names the objective, its capture points and what the player has to do (`lastTurns` in `src/engine/why.ts`), and the result of a battle won on time names the objective that was kept (`whyTimeWon` in `src/engine/rules.ts`). On the end screen an account too long for the three lines above a medal is written smaller.
- A banner over the map, such as the crab's bar, takes its room from the map: one that was seen whole is still whole under it.
- Where the map is above the buttons, the orders of a unit and the question before the turn ends are in the strip under it too, not over it (`inStrip`).
- As the player's turn begins on a phone, an objective under the buttons comes out from under them, unless a unit would go out of view for it.
- Choosing Attack on a map that is zoomed in brings every target into view.
- Once a battle is over, the panel and a phone's bar say who won, and no unit has a pin.
- **Undo** takes back the last order, then the one before it, over ended turns too, and **Redo** puts them back. Neither asks first, as the other takes it back. End Turn warns of units that could still act.
- The battle is saved after every order and every turn. There is no Save button.
- Whatever a rule does is seen on the map, too: earthworks appear when a unit digs in, and a burnt house is a burnt house.

## Dialog

- The speaker has a portrait, a name and a rank. Their units are outlined in gold and the listener's in white. A speaker without units on the map gets a
  small portrait at the edge, with an arrow toward where they are.
- Places, roads and units that a line names are marked on the map while it is up.
- Lines wait for a click, unless Auto dialog is on. A first click finishes the typing, the second goes on. **Skip dialog** leaves conversations out, but not
  orders, reinforcements or how the battle ended.
- After a battle the picture and the result stand side by side, with every button in one row under them, and the way on last and in gold.
- The box at the end of a battle says how it ended, the medal, and in two lines what it cost each side. So does the one at the end of a replay, without the medal. The rest is in the battle summary.
- The orders before a battle have the goal, then VICTORY and DEFEAT as whole sentences, and scroll if they are long. The button to begin is on the lower edge of their box, as **Close** is on the battle summary's, so that more is seen at once.

## Units and people

- A new kind of unit goes on the Unit types screen, in the tutorial and in every set of Army style, a new kind of ground in every Terrain style, and a new person on the People screen, in the same commit.
- A list whose rows have something under them opens it in another list to its right, with a "›" on such rows, and the details of the last one chosen are at the far right. It opens on a wall of armies, a card each; an army fills the screen as it stood at one battle, from the battle's own order of battle, never from all battles thrown together. Where the months under its battles don't all fit, every second one is left out, but never that of the battle shown. **←** and **→** go along its battles, and **Esc** goes back a step at a time. A name too long for its card begins with what tells it from its neighbors: "3rd Brig., Long…", not "Longstreet's 3r…". In the lists, **Esc** closes the last one. The largest thing is on the left: armies, then corps, and so on down.
- On a card and in a list, the word that tells a name from the others is large, and what many have in common is small under it: "Mississippi" over "Army of the", "II Corps" over "1st Division" (`tellName`). The armies are in alphabetical order by that word. In running text and in the details the name is whole.
- People, places and units lead to each other: a person's card to the units they led, a place's page to the armies at each of its battles, and a unit's text to its people and places. From a battle or a story their pages open as cards over it, without the way to the Units screen, which would leave it behind.
- The words on a page (a person's, a place's, a formation's) are as large as they can be without a scrollbar, and only a long page gets the least size and scrolls.
- The share of an army that is left is rounded down wherever it is shown (`wholePercent`), as the medals count it.
- A number of men is never made up: "approx" for a count, "perhaps" for an estimate, a range where the sources differ, or "unknown". A flag is a formation's own only where its pattern is known.
- Rows of one list have one letter size, never shrunk to fit. What is too long wraps, at its first comma if it has one, and all wrapped lines have one smaller size (`src/ui/wrapName.ts`).
- Statistics are in a table with a picture for each heading. Damage is a table by enemy, green for what it is good at and red for what it is bad at.
- A place named on a new map goes in Places, with a picture.
- The name of a place on the map gives way to soldiers: it moves under, beside or over them, and is left out if there is no room.
- Where a battle is chosen, a small picture of its place stands beside or in the corner of the text (`faceOf`, `placePicture`). A click on it, or on the battle's name, opens the place's page. The text runs around it (`flowAround`).
- Newspapers has every front page, small, a battle to a row. A story is in letters as large as its column has room for, within reason.

## Replays

- A replay's bar has a turn back, a turn on and the track. On a phone or a tablet it also has Play or Pause, in gold at its left end, and the speed after the track, so that no button is over the map (`src/ui/playBarParts.ts`).
- On a tablet a replay's map is as wide as its page has room for, with the words in two columns under it. Elsewhere they stand beside it.
- Beside the list each says whether it was part of a campaign, which bonus unit was there, and which advanced rules were in use, also when there were none.
- A bar along the foot of the map shows how far it has come, with a mark for each turn. Click or drag to go anywhere. With a mouse on it, it says which turn a click goes to. Pause, speed and dialog are beside it. It is higher on a phone or tablet, for a finger, and solid: nothing of the map shows through it. The box of whoever speaks stands above it, and never over it.
- Units can be clicked and looked at, as in a battle.
- **Replay from here**, over those buttons and in the menu of a phone, asks which side to play, the one the player had first, and takes the battle up at that step against the computer. The replay stays as it is. A win there is no medal, a battle put aside stays there, and what is played is a replay of its own from turn 1.
- Orders, beside Pause and the speed on a computer, puts what the computer's commander ordered on the map. It is gold while that is on, and only there if the replay has any. A phone has neither it nor Show commander orders: there is no room for the words. What the whole army is about is on the Orders page of the side panel, which opens with it. What can be pointed at in it is underlined: a group lights up its units, the name of a strategy has a note that explains it.

## Keys, controllers and phones

- Screens listen for actions, not keys (`onAction`), so that every key can be changed and a controller works. Text that names a key uses the
  one the player has set.
- **Esc goes back a step** everywhere. Space or Enter goes on: in a battle with nothing being said, to the next unit that waits for an order, and to the end of the turn when none does.
- A phone or tablet held sideways has layouts of its own (`phoneScreen`): a bar on top with Menu, the search and Options, or only an arrow and a gear where tabs need the room (`phoneEnds`). A new screen
  needs both.
- There the screen is 620 to 960 high, by its shape, and not 720: lay it out from `PHONE_TOP`, `PHONE_BOTTOM` and `PHONE_H`, in as many
  whole rows as fit. A box over the screen says how large it is (`ROOM`) and is drawn as large as fits (`fitPhone`).
- What is tapped often is at least 70 high there, which is a fingertip (44 points) on a small phone, with 12 between two of them. The least
  lettering is 17.
- A finger can't point at a thing before it chooses it. What a mouse would show first, such as the way of a march and the turn it ends on, stays in view until the order is given.
- Two lists side by side are one at a time on a phone, with a button for each, instead of being drawn smaller.
- Buttons side by side have one size of lettering: give the longest word the widest button instead of shrinking it.
- As the turn comes, the view goes to where most of the army is, and units with an enemy beside them count most. A unit sent somewhere is shown
  with two tiles on every side, before it is told what to do there.
- Nothing lies over what the player is about to tap. Whatever the game itself brings into view on a phone stops clear of the buttons at the bottom right. Choosing a unit brings all that it can do into view, clear of the buttons, and the card
  about it goes in the corner where it hides least (`src/ui/cardPlace.ts`). The menu of orders on a computer opens on the
  unit's right, and elsewhere only when it would hide a target or a place to work on.
- A list keeps its rows about a fingertip and a half high (100) and shows more of them on a tablet, instead of stretching them.
- A campaign's map is higher on a tablet, as far as the names of the battles under it leave room (`mapHeight` in `src/ui/screenSize.ts`).
- The warning that units can still act opens there on the side of the map with fewer of them, so that it hides as few as it can.
- The few lines of the battle log on a phone's card open the whole log at a tap, on them or on the tab beside them.
- **Every order has its own key, the same on every unit, and the button shows it** (`orderAction` in `src/ui/orderMenu.ts`, the keys in `src/ui/actions.ts`). A key is never a position in the menu. The key works on a selected unit without the menu. A new order gets an action there, and a line in the window for the controls.
- **Several units get one menu** (`openGroupMenu` in `src/scenes/BattleScene.ts`), with every order that at least one of them can carry out. The others ignore it and keep their action. A new order for a unit that needs no place to be chosen goes there too.
- The menu of orders has one order for every kind of unit (`src/ui/orderMenu.ts`): an enemy to attack or a place to capture first, then
  Wait, Guard, what only some units can do such as Dismount or Dig in, Go via here, and Cancel. A new order gets its place there. On a phone
  Wait and Guard, with Cancel and Go via here under them, are always the two rows at the bottom, and the rest is above.
- The buttons of a battle are at the bottom right, under the thumb. What a button does can be read by holding it.
- What a click will do is shown before the click: the way, the tile, the forecast. A mouse and a finger give orders in the same way, and what
  one has the other gets too.
- What is used all the time is a button with a key; what is used now and then is in a menu.
- An order that can't be taken back takes two taps, or can be undone.
- With a finger, a tap acts when it lifts, so that a slide can scroll instead (`onTap`).

## When you add a screen

1. Paper panels, `drawBackdrop`, `drawHeading`, and `phoneBar` on a phone.
2. Main menu button and Esc, the Options button, and an item with a note in the menu it belongs to.
3. A scrollbar for whatever can grow, and the magnifying glass for a long list.
4. `linkNames` for text, letters or shapes beside colors, and notes for what isn't plain.
5. A line in README.md, and here if it does something new.
