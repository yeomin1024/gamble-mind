# Environment and tabletop specification

## World coordinates

- Godot units are meters.
- `+Y` is up.
- Table center is world/local origin `(0, 0, 0)` for layout authoring.
- Player side is `+Z`; opponent side is `-Z`.
- Room interior: `8.0 m X x 10.0 m Z x 4.0 m Y`.
- Table: `3.20 m X x 1.60 m Z x 0.82 m Y`.

## Required anchors

Create these `Marker3D` children under `GamblingTable`:

```text
CardSelect_Rock
CardSelect_Paper
CardSelect_Scissors
Submit_Player
Submit_Opponent
Item_L_01 ... Item_L_06
Item_R_01 ... Item_R_06
CRT_Opponent_Vitals
CRT_Opponent_Counts
PlayerHand_L / PlayerHand_R
OpponentHand_L / OpponentHand_R
```

Exact sizes and intended locations are shown in `assets/reference/blueprints/tabletop-layout.png`.

## Table layer stack

1. Welded steel frame, approximately 40 mm structural depth.
2. Wood substrate, approximately 18 mm.
3. Worn green felt inset, approximately 4 mm.
4. White painted/inlaid slot lines, 8-12 mm wide.

Use one static collision shape for the table body and thin optional `Area3D` boxes for each interactive slot. Do not create collision from the rendered high-poly mesh.

## Slot layout

- Near edge: three `0.22 x 0.32 m` choice-card positions with `0.08 m` gaps.
- Centerline: two `0.38 x 0.50 m` submission slots with `0.10 m` gap.
- Left and right: six `0.34 x 0.22 m` item slots per side with `0.06 m` gaps.
- Right mapping: glass, lighter, left wrist device, right wrist device, collar, empty.
- Left mapping: six generic inventory slots.
- Opponent CRTs swivel approximately 18 degrees toward `+Z` so the player can read both.

## Room modules

- 2 m wall module, 1 m barred-cell module, 0.5 m floor tile.
- Bake static room geometry where practical.
- Use one hero hanging light and restrained alarm/security accents.
- Player camera height: approximately `1.45 m` seated.
- Keep a clear 0.95 m interaction reach arc over the near table half.

