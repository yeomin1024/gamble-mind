# Claude Opus 5.5 — implementation entry point

Implement a Godot 4 3D horror gambling game using this repository as the production handoff. Begin with README.md, docs/01_SPEC.md and data/layout.json. Korean docs carry the detailed modeling and gameplay contract.

## Latest user override — highest priority

**Remove every physical item tray and both central result-card containers. Replace them with FLAT WHITE LINE OUTLINES on the felt. Objects remain.** There are 24 occupied item outlines in four 3-column × 2-row banks, and two empty result outlines. Never turn these markings back into raised rims, plates, boxes or recessed wells. The upright card racks remain.

## Locked visual contract

- Broad rectangular table, full layout readable; player +Z/bottom, opponent -Z/top.
- Four banks, six objects each. Exact placements and visual fixture states are in layout.json.
- Three rectangular cards on each rack. Player sees own red fist / blue open palm / green V card faces. Only opponent backs are visible.
- Left embedded side CRT = inventory; right embedded side CRT = heartbeat + five lives. Upper half opponent RED, lower half player GREEN. No face portraits, cyan player screens or central result monitor.
- Preserve inspection badges (green check / grey dash / red exclamation), tags, center divider, front suit carvings and two chained shackles.
- A dark enclosed room, not a corridor. Back wall almost black. Rusty practical mechanical props, weak amber overhead lighting; no polished gold look.

## Authority order

Latest user instructions > docs/01_SPEC.md + JSON > exact SVG blueprints > final art images > generated modeling form sheets > blockout finish. The generated multi-view sheets may contain perspective inconsistencies; do not infer measurements from them. Metric sizes are proposed production scale, not measured from a real object.

## What is supplied

Two final art references, three modeling reference sheets, five dimensioned/contract diagrams in SVG+PNG, layout and rule data, editable UI SVG+PNG, Blender source and five GLB blockouts, a tested Godot spatial viewer and rebuild scripts. **The blockouts are not final art assets.** They demonstrate scale, positions and card privacy. The supplied UI textures are static fixtures, not live counters. No gameplay, character, final rig, audio recording, finished PBR maps or shipping build is claimed.

## Work order

1. Open the existing viewer; inspect F1/F2/F3, then L work lighting. Check all 24 white item outlines and two result outlines before changing art.
2. Replace blockout meshes with authored meshes at their existing transforms. Keep the Blender/Godot unit mapping. Model weathering with proper materials, not a flattened reference image on a plane.
3. Implement independent MatchState, stock/lives, simultaneous lock/reveal and unit tests. Keep confirmed rules and provisional rules separate.
4. Implement camera ray interaction, card owner privacy, result placement and flip, per-object inspection badges and UI hover.
5. Replace the static side screen textures with SubViewports driven by MatchState. Keep red/green ownership and left/right information grouping.
6. Light against final/room.png and final/table.png. Use neutral work lighting only for modeling, not final gameplay. Add audio, settings, reduced flicker and subtle camera movement after gameplay works.
7. Run docs/05_ACCEPTANCE.md and produce the same camera comparison shots.

## Unresolved gameplay decisions

The initial request mentioned five inspection points per participant, but the approved visual now has 12 objects per participant. Do not delete objects to force that old rule. Resolve the mapping in a separate design decision. Cheat skill effects/costs, opponent character, AI difficulty, tie consumption and stock exhaustion policies are not confirmed. Suggested defaults are labeled in data/game_contract.json. Do not silently present them as user requirements.

## Rebuild

```sh
python3 tools/build_specs.py
python3 -m venv .venv
.venv/bin/pip install CairoSVG==2.8.2
.venv/bin/python tools/rasterize.py
blender -b --python tools/build_models.py
godot --headless --editor --path . --import
godot --headless --path . -- --smoke
python3 tools/validate_pack.py
```

The scripts regenerate authored vector/geometry assets; they do not regenerate the AI concept art. That art is committed as PNG. Do not regenerate it merely to run the game. To change coordinates, edit tools/build_specs.py and rebuild; do not make undocumented edits to generated JSON only.
