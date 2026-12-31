# Credits for the pictures and sounds of Japan's Warring States

- **The soldiers, the portraits, the victory pictures, the standards, the buildings on the map and the pictures of the places** were made with PixelLab for this game. The raw pictures are in `sengoku/art/pixellab/`, and `sengoku/art/build_art.py` makes the sheets of them.
- **The portraits** are made up. There are paintings of a few of these people, most of them made after their deaths, and none was copied.
- **The flags, the medals and the narrator's notices** are drawn by `sengoku/art/build_art.py`. The three coins on the flag of the Oda had Chinese writing on them, which is left out.
- **The maps of the campaigns,** `campaign/map-*.png` and `campaign/country.png`, are drawn by `game/art/maps/build_maps.py`. Coasts and lakes come from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain, and heights from [ETOPO1](https://www.ncei.noaa.gov/products/etopo-global-relief-model) of the U.S. National Oceanic and Atmospheric Administration, which is free to use. Coasts are today's. Natural Earth has no rivers there: the seven on the map were put in by hand for this game, roughly, by the towns they pass (`game/art/maps/trim.py`).
- **The pictures in the runner's news** are the game's own victory pictures, in brown ink. No picture of anybody else's is used.
- **The crab in a horned helmet** was made with PixelLab from the Civil War game's red one: `sengoku/art/pixellab/crab/crab.txt`. Its boss music was written for this game.
- **The music** was written for this game, but for *Sakura, Sakura*, *Etenraku* and *Kuroda Bushi*, which are old, by nobody known, and in the public domain. It is written out as notes in `sengoku/src/audio/tunes.ts`, where it says why.
- **The sounds and the instruments** are those of the engine and of the Civil War game (`src/assets/notes/CREDITS.md`), and the koto and the drums those of the ancient band, whose lyre it is (`macedon/src/assets/CREDITS.md`).
