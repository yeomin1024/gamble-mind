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
| Bottle, tumbler, amber liquid and magnifier lens | Existing glass and liquid materials | Use the glass and amber albedo images listed in the all-surface audit, retaining opacity and geometry for the vessels and lens; use [dark wood](../assets/textures/wood_planks_dark.jpg) on the magnifier handle and [rusted iron](../assets/textures/iron_rust.jpg) on its rim and the lighter. |
| Shared stake display and dial | [Display SVG](../assets/ui/stake_control.svg), [rubber](../assets/textures/prop_grip_rubber.jpg), [blackened steel](../assets/textures/prop_blackened_steel.jpg) | Animate the dial pointer and update the digit in Godot. Keep the printed heart and physical controls separate. |
| Right wall cabinet, cabinets and seat props | [Cabinet face](../assets/textures/room_shock_cabinet_face.jpg), [rusted iron](../assets/textures/iron_rust.jpg), [worn upholstery](../assets/textures/room_chair_upholstery.jpg), [dark wood](../assets/textures/wood_planks_dark.jpg) | Treat the cabinet and cables as visual scene props. Use existing materials for frames, seat pads and wood surfaces. |

The new JPGs are RGB albedo maps. Import them as color textures; use material roughness for matte response. Use the PNG graphics for one-time face overlays and use geometry or presets for metalness, depth, glass and LED emission. The base JPEG recipes use existing repository texture photos and can be regenerated with `python tools/build_prop_textures.py`; use `tools/build_specs.py` and `tools/rasterize.py` for the SVG graphics and PNG exports. Then rebuild the GLBs with Blender and run `python tools/validate_pack.py`.

2026-12-05 오전 8시 기준 전체 변경 내역과 웹 적용 순서는 [최종 구현 인수 지시서](2026-12-05-final-implementation.md)를 참고한다.

## 테이블 아이템 10종 확인표

각 행의 단독 GLB는 [모델 폴더](../assets/models)에 있다. 같은 모델이 테이블 모델에도 진영별로 한 번씩 들어간다.

| 아이템 | GLB 이름 | 모델에 실제 적용된 표면 |
| --- | --- | --- |
| 전자기기 탐지기 | `device_detector_blockout.glb` | 플라스틱, 손잡이 고무, 탐지부 그래픽, 제어판 그래픽 |
| 거짓말탐지기 | `polygraph_blockout.glb` | 흑착색 철, 낡은 종이, 기록지 그래픽 |
| 돋보기 | `magnifier_blockout.glb` | 녹슨 철, 어두운 목재, 반투명 렌즈 |
| 전파차단기 | `signal_blocker_blockout.glb` | 흑착색 철, 표시등과 어두운 패널 재질 |
| 술잔 | `glass_blockout.glb` | 반투명 빈 유리 외피와 별도 호박색 액체 메시 |
| 술병 | `bottle_blockout.glb` | 반투명 유리 외피, 별도 액체 메시, 녹슨 철 뚜껑 |
| 수첩 | `notebook_blockout.glb` | 낡은 종이와 가죽 표지 |
| 담배갑 | `cigarette_pack_blockout.glb` | 낡은 종이 포장 |
| 라이터 | `lighter_blockout.glb` | 녹슨 철 몸체와 뚜껑 |
| 탁상 경보 스위치 | `alarm_switch_blockout.glb` | 흑착색 철 외함과 빨간 버튼 재질 |

유리와 액체는 이미지 텍스처가 적용된 별도 메시와 셰이더를 사용한다. 이 목록은 모델·재질 인수 범위이며, 아이템 사용이나 검사 결과를 처리하는 게임 로직은 구현자가 연결한다.

전면·후면·옆면·밑면을 포함한 최종 GLB의 적용 기준과 검사 범위는 [전체 표면 텍스처 검수표](all-surface-texture-audit.md)를 따른다.
