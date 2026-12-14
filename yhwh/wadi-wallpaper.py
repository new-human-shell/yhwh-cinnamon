"""Render the two authored Wadi el-Hol tracings at desktop scale."""
from math import hypot
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

wallpapers = Path(__file__).resolve().parents[1] / "files/usr/share/cinnamon/yhwh/wallpapers"
source = Image.open(wallpapers / "wadi-el-hol-tracings.jpg")
paper = Image.new("RGB", (1920, 1080), "#151312")
light = Image.new("L", paper.size)
light.putdata([
    round(175 * max(0, 1 - hypot((x - 1610) / 1600, (y - 966) / 1040)) ** 2)
    for y in range(paper.height)
    for x in range(paper.width)
])
paper.paste("#4f3025", (0, 0), light)


def trace(bounds, size, position, clip=None):
    ink = ImageOps.invert(ImageOps.autocontrast(source.crop(bounds).convert("L")))
    ink = ink.point(lambda p: max(0, p - 28) * 0.87)
    if clip:
        mask = Image.new("L", ink.size)
        ImageDraw.Draw(mask).polygon(clip, fill=255)
        ink.paste(0, mask=ImageOps.invert(mask))
    ink = ink.resize(size, Image.Resampling.LANCZOS)
    paper.paste("#e2ad70", position, ink)


# The crops and upright clipping polygon follow the authored Wadi el-Hol CSS.
trace((45, 185, 775, 442), (785, 276), (615, 666))
trace((520, 185, 1037, 817), (388, 474), (1420, 468),
      [(321, 0), (517, 0), (517, 632), (0, 632), (0, 493), (259, 265)])
paper.save(wallpapers / "wadi-el-hol.jpg", quality=92, optimize=True)
