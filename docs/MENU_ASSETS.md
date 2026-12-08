# 메뉴 UI 자산 목록

[메뉴 화면 UI 제작 지시서](https://github.com/yeomin1024/gamble-mind/blob/8842ed11cc186436445a972a7b31d82a83408d66/design/main_menu/README.md)의 7절 자산입니다. 아래 파일은 모두 [`assets/ui/menu/`](../assets/ui/menu/)에 있으며, 각 이름에 `.svg`와 `.png`를 붙여 사용합니다. SVG는 1배 크기이며 윤곽, 클리핑, 표면 질감을 따로 편집할 수 있습니다. 질감 이미지는 SVG 안에 포함되어 있습니다. PNG는 투명 배경의 2배 출력입니다. [1920×1080 화면 기준 이미지](../assets/reference/final/ui/)는 같은 부품으로 조립했습니다.

## 감옥 도박장 외형

- 메인은 철창과 빈 의자, 게임 선택은 위에서 본 도박 테이블, 로그는 기록실, 설정은 배전반이 달린 벽, 크레딧은 펜던트 아래 감방을 사용합니다. 모두 이번 메뉴를 위해 제작한 1920×1080 원본 배경입니다. 조립 시 화면 JPG와 같은 이름의 배경을 사용합니다. [배경 JPG](../assets/ui/menu/backgrounds/)
- 다이스는 닳은 주사위 두 개, 가위바위보는 빨간 주먹·파란 손바닥·초록 가위가 인쇄된 카드 세 장, 포커는 부채꼴 카드 다섯 장을 그린 새 이미지입니다. 그림은 SVG에 격리된 투명 이미지 레이어로 포함했습니다. 크레딧에는 철창과 맥박을 새긴 카드 뒷면을 양쪽에 두 장씩 배치합니다.
- 메인 CRT는 위에 빨간 상대 맥박, 아래에 초록 플레이어 맥박과 진영별 하트 다섯 개를 표시합니다. 상대 맥박에는 `ecg_line.svg`의 알파를 마스크로 사용해 빨강을 입힙니다.

## 파일과 상태

| 파일 이름 | 1배 크기 (px) | 상태 | 9-slice 여백 (1배 px) |
|---|---:|---|---|
| `logo_gamble_mind_normal`, `logo_gamble_mind_n_off` | 700×300 | 보통, N 소등 | — |
| `plate_menu_normal`, `plate_menu_selected`, `plate_menu_locked` | 560×80 | 보통, 고름, 잠김. LED 별도 | — |
| `plate_tab_normal`, `plate_tab_selected` | 330×104 | 보통, 고름 | — |
| `plate_row_normal`, `plate_row_selected` | 760×100 | 보통, 고름 | 22 / 22 / 22 / 22 |
| `plate_stat` | 396×104 | 공통 | — |
| `plate_level_normal`, `plate_level_selected` | 200×96 | 보통, 고름 | — |
| `button_red_normal`, `button_red_pressed` | 330×96 | 보통, 누름 | — |
| `button_plain_normal`, `button_plain_pressed` | 250×74 | 보통, 누름 | — |
| `led_off`, `led_red`, `led_green` | 18×18 | 꺼짐, 빨강, 초록 | — |
| `switch_toggle_on`, `switch_toggle_off` | 118×50 | 켬, 끔 | — |
| `slider_track` | 360×40 | 막대 | — |
| `slider_thumb` | 32×40 | 손잡이 | — |
| `crt_frame` | 560×440 | 투명 개구부가 있는 틀 | 48 / 48 / 48 / 48 |
| `card_game_normal`, `card_game_selected`, `card_game_locked` | 516×520 | 보통, 고름, 잠김. 그림과 LED 별도 | — |
| `art_dice`, `art_rps`, `art_poker` | 330×190 | 각 게임 그림 | — |
| `card_back_credit` | 150×232 | 크레딧에 쓰는 뒷면 | — |
| `stamp_locked` | 240×90 | 도장 테두리 | — |
| `icon_lock` | 70×80 | 자물쇠 | — |
| `ecg_line` | 508×90 | 초록 심전도 | — |

9-slice 순서는 위·오른쪽·아래·왼쪽입니다. PNG를 원본 픽셀 좌표로 자를 때는 슬라이스 값을 두 배로 적용합니다. 표시할 때는 1배 여백을 사용합니다. 항목 판은 가운데를 채워 늘리고, CRT는 가운데를 비운 뒤 상하 27px, 좌우 30px 안쪽에 별도 화면을 배치합니다. 9-slice 사용 시 항목 판은 최소 44×44px, CRT는 최소 96×96px로 표시합니다.

## 화면에 적용할 때

- 제목 로고는 고정 벡터 윤곽입니다. 표어, 버튼명, 도장 안의 `개발 중`, 스위치 값은 화면 코드에서 그립니다. 메인 JPG는 `N`이 꺼진 순간입니다. 깜박임 줄이기를 켜면 기본 로고를 지속 표시합니다.
- 메인에서 게임 시작 → 멀티플레이 → 게임 로그 → 설정 → 크레딧 순서를 유지합니다. 고른 판은 오른쪽으로 18px 옮기고 빨간 LED를 켭니다. 잠긴 멀티플레이에 마우스를 올려도 현재 선택을 유지합니다. 위·아래 키로 이동할 때는 멀티플레이를 건너뜁니다.
- 게임 선택에서 블라인드 다이스 → 개수 한정 가위바위보 → 파이브핸드 포커 순서를 유지합니다. 고른 카드는 위로 16px 올리고 빨간 테두리 빛과 오른쪽 위 빨간 LED를 표시합니다. 왼쪽·오른쪽 키로 옮길 때는 잠긴 포커를 건너뜁니다. 마우스로 멀티플레이나 포커를 누르면 현재 선택을 유지하며 `개발 중입니다` 안내를 짧게 표시합니다.
- 설정 JPG는 `게임` 탭을 연 상태이고, 각 탭의 항목과 순서는 지시서 4절을 따릅니다. 로그의 숫자는 예시입니다. 크레딧에는 미정인 제작자 이름의 자리와 3D 방 모델 표기를 포함합니다.

| 화면 | 기준 이미지 |
|---|---|
| 메인 | [main_menu.jpg](../assets/reference/final/ui/main_menu.jpg) |
| 게임·난이도 선택 | [game_select.jpg](../assets/reference/final/ui/game_select.jpg) |
| 게임 로그 | [game_log.jpg](../assets/reference/final/ui/game_log.jpg) |
| 설정 | [settings.jpg](../assets/reference/final/ui/settings.jpg) |
| 크레딧 | [credit.jpg](../assets/reference/final/ui/credit.jpg) |
