# Prop assets and texture handoff

Use the [current room and table meshes](../assets/models) and [layout](../data/layout.json) as the source of truth. The table, existing card faces and racks, result outlines, and two side displays keep their dimensions and placement. The shared stake dial uses the existing heart-and-number display and has a local preview of values 1–5.

## Handheld detector

Import [device_detector_blockout.glb](../assets/models/device_detector_blockout.glb) with its origin on the tabletop contact plane. It fits a 360 × 440 mm slot and measures about 86 × 43 × 366 mm (width × height × depth). In Godot coordinates the flat paddle points toward −Z, the ribbed grip toward +Z, and the markings face +Y. Keep the chamfered paddle, separate control housing and narrow grip as distinct silhouettes. These parts already exist in the GLB; the two yellow graphics are flat overlays, so the front border stays legible without baking highlights into the map. Treat detector feedback as game-driven UI.

## Maps by surface

| Surface | Image or material | Application |
| --- | --- | --- |
| Detector shell and control body | [Molded polymer](../assets/textures/prop_molded_polymer.jpg) | Matte albedo; keep raised seams and bevels in the mesh. |
| Detector paddle and control graphics | [Paddle](../assets/ui/detector_paddle.png), [control panel](../assets/ui/detector_panel.png) | Map each image once to its named face with no repeat. The matching SVGs are editable sources. |
| Grip and stake dial | [Grip rubber](../assets/textures/prop_grip_rubber.jpg) | Dark matte albedo; keep handle ribs and cable silhouettes in geometry. |
| Chain links, ceiling cuffs, polygraph housing, blocker and alarm housing | [Blackened steel](../assets/textures/prop_blackened_steel.jpg) | Use the same albedo across these pieces; use different UV scale per object. |
| Notebook paper and cigarette packaging | [Aged paper](../assets/textures/prop_aged_paper.jpg) | Matte albedo. The notebook cover can reuse [worn leather](../assets/textures/leather_worn.jpg). |
| Polygraph printout | [Graph and trace](../assets/ui/polygraph_trace.png) | Map once onto the paper strip. The line is a visual reference; replace or animate it if the UI needs live data. |
| Bottle, tumbler, amber liquid and magnifier lens | Existing glass and liquid materials | Use transparent/tinted materials and geometry for the vessels and lens; use [dark wood](../assets/textures/wood_planks_dark.jpg) on the magnifier handle and [rusted iron](../assets/textures/iron_rust.jpg) on its rim and the lighter. |
| Shared stake display and dial | [Display SVG](../assets/ui/stake_control.svg), [rubber](../assets/textures/prop_grip_rubber.jpg), [blackened steel](../assets/textures/prop_blackened_steel.jpg) | Animate the dial pointer and update the digit in Godot. Keep the printed heart and physical controls separate. |
| Right wall cabinet, cabinets and seat props | [Cabinet face](../assets/textures/room_shock_cabinet_face.jpg), [rusted iron](../assets/textures/iron_rust.jpg), [worn upholstery](../assets/textures/room_chair_upholstery.jpg), [dark wood](../assets/textures/wood_planks_dark.jpg) | Treat the cabinet and cables as visual scene props. Use existing materials for frames, seat pads and wood surfaces. |

The new JPGs are RGB albedo maps. Import them as color textures; use material roughness for matte response. Use the PNG graphics for one-time face overlays and use geometry or presets for metalness, depth, glass and LED emission. The base JPEG recipes use existing repository texture photos and can be regenerated with `python tools/build_prop_textures.py`; use `tools/build_specs.py` and `tools/rasterize.py` for the SVG graphics and PNG exports. Then rebuild the GLBs with Blender and run `python tools/validate_pack.py`.

2026-12-05 오전 8시 기준 전체 변경 내역과 웹 적용 순서는 [최종 구현 인수 지시서](2026-12-05-final-implementation.md)를 참고한다.
