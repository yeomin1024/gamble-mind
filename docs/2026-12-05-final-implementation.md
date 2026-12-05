# 2026-12-05 최종 구현 인수 지시서

비교 범위는 한국 시간 2026-12-05 오전 08:00 직전 `main`의 [a3b22e8](https://github.com/yeomin1024/gamble-mind/commit/a3b22e8) (05:52:19)부터 사용자 요청 전 최종 [8de73d5](https://github.com/yeomin1024/gamble-mind/commit/8de73d5) (15:20:01)까지다. [전체 변경 비교](https://github.com/yeomin1024/gamble-mind/compare/a3b22e8...8de73d5). 이 문서와 같은 커밋은 해당 범위의 누락 재질을 보충한다.

Claude 웹 뷰어는 별도 브랜치 [ad2079b](https://github.com/yeomin1024/gamble-mind/commit/ad2079b) (06:47:57 KST)를 확인했다. 거기서 작업을 이어갈 경우 웹 파일 위에 최신 `main`의 데이터와 에셋을 반영하고 아래 웹 이식 항목을 적용한다. 공간과 크기는 이 브랜치의 옛 씬 상수보다 최신 [layout.json](../data/layout.json), [room_props.json](../data/room_props.json), [ceiling_cuffs.json](../data/ceiling_cuffs.json), [table_items.json](../data/table_items.json) 및 모델이 우선한다.

## 커밋별 차이와 최종 판정

| 커밋 | 변경 | 최종 반영 |
|---|---|---|
| `e3e9c08` | 전광판 매립, 두 진영의 동일한 10종 아이템, 문을 플레이어 쪽으로 이동, 뒷벽 암전 | 유지. 문은 후속 커밋에서 해당 벽 중앙으로 이동. |
| `baa315d` | 철창 앞·뒤·양옆과 지지 브래킷 보강, 상대 양옆에 독립 기계 배치 | 철창·브래킷 유지. 독립 기계는 삭제됨. |
| `ae4c4b7` | 양쪽 벽에 수납·정비 장비 추가, 정중앙 문, 테이블 양 끝에 의자 2대 | 유지. 커졌던 독립 기계는 삭제됨. |
| `eccbbc7` | 상대 옆 독립 기계 삭제, 오른쪽 벽 장비와 장식 케이블, 중앙 목숨 조절부 | 배치 유지. 빨강·초록 두 줄 버튼 버전은 다음 단계에서 교체됨. |
| `f23b1fc` | 공용 다이얼 1개와 하트·숫자 표시창 1개, 천장 쇠사슬과 빈 수갑 | 유지. |
| `8de73d5` | 봉형 탐지기, 소품용 재질·표면 그래픽 | 유지. 자세한 모델 방향과 UV는 [소품 인수 문서](prop-texture-handoff.md) 참고. |

## 방과 장식 에셋

좌표는 미터, Y 위, 플레이어 +Z, 상대 −Z, 플레이어 기준 오른쪽 +X. 내부는 7.40 × 3.30 × 6.80 m. 상대 뒤 벽은 무조명 검정으로 암전시키고 양옆의 낡은 설비에만 희미한 빛을 준다. 좌우 벽은 재질 패널과 리브·수평 레일을 조합한다. 출입문 중심은 (0, 1.25, +3.30), 의자 중심은 X=0, Z=±1.97이다. 문 이미지는 방 안쪽(−Z)을 향하는 면에 한 번 매핑한다.

| 부품 | 사용할 이미지와 적용 |
|---|---|
| 왼쪽·오른쪽 벽, 검은 뒤벽, 바닥, 천장 | 좌우 벽 [벽 페인트](../assets/textures/wall_peeling.jpg)를 수평 연결. 뒤벽은 검정 unlit. 바닥 [콘크리트](../assets/textures/floor_concrete.jpg), 천장 [천장재](../assets/textures/ceiling_concrete.jpg) 반복. |
| 중앙 철문·기존 왼쪽 계전함 | [철문](../assets/textures/door_steel_front.jpg), [계전함](../assets/textures/relay_cabinet_front.jpg)을 각각 한 면에 적용. 이미지에 포함된 윤곽을 같은 자리에 이중으로 돌출시키지 않는다. |
| 보관 철창·선반·브래킷 | 프레임은 [녹슨 철](../assets/textures/iron_rust.jpg), 선반의 동전통은 [동전통 옆면](../assets/textures/tin_canister_side.jpg) X 방향 랩. 철창 네 면의 창살과 래치, 브래킷은 메시. |
| 보안 CRT·환풍구·환풍기·CCTV·전화기·현금함 | [CRT 베젤](../assets/textures/crt_monitor_front.jpg), [통풍구](../assets/textures/vent_grille.jpg), [환풍기 외함](../assets/textures/wall_fan_housing.jpg), [현금함 앞면](../assets/textures/cashbox_front.jpg). CRT 잡음과 CCTV LED는 런타임, 전화기 외함은 [성형 플라스틱](../assets/textures/prop_molded_polymer.jpg) 또는 무광 다크 컬러. |
| 왼쪽 사물함·증거물 서랍·입고 상자 | [사물함 도장](../assets/textures/room_intake_enamel.jpg), [서랍 철판](../assets/textures/room_evidence_steel.jpg), [낡은 종이](../assets/textures/prop_aged_paper.jpg). 손잡이·서랍 경계는 메시. |
| 오른쪽 공구 랙·배전함·접속함 | [공구 랙 표면](../assets/textures/room_tool_rack_finish.jpg), [흑착색 철판](../assets/textures/prop_blackened_steel.jpg), 필요 시 [접속함 앞면](../assets/textures/junction_box_front.jpg). 고리와 LED는 별도 메시. |
| 오른쪽 벽의 밀폐형 장면 소품 | [장비 정면](../assets/textures/room_shock_cabinet_face.jpg) 한 번 매핑. 오른쪽 벽에서 방 안쪽(−X)을 향한다. 외함은 흑착색 철판. 상대 양옆에 바닥 기계를 생성하지 않는다. |
| 두 좌석·천장 사슬·빈 수갑 | [의자 가죽](../assets/textures/room_chair_upholstery.jpg), [어두운 목재](../assets/textures/wood_planks_dark.jpg), [흑착색 철판](../assets/textures/prop_blackened_steel.jpg). 의자 2대, 천장 묶음 3개·빈 수갑 4개. 형태와 버클, 잠금 부분은 메시. |
| 벽·천장·바닥의 장식 케이블 | [케이블 피복](../assets/textures/room_cable_jacket.jpg). [방 계획도](../blueprints/room-plan.png)와 [Blender 생성기](../tools/build_models.py)의 장식 곡선이 기준이다. 천장에는 엇갈린 처짐, 바닥에는 오른쪽 장비에서 두 의자 뒤로 분기하는 연출을 유지한다. |

## 테이블·조작부·소품

- 상판 4.20 × 2.70 m, 펠트 Y=0.85. [펠트](../assets/textures/felt_green.jpg), [나무](../assets/textures/wood_planks_dark.jpg), [모서리 철판](../assets/textures/iron_plate_rivets.jpg), [철띠](../assets/textures/iron_band_rivets.jpg), [앞판 문양](../assets/textures/apron_suits.jpg)을 기존 UV 규칙으로 재사용. 슬롯과 결과 테두리는 텍스처에 굽지 말고 선 또는 데칼로 만든다.
- 360 × 440 mm 아이템 슬롯 24개를 유지한다. `layout.slots`의 `prop`이 있는 칸에만 모델을 배치한다. 플레이어와 상대 각각 전자기기 탐지기, 거짓말탐지기, 돋보기, 전파차단기, 술잔, 술병, 수첩, 담배갑, 라이터, 탁상형 경보 스위치를 한 개씩 두고 두 칸은 비운다. 헌 컵·라이터·수갑 패턴으로 슬롯을 채우지 않는다. 술과 렌즈는 투명도·거칠기 재질, 면 그래픽은 [탐지기 앞판](../assets/ui/detector_paddle.png), [조작판](../assets/ui/detector_panel.png), [기록지](../assets/ui/polygraph_trace.png)를 사용한다. 전체 10종 경로는 [소품 인수 문서](prop-texture-handoff.md)에 있다. 검사 아이콘 [미검사](../assets/ui/unchecked.svg), [이상 없음](../assets/ui/clear.svg), [발각](../assets/ui/found.svg)은 상태에 따라 바꾼다.
- 세워 둔 기존 카드 3종은 진영당 한 세트씩 사용한다. 카드 앞면 방향·크기와 뒷면 아트는 그대로. 결과 두 칸은 중앙 세로축 Z=±0.32의 흰 선으로만 표시한다.
- 수량판은 왼쪽 X=−1.88, 목숨판은 오른쪽 X=+1.88. 하우징 크기는 월드 축 기준 0.40 × 0.06 × 1.86 m이며 화면은 Y≈0.85에서 위로 향한다. 상대 빨강, 플레이어 초록. [수량판](../assets/ui/monitor_stock.svg), [목숨판](../assets/ui/monitor_life.svg)은 정적 기준이며 실제 숫자·맥박·하트는 동적으로 그린다.
- 공유 다이얼은 520 × 230 mm, (0, 0.85, 0). [베젤 금속](../assets/textures/table_stake_bezel.jpg), [고무](../assets/textures/prop_grip_rubber.jpg), [공유 화면](../assets/ui/stake_control.svg) 사용. 중앙 구분선은 `divider_segments`의 두 부분으로 나누어 다이얼 위를 가로지르지 않게 한다. 왼쪽 표시창에는 하트와 숫자만 하나씩, 오른쪽에는 물리 다이얼 하나. Godot에서 휠로 1–5가 바뀌는 현 상태는 프리뷰다. 실제 배팅 승인·목숨 차감 규칙은 [게임 계약](../data/game_contract.json)의 미정 항목을 따른다.

## Claude 웹 뷰어 이식 순서

1. `web/main.js`의 데이터 로드를 최신 JSON으로 맞춘다. `web/materials.js`의 이미지 목록에 위 경로의 표면을 추가하고 이미지 기반 기본색은 sRGB, 거칠기·범프는 선형으로 처리한다. 표시창·정면·그래픽 텍스처는 clamp, 둘레 표면만 repeat. 새 재질 JPG는 보정 가능한 알베도다.
2. `web/scene.js`의 문은 +Z에서 안쪽을 향하도록 그룹을 돌리고, 옛 `restraint_chair` 분기를 두 좌석 ID로 교체한다. 벽 신규 장비, 네 면 철창, 검은 뒷벽, 장식 케이블, 사슬을 적용한다. 해당 JS의 기존 `builtProps/missingProps` 검사에서 실제로 누락된 ID가 없는지 확인한다.
3. 같은 파일에서 상판에 수직으로 서 있던 CRT 그룹, 쐐기 받침, 원래 높이의 글로우를 없앤다. 메시는 월드 축 치수로 만들고 화면 평면만 Y 위쪽으로 회전한다. 항목 미구현 시절의 `forbidden` 검사 대신 양쪽 카드 6장, 실제 소품 20개, 빈 칸 4개를 검증한다.
4. `web/screens.js`에 공용 표시 숫자를 추가하고 심장·숫자 이외의 화면 요소는 그리지 않는다. `main.js`에서 다이얼 입력과 포인터 각도를 프리뷰에만 연결한다. 화면과 다이얼은 기존 결과 카드의 크기와 위치를 유지해야 한다.
5. [실제 Godot 화면](../assets/reference/revised/room-and-table.png), [테이블 평면](../blueprints/table-top.png), [방 평면](../blueprints/room-plan.png), [소품 치수표](../blueprints/table-items.png)를 대조한다. 시점에서 두 전광판이 평면이며 뒷벽이 보이지 않는지, 반대쪽 카드 앞면이 노출되지 않는지, 중앙이 단일 화면과 단일 다이얼인지 확인한다. 웹 변경은 이 문서의 독립 구현 단계다. 이 커밋의 GLB와 Godot 뷰어는 공간 확인용이다.

최신 재질 바인딩은 [전체 표면 텍스처 검수표](all-surface-texture-audit.md)를 따른다. 특히 카드 옆면, 유리와 액체, 전광판 외함에 GLB 내장 이미지를 유지한다.
