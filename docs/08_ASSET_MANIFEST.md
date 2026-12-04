# Asset manifest

## Canonical references

| File | Purpose | Authority |
|---|---|---|
| `assets/reference/keyframes/tabletop-layout.png` | Final player-facing table composition | Canonical visual |
| `assets/reference/blueprints/tabletop-layout.png` | Exact dimensions, slots, anchors, CRT placement | Highest visual authority |
| `assets/reference/blueprints/environment-layout.png` | Room blockout and module dimensions | Canonical room layout |
| `assets/reference/blueprints/opponent-turnaround.png` | Character proportions, materials, expressions | Canonical character look |
| `assets/reference/blueprints/prop-modeling-sheet.png` | Prop forms, dimensions, pivots, budgets | Shape reference only |
| `assets/reference/style/material-lighting-bible.png` | Material families and lighting mood | Style reference |

## Production models to create

```text
environment: wall_2m, bars_1m, floor_05m, rear_gate, service_door,
             drain, conduit_set, pipe_set, chain_set, lamp_caged
furniture:   gambling_table, electric_chair_player, electric_chair_opponent
electronics: crt_vitals, crt_counts, surveillance_camera, power_box
items:       card_rock, card_paper, card_scissors, whiskey_glass,
             metal_lighter, wrist_device_left, wrist_device_right, shock_collar
character:   opponent_body, opponent_clothes, opponent_hair,
             opponent_teeth, opponent_eyes
```

## Production textures/materials

Create shared PBR sets for concrete, prison paint, oxidized steel, black iron, dark wood, felt, floor tile, rubber cable, CRT glass, clear glass/liquid, leather, skin, prison cloth, red LED, green phosphor, and amber lamp.

## Naming

- Scenes: `PascalCase.tscn`.
- Scripts/resources: `snake_case.gd`, `snake_case.tres`.
- Meshes/materials/textures: `category_asset_variant`.
- Anchors and sockets must keep the exact names in `docs/02_ENVIRONMENT_AND_TABLE.md`.

