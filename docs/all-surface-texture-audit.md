# 전체 표면 텍스처 검수표

최종 검사 범위는 [모델 폴더](../assets/models)의 방 GLB, 테이블 GLB, 게임 아이템 단독 GLB 10종과 별도 보관된 구형 수갑 GLB까지 총 13개다. 모든 메시 primitive에 UV와 GLB 내장 기본색 이미지가 연결되어 있어야 한다. 앞면 그래픽과 옆면·밑면 재질이 다른 물체는 그래픽 영역과 나머지 메시 표면을 따로 검사한다.

| 표면 | 이미지 |
|---|---|
| 카드 앞면·뒷면 | 기존 [가위](../assets/ui/card_scissors.png), [바위](../assets/ui/card_rock.png), [보](../assets/ui/card_paper.png), [뒷면](../assets/ui/card_back.png). 기존 방향과 앞뒷면 아트 유지. |
| 카드 두께·모서리·베벨 | [카드 종이 단면](../assets/textures/card_edge_stock.jpg). 카드 코어 메시 전체에 적용. |
| 수량판·목숨판 | 기존 [수량 화면](../assets/ui/monitor_stock.png), [목숨 화면](../assets/ui/monitor_life.png). 옆·뒤·밑면과 화면 주변 베젤에 [전광판 외함 금속](../assets/textures/monitor_housing_steel.jpg). |
| 공유 다이얼과 행거 | [하트 화면](../assets/ui/stake_control.png), [베젤](../assets/textures/table_stake_bezel.jpg), [고무](../assets/textures/prop_grip_rubber.jpg), [철](../assets/textures/iron_rust.jpg). 표시창의 숫자는 런타임 텍스처로 갱신. |
| 잔과 병의 안쪽·바깥쪽·바닥, 돋보기 렌즈 | [유리 표면](../assets/textures/prop_glass_surface.jpg). 반투명 재질 속성 유지. 병마개와 렌즈 테두리는 [녹슨 철](../assets/textures/iron_rust.jpg). |
| 잔과 병의 액체 | [호박색 액체](../assets/textures/prop_amber_liquid.jpg). 유리와 분리한 메시로 윗면·옆면·밑면에 연결. |
| 탐지기, 폴리그래프, 수첩, 담배갑, 라이터, 차단기, 경보 스위치 | [소품 인수 문서](prop-texture-handoff.md)의 전용 그래픽·표면을 사용. 공통 검은 렌즈·조작부에 [어두운 표면](../assets/textures/prop_dark_lens.jpg), 빨간 버튼·LED에 [적색 표시등 재질](../assets/textures/prop_red_indicator.jpg) 사용. |
| 슬롯·결과 표시, 태그·상태 배지 | [분필 표시](../assets/textures/table_chalk_marking.jpg), [낡은 종이](../assets/textures/prop_aged_paper.jpg), [미검사](../assets/ui/unchecked.png), [이상 없음](../assets/ui/clear.png), [발각](../assets/ui/found.png). 홀더에는 어두운 표면 이미지를 적용. |
| 테이블 천·하부·다리, 방 벽·바닥·천장 | [펠트](../assets/textures/felt_green.jpg), [목재](../assets/textures/wood_planks_dark.jpg), [벽](../assets/textures/wall_peeling.jpg), [바닥](../assets/textures/floor_concrete.jpg), [천장](../assets/textures/ceiling_concrete.jpg). 뒤벽도 [암전용 이미지](../assets/textures/room_blackout_surface.jpg)를 유지하고 Godot에서 빛을 받지 않게 한다. |
| 조명·철창·의자·전선·장식 소품 | [등 전구](../assets/textures/room_frosted_bulb.jpg), [철](../assets/textures/iron_rust.jpg), [가죽](../assets/textures/room_chair_upholstery.jpg), [케이블](../assets/textures/room_cable_jacket.jpg)과 [최종 인수 문서](2026-12-05-final-implementation.md)의 벽 장비별 이미지. |

이미지 복제본을 물체마다 새로 만드는 대신 동일 재질은 같은 이미지로 연결한다. 유리 투명도·금속성·발광은 기본색 이미지와 별도로 유지한다. 카메라와 라이트는 렌더링 노드라 표면 이미지 검사 대상이 아니다. Claude가 새 GLB를 내보낼 때 `python tools/validate_pack.py`를 실행하면 누락된 UV, 재질 이미지 또는 내장 파일을 오류로 잡는다.

## Claude 웹 뷰어에서 유지할 사항

별도 웹 브랜치의 [`179e5a1` 구현](https://github.com/yeomin1024/gamble-mind/blob/179e5a1/web/scene.js)은 이미 GLB를 직접 읽는다. 최신 모델로 교체하고, 호스팅 환경이 GLB 대신 내장 glTF JSON을 요구한다면 최신 GLB의 BIN과 이미지까지 포함해 다시 내보낸다. 이전 JSON을 그대로 배포하지 않는다.

`dressWorld`의 암전 벽·전구·빨간 LED·분필 재질 재지정과 LED 애니메이션은 내장 `map`을 없애는지 검토한다. 불필요한 재질 교체를 제거하고, 필요한 경우 기존 `map`을 넘긴 채 unlit·emissive 속성만 조정한다. 화면을 갱신할 때는 정적 기본색 이미지를 런타임 CanvasTexture로 교체할 수 있다. 유리의 `transparent` 속성과 면별 UV는 다시 그리지 않고 GLB에서 유지한다.
