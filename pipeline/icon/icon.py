"""Makes the home screen icons in img/ from a picture of the map. Run from the repo root: python3 pipeline/icon/icon.py"""
import math
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

S = 1024
BODY = 'pipeline/icon/body.png'  # head to hips in the Simple look, cut from a screenshot of the map at 1500 x 2600, background darkened


def glow(draw, blur):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    draw(ImageDraw.Draw(im))
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im


def hexagon(r):
    return [(S / 2 + r * math.cos(math.radians(60 * i - 90)), S / 2 + r * math.sin(math.radians(60 * i - 90))) for i in range(6)]


def icon(scale):
    """scale: how much of the square the hexagon fills. Android cuts icons into circles, so that one needs more room."""
    r = S * scale / 2
    im = Image.new('RGBA', (S, S), (4, 6, 12, 255))
    im.alpha_composite(glow(lambda d: d.ellipse((S * .1, S * .05, S * .9, S * .85), fill=(38, 84, 170, 190)), 150))
    pts = hexagon(r)
    mask = Image.new('L', (S, S), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    side = round(r * 1.9)
    body = ImageEnhance.Brightness(Image.open(BODY).convert('RGB').resize((side, side), Image.LANCZOS)).enhance(1.45)
    layer = Image.new('RGB', (S, S))
    layer.paste(body, ((S - side) // 2, round(S / 2 - r * .84)))
    im = Image.composite(ImageChops.screen(im.convert('RGB'), layer), im.convert('RGB'), mask).convert('RGBA')
    ring = lambda w, a: (lambda d: d.line(pts + pts[:2], fill=(127, 227, 255, a), width=w, joint='curve'))
    im.alpha_composite(glow(ring(34, 210), 22))
    im.alpha_composite(glow(ring(20, 255), 0))
    return im.convert('RGB')


full, safe = icon(.90), icon(.76)
for size, name, im in [(512, 'icon-512', full), (192, 'icon-192', full), (180, 'icon-apple', full), (512, 'icon-maskable', safe), (48, 'icon-48', full)]:
    im.resize((size, size), Image.LANCZOS).save(f'img/{name}.png', optimize=True)

# the Android app: its icon shows only the middle two thirds of the picture
res = 'android/app/src/main/res'
icon(.58).resize((432, 432), Image.LANCZOS).save(f'{res}/drawable-nodpi/icon_front.png', optimize=True)
full.resize((192, 192), Image.LANCZOS).save(f'{res}/mipmap-xxxhdpi/ic_launcher.png', optimize=True)
full.resize((512, 512), Image.LANCZOS).save(f'{res}/drawable-nodpi/splash.png', optimize=True)

# the iPhone app: one full size picture without see-through parts, Xcode makes the rest
full.save('ios/BodyKingdom/Assets.xcassets/AppIcon.appiconset/icon-1024.png', optimize=True)
