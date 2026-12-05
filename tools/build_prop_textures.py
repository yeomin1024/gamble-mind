"""Build repeatable prop albedo maps from the project's existing material photos (Pillow)."""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1] / 'assets' / 'textures'
MAPS = {
    'prop_molded_polymer': ('leather_worn', '#17191a', '#696b66'),
    'prop_grip_rubber': ('leather_worn', '#141311', '#554d45'),
    'prop_blackened_steel': ('iron_rust', '#191b1d', '#89735b'),
    'prop_aged_paper': ('ceiling_concrete', '#917243', '#e4d7b3'),
}

for target, (source, dark, light) in MAPS.items():
    with Image.open(ROOT / f'{source}.jpg') as image:
        grain = ImageOps.autocontrast(ImageOps.grayscale(image), cutoff=2)
        grain = grain.resize((512, 512), Image.Resampling.LANCZOS)
        ImageOps.colorize(grain, dark, light).save(
            ROOT / f'{target}.jpg', quality=90, optimize=True
        )
