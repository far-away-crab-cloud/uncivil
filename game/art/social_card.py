"""The picture for shared links, public/social-card.png: the leaders at supper, all of them, with the game's name under their faces.

    python game/art/social_card.py
"""
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MENU = os.path.join(HERE, '..', 'src', 'assets', 'menu')
W, H = 1200, 630
NAME = 3  # how many times as large as it was drawn

supper = Image.open(os.path.join(MENU, 'supper.png')).convert('RGB')
# larger by whole pixels first, then down to the width of the card, so that every pixel stays a clean square
k = 4
big = supper.resize((supper.width * k, supper.height * k), Image.NEAREST)
tall = round(supper.height * W / supper.width)
card = big.resize((W, tall), Image.LANCZOS).crop((0, 0, W, H))

logo = Image.open(os.path.join(MENU, 'logo.png')).convert('RGBA')
logo = logo.resize((logo.width * NAME, logo.height * NAME), Image.NEAREST)
# the lower part of the picture darkens, so that the name stands out from table and sandals
faces = round(0.6 * tall)
for y in range(faces, H):
    dark = min(0.6, (y - faces) / (H - faces) * 1.4)
    row = card.crop((0, y, W, y + 1))
    card.paste(Image.blend(row, Image.new('RGB', row.size, (11, 20, 51)), dark), (0, y))
card.paste(logo, ((W - logo.width) // 2, H - logo.height - 24), logo)
# 256 colors are plenty for pixel art, and a quarter of the size
card.quantize(256, dither=Image.Dither.NONE).save(os.path.join(HERE, '..', '..', 'public', 'social-card.png'), optimize=True)
