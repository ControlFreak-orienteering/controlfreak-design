#!/usr/bin/env python3
"""Makes the fonts for the PDFs the apps draw: assets/fonts/pdf-sans-*.ttf.

jsPDF needs TrueType files with one weight each, while the web font is a variable WOFF2
split by alphabet. This takes regular and bold from it and puts the Latin and Cyrillic
parts together. Run after `npm install`; needs fonttools and brotli:

    python3 scripts/gen-pdf-fonts.py
"""
import pathlib
import tempfile

from fontTools import merge, subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = pathlib.Path(__file__).resolve().parent.parent
files = root / "node_modules" / "@fontsource-variable" / "nunito-sans" / "files"
out = root / "assets" / "fonts"
out.mkdir(exist_ok=True)

for style, weight in (("regular", 400), ("bold", 700)):
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        seen = set()
        for alphabet in ("latin", "latin-ext", "cyrillic", "cyrillic-ext"):
            font = TTFont(files / f"nunito-sans-{alphabet}-wght-normal.woff2")
            font = instancer.instantiateVariableFont(font, {"wght": weight})
            options = subset.Options()
            options.hinting = False
            options.layout_features = []
            cutter = subset.Subsetter(options)
            cutter.populate(unicodes=set(font.getBestCmap()) - seen)
            seen |= set(font.getBestCmap())
            cutter.subset(font)
            font.flavor = None
            parts.append(f"{tmp}/{alphabet}.ttf")
            font.save(parts[-1])
        font = merge.Merger().merge(parts)
        # The variable font's default is ExtraLight, and the names still say so.
        names = {1: "Nunito Sans PDF", 2: style.title(), 4: f"Nunito Sans PDF {style.title()}",
                 6: f"NunitoSansPDF-{style.title()}"}
        table = font["name"]
        table.names = [n for n in table.names if n.nameID in (0, 5, 14)]
        for name_id, text in names.items():
            table.setName(text, name_id, 3, 1, 0x409)
        font.save(out / f"pdf-sans-{style}.ttf")
        print(style, len(font.getBestCmap()), "characters")
