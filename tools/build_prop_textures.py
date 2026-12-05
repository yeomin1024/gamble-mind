"""Build repeatable prop albedo maps from the project's existing material photos (Pillow)."""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1] / 'assets' / 'textures'
MAPS = {
    'card_edge_stock': ('ceiling_concrete', '#735535', '#c8aa76'),
    'monitor_housing_steel': ('iron_rust', '#222321', '#777164'),
    'prop_glass_surface': ('ceiling_concrete', '#9c9990', '#d4cfc1'),
    'prop_amber_liquid': ('floor_concrete', '#542607', '#86501a'),
    'prop_dark_lens': ('leather_worn', '#070909', '#292b28'),
    'prop_red_indicator': ('leather_worn', '#9a2419', '#e24a33'),
    'table_chalk_marking': ('ceiling_concrete', '#b9b5a3', '#e0d9c4'),
    'room_blackout_surface': ('wall_peeling', '#000000', '#080706'),
    'room_frosted_bulb': ('ceiling_concrete', '#96826b', '#e3cda0'),
    'room_intake_enamel': ('wall_peeling', '#202622', '#7b8070'),
    'room_evidence_steel': ('iron_rust', '#262626', '#999286'),
    'room_tool_rack_finish': ('iron_rust', '#221e1a', '#786249'),
    'room_chair_upholstery': ('leather_worn', '#1c1511', '#755649'),
    'room_cable_jacket': ('leather_worn', '#0e0e0e', '#4d3b31'),
    'table_stake_bezel': ('iron_rust', '#22201b', '#9a835d'),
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

# Preserve the existing instrument face geometry while giving the right cabinet
# a darker, less saturated plate than the left relay cabinet.
with Image.open(ROOT / 'relay_cabinet_front.jpg') as image:
    face = image.convert('RGB').resize((1024, 1024), Image.Resampling.LANCZOS)
    oxide = ImageOps.colorize(ImageOps.grayscale(face), '#161713', '#b5a182')
    Image.blend(face, oxide, 0.60).save(
        ROOT / 'room_shock_cabinet_face.jpg', quality=90, optimize=True
    )
