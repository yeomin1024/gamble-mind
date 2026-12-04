# Claude Opus 5.5 implementation handoff

This repository is a production-ready specification pack for a Godot 4 first-person 3D prototype. Implement the game from the documents and references; do not reinterpret the tabletop layout from older concept imagery.

## Authority order

When two sources disagree, use this order:

1. `data/gameplay_rules.json`
2. `assets/reference/blueprints/tabletop-layout.png`
3. `docs/05_GAMEPLAY_AND_UX.md`
4. `assets/reference/keyframes/tabletop-layout.png`
5. `assets/reference/blueprints/environment-layout.png`
6. Character, prop, and material sheets

The prop sheet contains an older table-screen concept. Use it only for form, scale, pivots, and materials. The production table has **no player dashboard and no center monitor**. Monitor portraits are forbidden.

## Deliverable target

Build a playable vertical slice with one room, one opponent, one match, and these phases:

`round_start -> item_inspection -> choice_select -> choice_lock -> physical_reveal -> resolve -> round_end`

The match ends when either participant reaches zero life or cannot submit a legal remaining choice.

## Non-negotiable scene rules

- The player views the full tabletop from the +Z side.
- The opponent sits at -Z in an electric chair.
- Three physical choice cards are parked at the near edge.
- Two submission slots sit on the centerline.
- Six white item slots run down each side.
- The right side starts with five objects and one empty slot.
- Inspection status is attached to the corresponding world object.
- Two opponent CRTs sit at the far-left and far-right edges and face the player.
- No player CRT, center monitor, physical poker cards, suit symbols, or UI face portraits.

## Recommended implementation order

1. Import the room and table blockout at real-world scale.
2. Create all anchor `Marker3D` nodes from `docs/02_ENVIRONMENT_AND_TABLE.md`.
3. Implement `MatchState`, `RoundState`, stock, lives, and outcome resolution as pure scripts with unit tests.
4. Implement cursor/raycast interaction and card movement between parking and submission anchors.
5. Implement item slots and per-item inspection badges.
6. Build the two far CRTs with `SubViewport`/`ViewportTexture` or world-space meshes.
7. Add opponent rig, idle/choice/reaction animations, chair restraints, and camera micro-motion.
8. Add materials, lighting, audio, accessibility, save/config, and QA passes.

## Definition of done

Use `docs/09_ACCEPTANCE_CHECKLIST.md`. A screenshot from the player camera must match the topology and information hierarchy of `assets/reference/keyframes/tabletop-layout.png` before art polish begins.

