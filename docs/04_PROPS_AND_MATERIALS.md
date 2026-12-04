# Props and materials

Reference: `assets/reference/blueprints/prop-modeling-sheet.png`.

## Budgets and pivots

| Asset | Approx. triangles | Pivot |
|---|---:|---|
| Electric chair | 5,000 | Floor center |
| Table | 10,000 | Geometric center |
| Each CRT | 3,000 | Swivel/base center |
| Surveillance camera | 2,000 | Wall bracket |
| Shock collar | 2,000 | Ring center |
| Wrist device | 1,500 | Hinge center |
| Glass/lighter/card | <1,000 | Base center |

The prop sheet's monitor portrait and older near-console shape are **non-canonical**. Model CRT housings from it, but use the current two-monitor tabletop layout and portrait-free content.

## Card assets

Create exactly three reusable card scenes:

- `CardRock`: clenched-fist pictogram.
- `CardPaper`: open-palm pictogram.
- `CardScissors`: V-hand pictogram.

Suggested size: `0.22 x 0.32 x 0.012 m`. Use identical backs, a rigid body only while moved, and a deterministic snap tween to anchors.

## Material strategy

- Shared trim sheet for welded steel, rivets, vents, and chipped paint.
- Tiling materials for concrete, bars, floor, wood, felt, cable, and leather.
- Hero props: roughly 512 px/m; small handheld props may use 1024 px/m.
- Vertex color: R rust, G wetness, B dirt, A damage blend.
- CRT glass is smoked and roughness-varied; UI is a separate emissive surface.
- Glass liquid uses a cheap separate amber mesh; avoid expensive screen-space refraction by default.

## Interaction objects

Every item scene exposes:

```text
item_id: StringName
inspection_status: UNCHECKED | CLEAR | CHEAT_FOUND
can_hide_cheat: bool
slot_anchor: NodePath
badge_anchor: NodePath
```

The inspection badge is a world-space child anchored to the item. It must follow the item when moved.

