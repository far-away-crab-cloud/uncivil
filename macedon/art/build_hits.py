"""The headings of the damage row of a unit's table: melee, ranged, armor, toughness, what is left to throw, and Nerve (src/assets/ui/hits.png).
Drawn here, in white on nothing, in frames as large as those of attributes.png. The game colors them."""
import os
from PIL import Image, ImageDraw

W, H = 56, 32
HERE = os.path.dirname(os.path.abspath(__file__))
sheet = Image.new('1', (W * 6, H), 0)


def frame(n):
    im = Image.new('1', (W, H), 0)
    return im, ImageDraw.Draw(im), lambda: sheet.paste(im, (W * n, 0))


# a sword, point up and to the right
im, d, done = frame(0)
d.polygon([(40, 2), (42, 2), (42, 5), (26, 21), (22, 17)], fill=1)
d.line([(39, 5), (25, 19)], fill=0)
d.line([(18, 16), (27, 25)], fill=1, width=3)
d.line([(21, 22), (15, 28)], fill=1, width=4)
d.ellipse([12, 26, 16, 30], fill=1)
done()

# a bow with an arrow on the string
im, d, done = frame(1)
d.arc([14, 1, 38, 30], -80, 80, fill=1, width=3)
d.line([(28, 2), (20, 15), (28, 29)], fill=1)
d.line([(14, 15), (43, 15)], fill=1, width=2)
d.polygon([(47, 15), (40, 11), (40, 19)], fill=1)
d.line([(14, 15), (10, 11)], fill=1, width=2)
d.line([(14, 15), (10, 19)], fill=1, width=2)
done()

# a shield
im, d, done = frame(2)
d.polygon([(17, 4), (28, 2), (39, 4), (39, 16), (35, 24), (28, 30), (21, 24), (17, 16)], fill=1)
d.polygon([(20, 7), (28, 5), (36, 7), (36, 16), (33, 22), (28, 26), (23, 22), (20, 16)], fill=0)
d.polygon([(28, 8), (33, 9), (33, 16), (31, 20), (28, 23)], fill=1)
done()

# an anvil
im, d, done = frame(3)
d.rectangle([19, 6, 43, 13], fill=1)
d.polygon([(8, 7), (19, 7), (19, 13), (14, 13)], fill=1)
d.polygon([(22, 14), (38, 14), (34, 18), (34, 22), (26, 22), (26, 18)], fill=1)
d.polygon([(26, 22), (34, 22), (40, 26), (40, 29), (20, 29), (20, 26)], fill=1)
done()

# two javelins, for what is left to throw
im, d, done = frame(4)
for x in (20, 32):
    d.line([(x - 6, 29), (x + 8, 6)], fill=1, width=2)
    d.polygon([(x + 11, 1), (x + 11, 9), (x + 5, 6)], fill=1)
done()

# a clenched fist, held up
im, d, done = frame(5)
for i in range(4):
    x = 17 + i * 6
    d.rounded_rectangle([x, 2 + (i in (0, 3)), x + 4, 13], 2, fill=1)
d.rounded_rectangle([14, 11, 34, 17], 3, fill=0)
d.rounded_rectangle([14, 12, 33, 16], 2, fill=1)
d.rectangle([35, 14, 39, 20], fill=1)
d.polygon([(17, 18), (39, 18), (39, 21), (35, 25), (21, 25), (17, 21)], fill=1)
d.rectangle([21, 25, 35, 30], fill=1)
done()

out = Image.new('RGBA', sheet.size, (255, 255, 255, 0))
out.paste((255, 255, 255, 255), (0, 0), sheet.convert('L'))
out.save(os.path.join(HERE, '..', '..', 'src', 'assets', 'ui', 'hits.png'), optimize=True)
