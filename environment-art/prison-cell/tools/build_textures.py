"""Generate the prison-cell PBR texture set. Requires NumPy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SIZE = 1024
Y, X = np.mgrid[:SIZE, :SIZE].astype(np.float32) / SIZE


def noise(rng, columns, rows):
    """Periodic smooth value noise, including at the UV wrap."""
    grid = rng.random((rows, columns), dtype=np.float32)
    x, y = X * columns, Y * rows
    col, row = x.astype(int), y.astype(int)
    fx, fy = x - col, y - row
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = grid[row, col] * (1 - fx) + grid[row, (col + 1) % columns] * fx
    b = grid[(row + 1) % rows, col] * (1 - fx) + grid[(row + 1) % rows, (col + 1) % columns] * fx
    return (a * (1 - fy) + b * fy).astype(np.float32)


def palette(weight, low, high):
    return np.array(low) + np.clip(weight, 0, 1)[..., None] * (np.array(high) - low)


def field(x):
    return np.clip(x, 0, 1)


def bitmap(value):
    return Image.fromarray(np.rint(np.clip(value, 0, 255)).astype(np.uint8))


def material(name, seed):
    rng = np.random.default_rng(seed)
    broad = noise(rng, 5, 5)
    medium = noise(rng, 19, 23)
    detail = noise(rng, 89, 71)
    fine = rng.random((SIZE, SIZE), dtype=np.float32)
    pits = field((noise(rng, 160, 172) - .72) * 3.5)
    dirty = broad * .54 + medium * .28 + detail * .18
    metal = np.zeros_like(X)
    relief = .003 * (detail - pits) + .0012 * fine
    ao = .96 - .14 * pits

    if name == "left_plaster":
        run = noise(rng, 36, 4)
        edge = noise(rng, 9, 7) * .62 + medium * .23 + detail * .15
        chip = field((edge - .61) * 16)
        crust = field(1 - abs(edge - .61) * 90)
        tide = field((noise(rng, 8, 3) * .50 + run * .31 + medium * .19 - .43) * 3.5)
        bloom = field((noise(rng, 80, 31) * .63 + run * .37 - .67) * 4.1)
        plaster = palette(dirty * .78 + .29 - tide*.45 - bloom*.25,
                          [47, 48, 34], [169, 158, 132])
        substrate = palette(dirty, [56, 53, 43], [112, 103, 84])
        color = plaster * (1 - chip[..., None]) + substrate * chip[..., None] + 12 * crust[..., None]
        relief += .008 * (1 - chip) + .003 * crust
        rough = .82 + chip * .1
        ao -= .16 * chip + .12 * crust + .08 * tide
    elif name == "floor_concrete":
        speck = field((noise(rng, 225, 201) - .76) * 5)
        wet = field((broad * .58 + medium * .29 + detail * .13 - .46) * 4.3)
        scuff = field((noise(rng, 46, 9) * .55 + medium * .45 - .58) * 4)
        color = palette(dirty + .28 * speck + .12 * scuff - .39 * wet - .22 * pits,
                        [31, 30, 22], [142, 125, 92])
        scoured = field((noise(rng,29,32)*.61 + detail*.39 - .54)*4.4)
        color *= (1 - .34*scoured[..., None])
        rough = .89 - .56 * wet + .09 * detail
        relief += .007 * medium + .0018 * speck - .004 * scoured
    elif name == "rear_block":
        rng2 = np.random.default_rng(seed + 100)
        row = np.floor(Y * 6).astype(int)
        staggered_x = X * 4 + (row % 2) * .5
        column = np.floor(staggered_x).astype(int) % 4
        jitter = (medium - .5) * .032
        center_y = abs(Y * 6 % 1 - .5)
        center_x = abs(staggered_x % 1 - .5)
        block = field((np.minimum(.5 - center_x, .5 - center_y) + jitter - .025) * 65)
        tone = rng2.random((6, 4))[row, column]
        seep = field((noise(rng, 15, 4) * .55 + medium * .30 + detail * .15 - .40) * 2.5)
        stone = palette(.72 * dirty + .25 * tone - seep*.25,
                        [25, 27, 22], [118, 119, 97])
        mortar = palette(detail, [28, 27, 23], [54, 53, 44])
        color = stone * block[..., None] + mortar * (1 - block[..., None])
        relief += .018 * block + .005 * medium
        rough = .90 - .11 * block + .08 * detail
        ao -= .32 * (1 - block)
    elif name in ("right_wood", "bench_wood"):
        rotated = name == "bench_wood"
        u, v = (Y, X) if rotated else (X, Y)
        knots = noise(rng, 5, 18) if rotated else noise(rng, 18, 5)
        grain = noise(rng, 9, 180) if rotated else noise(rng, 180, 9)
        streaks = noise(rng, 3, 94) if rotated else noise(rng, 94, 3)
        planks = 7 if rotated else 9
        plank_pos = u * planks + .025 * np.sin(v * np.pi * 8)
        idx = np.floor(plank_pos).astype(int) % planks
        seam = 1 - field(abs(plank_pos % 1 - .5) * -30 + 14.8)
        vein = .5 + .5 * np.sin((u * 140 + .7 * np.sin(v * 2 * np.pi) + 1.8 * knots) * 2 * np.pi)
        split = field((vein * .33 + grain * .42 + streaks * .25 - .68) * 5)
        board_tone = rng.random(planks)[idx]
        rubbed = field((knots*.43 + grain*.29 + streaks*.28 - .44) * 3.4)
        smudge = field((medium*.52 + broad*.34 + detail*.14 - .43) * 3)
        color = palette(.30 * dirty + .26 * streaks + .28 * board_tone + .13 * vein
                        + .20 * rubbed - .23 * smudge - .22 * split - .55 * seam,
                        [21, 16, 12], [161, 121, 81] if rotated else [165, 119, 84])
        relief += .0035 * grain - .006 * split - .014 * seam
        rough = .68 + .21 * dirty + .1 * seam
        ao -= .26 * seam + .12 * split
    elif name == "rusted_iron":
        rust = field((broad * .48 + medium * .34 + detail * .18 - .42) * 5)
        iron = palette(dirty, [35, 37, 35], [102, 105, 102])
        oxidized = palette(.49 * medium + .36 * detail + .15 * fine, [50, 30, 19], [142, 83, 44])
        color = iron * (1 - rust[..., None]) + oxidized * rust[..., None]
        metal = .93 * (1 - rust)
        rough = .39 + .47 * rust + .07 * detail
        relief += rust * (.006 + .003 * detail)
        ao -= .11 * rust
    elif name in ("linen_oatmeal", "mattress_ticking"):
        cross = np.sin(2 * np.pi * X * 176) * np.sin(2 * np.pi * Y * 160)
        stripe = (np.cos(2 * np.pi * (X * 16 + .06 * np.sin(Y * np.pi * 2))) > .81)
        stain_field = broad*.38 + noise(rng, 10, 7)*.31 + medium*.17 + detail*.14
        stain = field((stain_field - .40) * 4.6)
        tide_line = field(1-abs(stain_field-.49)*53)
        spot = field((noise(rng, 62, 41) * .67 + detail*.33 - .66) * 4.3)
        color = palette(.84 - stain*.66 - tide_line*.12 - spot*.20 + .045*cross + .065*fine,
                        [57, 48, 32], [185, 171, 138])
        if name == "mattress_ticking":
            color = (color - 18) * (1 - .28 * stripe[..., None])
        rough = .84 + .08 * detail
        relief = .0009 * cross + .0025 * medium + .0006 * fine
        ao = .97 - .13 * stain
    elif name == "chipped_enamel":
        chip = field((.52*broad + .28*medium + .20*detail - .42) * 9)
        soot = field((noise(rng,9,10)*.56 + medium*.27 + detail*.17 - .42)*3.8)
        glaze = palette(.22+.63*dirty-.37*soot, [57, 52, 40], [169, 154, 113])
        under = palette(detail, [43, 24, 13], [119, 75, 41])
        color = glaze * (1 - chip[..., None]) + under * chip[..., None]
        metal = chip * .28
        rough = .32 + .52 * chip + .05 * detail
        relief -= chip * .014
        ao -= .25 * chip
    else:
        raise ValueError(name)

    dx = .5 * (np.roll(relief, -1, 1) - np.roll(relief, 1, 1)) * SIZE
    dy = .5 * (np.roll(relief, -1, 0) - np.roll(relief, 1, 0)) * SIZE
    normal = np.stack((-dx, dy, np.ones_like(dx)), axis=-1)
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    folder = ROOT / "textures" / name
    folder.mkdir(exist_ok=True)
    albedo = bitmap(color + (fine[..., None] - .5) * 5)
    albedo.save(folder / "basecolor.jpg", quality=94, subsampling=0, optimize=True)
    bitmap((normal * .5 + .5) * 255).save(folder / "normal_gl.png", optimize=True)
    bitmap(np.stack((ao, rough, metal), axis=-1) * 255).save(folder / "orm.png", optimize=True)
    return albedo


def decals():
    rng = np.random.default_rng(411)
    run = noise(rng, 34, 5)
    breakup = noise(rng, 25, 29)
    edge = np.sin(np.pi * X) * np.sin(np.pi * Y)
    border = field(edge * 2.9)
    damp_shape = .47*run + .22*breakup + .20*noise(rng,8,10) + .11*(1-Y)
    damp = field((damp_shape-.35)*4.2)*border
    spall = field((noise(rng,8,7)*.57 + breakup*.28 + noise(rng,71,53)*.15-.43)*5)*field(edge*1.7)
    floor_shape = noise(rng,9,10)*.5 + breakup*.24 + noise(rng,81,93)*.26
    floor_grime = field((floor_shape-.36)*4.1)*border
    plume_center = .5 + .065*np.sin(Y*10) - .084*Y
    plume = np.exp(-((X-plume_center)/(.12+.14*(1-Y)))**2)
    soot = field(plume*border*(.32 + .94*run)*(.8+.24*breakup)) * .89
    runoff_field = .48*noise(rng, 8, 7)+.30*breakup+.22*noise(rng,54,39)
    runoff_body = field((runoff_field - .44)*6)*border
    runoff_edge = field(1-abs(runoff_field-.46)*28)*border
    runoff = field(.65*runoff_body+.38*runoff_edge)
    rings = np.zeros_like(X)
    for cx, cy, rad in ((.37,.35,.22),(.63,.66,.144),(.70,.38,.099)):
        distance = np.hypot(X-cx,(Y-cy)*1.62)
        rings = np.maximum(rings, field(1-abs(distance-rad)*123))
    wipe = field((.5*noise(rng,21,6)+.31*breakup+.19*noise(rng,94,83)-.55)*3.7)
    bench_residue = field(rings*(.30+.68*breakup)+wipe*.74)*border
    for name, color, mask in [
        ("damp_streaks", [49, 48, 32], damp * .81),
        ("plaster_spall", [75, 62, 44], spall * .86),
        ("floor_grime", [43, 38, 25], floor_grime * .83),
        ("sconce_soot", [32, 22, 13], soot),
        ("floor_runoff", [40, 34, 22], runoff),
        ("bench_residue", [46, 27, 14], bench_residue),
    ]:
        pixels = np.empty((SIZE, SIZE, 4), dtype=np.float32)
        pixels[..., :3] = np.array(color) + (breakup[..., None] - .5) * 22
        if name == "floor_runoff":
            crust = runoff_edge * field((breakup-.31)*2.2)
            pixels[..., :3] += crust[..., None] * np.array([63, 52, 30])
        pixels[..., 3] = mask * 255
        folder = ROOT / "textures" / "decals"
        folder.mkdir(exist_ok=True)
        bitmap(pixels).save(folder / f"{name}.png", optimize=True)


def fixture_map():
    rng = np.random.default_rng(524)
    runoff = noise(rng, 35, 6)
    flecks = noise(rng, 104, 125)
    baked = field((noise(rng, 7, 8)*.52 + runoff*.30 + flecks*.18 - .37)*3)
    burned_edge = field((abs(Y-.46)-.28)*4.1)
    transmission = field(.93-baked*.72-burned_edge*.51-flecks*.13)
    folder = ROOT / "textures" / "fixture"
    folder.mkdir(exist_ok=True)
    bitmap(transmission*255).save(folder / "amber_glass_grime.png", optimize=True)


def contact_sheet(samples):
    sheet = Image.new("RGB", (1200, 1200), "#171917")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=21)
    draw.text((28, 25), "PRISON CELL / MATERIAL BASE COLORS", fill="#e4ddcb", font=font)
    for index, (name, sample) in enumerate(samples):
        x, y = 28 + index % 3 * 390, 75 + index // 3 * 375
        sheet.paste(sample.resize((364, 325), Image.Resampling.LANCZOS), (x, y))
        draw.text((x, y + 337), name.replace("_", " "), fill="#e4ddcb", font=font)
    sheet.save(ROOT / "reference" / "material-sheet.jpg", quality=91, optimize=True)


if __name__ == "__main__":
    names = (
        "left_plaster", "floor_concrete", "rear_block", "right_wood", "bench_wood",
        "rusted_iron", "linen_oatmeal", "mattress_ticking", "chipped_enamel",
    )
    contact_sheet([(name, material(name, i + 60)) for i, name in enumerate(names)])
    decals()
    fixture_map()
