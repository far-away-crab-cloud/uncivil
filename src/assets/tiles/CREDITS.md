# Map tiles

`terrain.png` is cut from sheets that the game's author generated with
[PixelLab](https://www.pixellab.ai/), whose [terms of service](https://www.pixellab.ai/termsofservice)
leave the ownership with the person who made them. The full sheets and the script that cuts them,
`build_terrain.py`, are in `uncivil/art/pixellab`.

The sheets in [`styles`](styles/styles.txt), for Terrain style, are `terrain.png` drawn again in other styles with PixelLab, and cut by
`build_terrain_styles.py`.

`fort-sumter.png` was made the same way, by `build_fort.py`. The game draws diagonal creeks and the brick forts of Mobile Bay itself in similar colors, and bends its beaches and cliffs out of straight strips.

`rocks.png`, the mountains, the boulders and the cliffs, was made the same way on December 29, 2026, and is laid out by `build_rocks.py`.
