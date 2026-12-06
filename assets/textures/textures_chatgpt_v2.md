# Gamble Mind 재질 이미지 추가 59장 — ChatGPT용 (읽고 그대로 만들고 각 저장 경로에 올리기)

작성 2026-12-06 v3.8 · Claude — v3.8: 테이블 위 **모든 선 표시**를 방 분위기에 맞춘 띠 이미지 72~78번 (20~71번은 다 올라와 있으니 **72~78번 일곱 장만** 만들면 됨 — 칸 선 홈 72·누를 수 있음 틀 놋쇠 73·사용 중 틀 노란 페인트 74·ACTIVE 판 바탕 75(글자는 게임이 씀)·흰 분필 획 76·마른 피 붓 획 77·속임수 자리 문양 새김 78) · v3.7: 두 자리 천장에 매다는 전기충격 모자 67~71번 (20~66번은 다 올라와 있으니 **67~71번 다섯 장만** 만들면 됨 — 모자 겉 철판 67·꼭대기 단자판 68·안쪽 스펀지 69·가죽 턱끈 70·늘어진 굵은 전선 71 · 전극·집게는 기존 `prop_copper_terminal`, 천장 받침·도르래는 기존 `iron_plate_rivets`·`iron_rust`) · v3.6: 상대 얼굴에 씌울 가면 62~66번 (20~61번은 다 올라와 있으니 **62~66번 다섯 장만** 만들면 됨 — 사용자가 준 가면 사진과 똑같은 가면: 앞면 색 62·높낮이 63·안쪽 64·꿰맨 노끈 65·표면 결 66) · v3.5: 블라인드 다이스용 주사위·주사위 통 57~61번 (20~56번은 다 올라와 있으니 **57~61번 다섯 장만** 만들면 됨) · v3.4: 거짓말 탐지기를 손을 얹는 간단한 형태로 바꿈 — 손 얹는 판 55번·바늘 계기 56번 (몸통은 기존 `prop_blackened_steel`, 옛 기록지 45번은 새 형태에서 안 씀) · v3.3: 새 아이템 테이저건·리모컨·탐지 차단 스티커용 51~54번 (몸통·손잡이·방아쇠·종이 받침은 기존 이미지 `prop_molded_polymer`·`prop_grip_rubber`·`prop_black_bakelite`·`prop_aged_paper` 를 씀) · v3.2: 사용자 지적 "술잔, 술병은 그대로인데?" — 술잔 유리 때 마스크 49번 · 술병 상표 50번 추가 (20~48번은 다 올라와 있으니 **49·50번 두 장만** 만들면 됨) · v3.1: 20번 프롬프트가 이미지 도구의 폭력 관련 심사에서 거절돼 다시 씀 ('손으로 만든 합선 장치'·'불에 탄 자국이 뿜어져 나감'·'불법'·'피' 낱말을 빼고 '옛날 전기 시험 상자 윗판'·'검붉은 얼룩'으로 — 배치·크기 그대로) · v3.0: 모든 장에 공포·섬뜩한 분위기 + 옅은 마른 핏자국 규칙, 분위기 안 맞는 기존 이미지 10장을 다시 만드는 37~47번(`_v2`), 감시카메라 몸통 48번 · v2.1: 2차 전수 조사로 27~36번 10장 추가 (전광판·판돈 표시창·CRT 화면 바탕, 라이터·돋보기 테, 술병 코르크·갈색 유리, 담뱃갑·은박 띠, 수첩 고무줄, 드럼통, 양동이) · v2.0: 합선기 3장 + 한 색·빌린 이미지 면 4장

이 이미지들은 3D 모델 **표면에 씌우는 재질 사진**이다. 장면 그림이 아니다. 조명·그림자·원근은 게임이 따로 계산하므로 이미지에는 넣지 않는다. (1~19번 이미지는 `textures_chatgpt.md` v1.1 — 이미 다 올라와 있으니 만들지 않는다.)

| 번호 | 저장 경로 | 크기 | 이어 붙이기 | 씌울 곳 |
|---|---|---|---|---|
| 20 | `assets/textures/prop_short_circuit_panel.jpg` | 1536×1024 가로 | 없음 (한 장) | 합선기 윗판 |
| 21 | `assets/textures/prop_copper_terminal.jpg` | 1024×1024 | 상하좌우 | 합선기 단자·너트·악어 집게 |
| 22 | `assets/textures/prop_jumper_insulation_red.jpg` | 1024×1024 | 상하좌우 | 합선기 빨간 점프선·집게 덮개 |
| 23 | `assets/textures/prop_dark_glass.jpg` | 1024×1024 | 상하좌우 | 아이템 화면·CCTV 렌즈 (지금 거의 검은 한 색) |
| 24 | `assets/textures/prop_black_bakelite.jpg` | 1024×1024 | 상하좌우 | 아이템 이름표 받침·손잡이·스위치·테두리·전화기 (지금 거의 검은 한 색) |
| 25 | `assets/textures/room_blackout_concrete.jpg` | 1536×1024 가로 | 좌우만 | 상대 뒤 벽 (지금 완전 검정 한 색) |
| 26 | `assets/textures/decor_cardboard_box.jpg` | 1024×1024 | 상하좌우 | 벽 옆 종이 상자·벽 서류 상자 (지금 낡은 종이 이미지를 빌려 씀) |
| 27 | `assets/textures/prop_worn_chrome.jpg` | 1024×1024 | 상하좌우 | 라이터 몸통·뚜껑·휠, 돋보기 테 (지금 녹슨 철) |
| 28 | `assets/textures/prop_bottle_cork.jpg` | 1024×1024 | 상하좌우 | 술병 코르크 마개 (지금 녹슨 철) |
| 29 | `assets/textures/prop_cigarette_pack.jpg` | 1024×1024 | 상하좌우 | 담뱃갑 몸통·뚜껑 (지금 낡은 종이) |
| 30 | `assets/textures/prop_pack_foil.jpg` | 1024×1024 | 상하좌우 | 담뱃갑 은박 띠 (지금 녹슨 철) |
| 31 | `assets/textures/prop_elastic_band.jpg` | 1024×1024 | 상하좌우 | 수첩 고무줄 (지금 녹슨 철) |
| 32 | `assets/textures/prop_bottle_glass_brown.jpg` | 1024×1024 | 상하좌우 | 술병 유리 (지금 술잔과 같은 투명 유리) |
| 33 | `assets/textures/screen_led_panel.jpg` | 1024×1024 | 상하좌우 | 양쪽 전광판·가운데 판돈 표시창 바탕 (지금 코드로 칠한 검정 — 숫자·하트는 코드가 그 위에) |
| 34 | `assets/textures/crt_screen_glass.jpg` | 1024×1024 | 없음 (한 장) | 벽 감시 CRT 화면 (지금 코드 지지직 화면만 — 지지직은 그 위에 반투명) |
| 35 | `assets/textures/decor_oil_drum_side.jpg` | 1536×1024 가로 | 좌우만 | 배경 드럼통 옆면 (지금 녹슨 철) |
| 36 | `assets/textures/decor_galvanized_metal.jpg` | 1024×1024 | 상하좌우 | 배경 양동이 (지금 그을린 철) |
| 37 | `assets/textures/card_rock_v2.jpg` | 1024×1536 세로 | 없음 (한 장) | 바위(주먹) 카드 앞면 — 지금 깨끗한 벡터 그림·밝은 크림색 (분위기 안 맞음) |
| 38 | `assets/textures/card_paper_v2.jpg` | 1024×1536 세로 | 없음 (한 장) | 보(손바닥) 카드 앞면 — 같은 이유 |
| 39 | `assets/textures/card_scissors_v2.jpg` | 1024×1536 세로 | 없음 (한 장) | 가위 카드 앞면 — 같은 이유 |
| 40 | `assets/textures/card_back_v2.jpg` | 1024×1536 세로 | 없음 (한 장) | 카드 뒷면 — 깨끗한 벡터 마름모 |
| 41 | `assets/textures/felt_green_v2.jpg` | 1024×1024 | 상하좌우 | 테이블 펠트 — 카지노처럼 쨍한 초록 |
| 42 | `assets/textures/table_chalk_marking_v2.jpg` | 1024×1024 | 상하좌우 | 테이블 흰 선 — 새 페인트처럼 깨끗함 |
| 43 | `assets/textures/detector_paddle_v2.jpg` | 1024×1536 세로 | 없음 (한 장) | 탐지기 판 그림 — 깨끗한 UI 그림(SCANNER 글자) |
| 44 | `assets/textures/detector_panel_v2.jpg` | 1536×1024 가로 | 없음 (한 장) | 탐지기 조작판 — 깨끗한 UI 그림(S-08 글자) |
| 45 | `assets/textures/polygraph_trace_v2.jpg` | 1536×1024 가로 | 없음 (한 장) | 거짓말 탐지기 기록지 — 깨끗한 벡터 그래프 |
| 46 | `assets/textures/unchecked_v2.jpg` | 1024×1024 | 없음 (한 장) | 물건 칸 이름표 배지(확인 전 표시 '—') — 회색 평면 사각형 |
| 47 | `assets/textures/crt_monitor_front_v2.jpg` | 1024×1024 | 없음 (한 장) | 벽 감시 CRT 앞 테두리 — 밝고 깨끗한 플라스틱 |
| 48 | `assets/textures/cctv_housing_metal.jpg` | 1024×1024 | 상하좌우 | 새로 단 감시카메라 2대의 몸통·차양 |
| 49 | `assets/textures/prop_glass_grime.jpg` | 1024×1024 | 상하좌우 | 술잔 유리의 때·지문·물 자국 (회색 마스크 — 밝은 곳만 뿌옇게 보임) |
| 50 | `assets/textures/prop_bottle_label.jpg` | 1536×1024 가로 | 좌우만 | 술병 몸통에 두르는 낡은 빈 상표 |
| 51 | `assets/textures/prop_taser_casing.jpg` | 1024×1024 | 상하좌우 | 테이저건 몸통 (노랑 플라스틱) |
| 52 | `assets/textures/prop_taser_front.jpg` | 1024×1024 | 없음 (한 장) | 테이저건 앞면 (전극 둘) |
| 53 | `assets/textures/prop_remote_face.jpg` | 1024×1536 세로 | 없음 (한 장) | 리모컨 윗면 (글자 없는 버튼) |
| 54 | `assets/textures/prop_block_sticker.jpg` | 1024×1024 | 없음 (한 장) | 탐지 차단 스티커 앞면 |
| 55 | `assets/textures/prop_polygraph_hand_plate.jpg` | 1536×1024 가로 | 없음 (한 장) | 거짓말 탐지기 윗면 — 손바닥 얹는 판 |
| 56 | `assets/textures/prop_polygraph_gauge.jpg` | 1024×1024 | 없음 (한 장) | 거짓말 탐지기 바늘 계기 |
| 57 | `assets/textures/prop_dice_faces.jpg` | 1536×1024 가로 | 없음 (한 장 — 3×2 칸) | 주사위 여섯 면 (1~6 눈) |
| 58 | `assets/textures/prop_dice_bone.jpg` | 1024×1024 | 상하좌우 | 주사위 둥근 모서리·눈 없는 면 바탕 (낡은 뼈·상아색) |
| 59 | `assets/textures/prop_dice_cup_leather.jpg` | 1536×1024 가로 | 좌우만 | 주사위 통 바깥 옆면 (낡은 가죽) |
| 60 | `assets/textures/prop_dice_cup_inside.jpg` | 1024×1024 | 상하좌우 | 주사위 통 안쪽 벽·바닥 (닳은 검은 펠트) |
| 61 | `assets/textures/prop_dice_cup_rim.jpg` | 1024×1024 | 상하좌우 | 주사위 통 입구·바닥 테두리 띠 (낡은 황동) |
| 62 | `assets/textures/mask_front.jpg` | 1024×1536 세로 | 없음 (한 장) | 상대 가면 앞면 색 (정면 정사영 — 눈·입·콧구멍 구멍과 가면 바깥은 순검정) |
| 63 | `assets/textures/mask_height.jpg` | 1024×1536 세로 | 없음 (한 장 — **62번을 바탕으로 고쳐서**) | 상대 가면 높낮이 (흑백 — 가까울수록 흰색, 62번과 윤곽·위치가 똑같이) |
| 64 | `assets/textures/mask_inside.jpg` | 1024×1024 | 상하좌우 | 가면 안쪽 면 (얼굴에 닿는 쪽) |
| 65 | `assets/textures/mask_twine.jpg` | 1024×1024 | 상하좌우 | 가면을 꿰맨 노끈·머리 뒤로 묶는 끈 |
| 66 | `assets/textures/mask_surface.jpg` | 1024×1024 | 상하좌우 | 가면 표면의 잔결 (가까이서 보이는 곰보·잔금 — 요철용) |
| 67 | `assets/textures/helmet_shell_metal.jpg` | 1024×1024 | 상하좌우 | 전기충격 모자 겉면 (리벳 박힌 낡은 철 그릇) |
| 68 | `assets/textures/helmet_top_plate.jpg` | 1024×1024 | 없음 (한 장 — 둥근 판) | 모자 꼭대기 둥근 단자판 (전선이 들어가는 자리) |
| 69 | `assets/textures/helmet_sponge_lining.jpg` | 1024×1024 | 상하좌우 | 모자 안쪽 젖은 스펀지 받침 (머리에 닿는 쪽) |
| 70 | `assets/textures/helmet_strap_leather.jpg` | 1024×1024 | 좌우만 | 모자 가죽 턱끈·테두리 띠 |
| 71 | `assets/textures/helmet_cable_rubber.jpg` | 1024×1024 | 상하좌우 | 천장에서 모자까지 늘어진 굵은 검은 고무 전선 |
| 72 | `assets/textures/line_groove.jpg` | 1024×1024 | 좌우만 | 테이블·나무판의 칸 선, 결과 칸 선 (긁어 판 홈 — 지금 흙색 한 색) |
| 73 | `assets/textures/line_usable_brass.jpg` | 1024×1024 | 좌우만 | '지금 누를 수 있음' 틀 (바랜 놋쇠 상감 줄 — 나타났다 사라짐) |
| 74 | `assets/textures/line_active_yellow.jpg` | 1024×1024 | 좌우만 | '아이템 사용 중' 틀 (벗겨진 노란 경고 페인트 줄 — 깜빡임) |
| 75 | `assets/textures/label_active_plate.jpg` | 1536×1024 가로 | 없음 (한 장) | 사용 중 아이템 아래 뜨는 ACTIVE 판 바탕 (빈 철판 — 글자는 게임이 씀) |
| 76 | `assets/textures/mark_chalk_white.jpg` | 1024×1024 | 상하좌우 | 흰 분필 획 (조사했는데 없음 X·메모 ?·작은 X) |
| 77 | `assets/textures/mark_blood_paint.jpg` | 1024×1024 | 상하좌우 | 마른 피 붓 획 (조사해서 찾음 빨간 X·메모 빨간 동그라미) |
| 78 | `assets/textures/mark_engrave_cut.jpg` | 1024×1024 | 상하좌우 | 내 속임수 자리 문양(마름모 + 점) 새김 속 — 칼로 판 홈에 스민 검붉은 얼룩 |

## ChatGPT에게 — 이 파일을 읽으면 할 일

0. 이 주소를 지금 새로 열어 그 내용만 쓴다. 답의 첫 줄에 이 파일 맨 위 '작성' 줄을 그대로 적는다. 저장소 `assets/textures/` 에 이미 있는 파일 이름은 건너뛴다.
1. 아래 그림을 **20번부터 차례로 모두** 만든다. (v3.8 기준 20~71번은 이미 올라와 있으니 **72번부터 78번까지**) (저장소에 이미 있는 번호는 건너뛴다) 질문하지 말고, 한 장을 만든 뒤 멈추지 말고 다음 장으로 넘어간다. 이미지 한도로 멈추면 사용자가 `계속`이라고 보낸다 → 아직 안 만든 번호부터 이어서.
2. 각 장은 그 칸의 **프롬프트(``` 안)를 바꾸지 않고 그대로** 쓴다. 크기는 위 표대로.
3. **공통 규칙 (모든 장)**
   - 정면·수직으로 내려다본 **평면 사진** (정사영). 원근·기울기·소실점 없음.
   - **고르고 평평한 조명** — 한쪽에서 비추는 빛, 드리운 그림자, 반짝이는 하이라이트, 가장자리 어둡게(비네트) 없음.
   - 글자·숫자·로고·워터마크·테두리·여백 없음. 사람·손·다른 물건 없음.
   - '이어 붙이기'가 '상하좌우'인 장은 **같은 그림을 옆·위아래로 붙였을 때 이음매가 보이지 않게** (끝과 끝이 이어지는 무늬, 한가운데만 있는 큰 얼룩 없음). '좌우만'인 장은 왼쪽 끝과 오른쪽 끝만 이어지게.
   - **어두운 재질(23·24·25·33·34·71번)도 무늬가 보이게** — 완전한 검정 한 색 금지. 얼룩·긁힘·먼지·결이 눈에 보이는 짙은 회색(대략 RGB 30~60)으로. 게임이 조명으로 다시 어둡게 만든다.
   - 노출은 **중간 밝기**, 광택 나는 새것 없음 — 녹·때·마모로 낡은 느낌.
   - **분위기 (모든 장)** — 지하 불법 도박방의 **공포스럽고 섬뜩한** 느낌. 깨끗하거나 새것 같은 것, 밝고 쨍한 색, 깔끔한 벡터·UI 그림 없음. 바랜 색·때·얼룩·긁힘.
   - **옅은 핏자국 (20·49번 빼고 모든 장 — 20번은 프롬프트에 적힌 검붉은 얼룩만, 49번은 회색 마스크라 없음)** — 오래되어 마른 핏자국을 **살짝**: 검붉은 작은 점 몇 개, 작게 문질러진 자국, 번진 지문 하나 정도. 드물고 은은하게. 잔인한 장면·피 웅덩이·튄 자국 많이·선명한 빨강 없음.
   - **가면(62~66번)은 사용자가 준 가면 사진과 똑같은 가면**이다 (사진: https://raw.githubusercontent.com/yeomin1024/gamble-mind/b4e07e21d2aa65aa7032b79dc2267aef4174436d/assets/reference/mask/mask_reference.webp — 62번을 만들기 전에 이 사진을 열어 보고, 사진 속 가면을 정면·고른 조명의 재질 사진으로 다시 만든다). 62번 프롬프트에 적힌 꿰맨 자리·상처·얼룩·`1184` 글씨의 위치를 그대로 지킨다. 62번의 `1184` 는 '글자·숫자 없음' 규칙의 예외(가면에 찍힌 숫자). 62·63번은 **가면 바깥과 눈·입·콧구멍 구멍을 순검정(RGB 0,0,0)**으로 — 게임이 이 검정을 잘라 구멍을 낸다. **63번은 새로 그리지 말고 방금 만든 62번 그림을 고쳐서**(윤곽·구멍·꿰맨 자리 위치가 62번과 한 픽셀도 어긋나지 않게) 흑백 높낮이로 바꾼다.
   - **선 띠(72·73·74번)**는 한 줄의 선을 아주 가까이서 찍은 사진이다: 선 하나가 **왼쪽 끝에서 오른쪽 끝까지 가로로** 지나가며 **그림 위아래 전체 높이를 채운다**(선 바깥 바탕 없음, 가장자리 여백 없음). 게임이 이 그림을 1cm 남짓한 가는 띠로 줄여 선마다 길게 반복해 붙인다 — 그래서 위·아래 끝은 선의 양쪽 가장자리, 왼쪽·오른쪽 끝은 서로 이어져야 한다. 빛나거나 새것 같은 선 없음. 76·77·78번은 획 '재질'이다 — 그림 전체가 그 재질로 꽉 차고(모양·글자·X·동그라미를 그리지 않음), 게임이 X·동그라미·마름모 모양으로 잘라 쓴다.
   - '`_v2`' 이름의 장(37~47번)은 **기존 이미지를 대신하는 새 판**이다. 기존 파일은 지우거나 덮어쓰지 않는다.
   - 가운데 일부만 쓰는 장(43·44·45번)은 프롬프트에 적힌 띠 **안에만** 그림을 넣고, 띠 바깥은 같은 바탕이 이어지게.
4. 한 장마다 바로 위에 번호와 저장 경로를 한 줄 적는다 (예: `21. assets/textures/prop_copper_terminal.jpg`).
5. **다 만들면 저장소에 넣는다 — 장마다 적힌 저장 경로 그대로.**
   - 저장소 `yeomin1024/gamble-mind` **main** 브랜치. 파일 이름·폴더는 표와 한 글자도 다르지 않게.
   - **올리기 전에 JPEG(.jpg)로 바꿔 700KB 이하로** — 파이썬(PIL)으로 RGB·크기 그대로·품질 90부터 5씩 낮춰 700KB 아래가 될 때까지 저장. GitHub 앱은 약 768KB 를 넘는 파일을 잘라 올려 깨진다. 올린 뒤 GitHub 의 파일 크기(바이트)가 내 파일과 같은지 확인하고, 다르면 다시 올린다.
   - 커밋 메시지: `[재질] <파일 이름>`. 다 올리면 올린 경로와 커밋 링크를 목록으로 적는다.
   - **올리기가 실패하면** 묻지 말고: 만든 그림을 번호 순서대로 다시 보여 주고(그림마다 위에 번호와 저장 경로), 마지막에 이 문장을 그대로 쓴다: **"이 그림들을 이 순서대로 Claude 대화창에 붙여 넣어 주세요. Claude가 검수한 뒤 각 저장 경로에 올립니다."** 그 아래에 직접 올리는 링크: https://github.com/yeomin1024/gamble-mind/upload/main/assets/textures

---

## 20. prop_short_circuit_panel.jpg — 합선기 윗판 (1536×1024 가로, 한 장)

```
Horizontal texture, 1536x1024 (landscape), straight-on top-down orthographic photo of the flat steel top plate of an old vintage electrical test box (like a 1970s laboratory power supply), filling the whole image edge to edge. Dark gunmetal grey steel with fine brushed scratches and chipped black paint, a countersunk screw in each of the four corners. Two round metal socket rings centred at 20% and 80% of the image width, both at 83% of the height from the top, each surrounded by darkened sooty discoloration from age and heat. A small rectangular switch mounting plate centred at 50% width and 28% height from the top, with two tiny screws. Between the two sockets, a simple embossed zigzag lightning-bolt shape. Grime and dust in the seams, faint blue and brown heat-tint near the sockets. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no labels, no wires, no objects, no people. Mood: old, neglected and slightly eerie - dim, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains and one smudged fingerprint.
```

## 21. prop_copper_terminal.jpg — 합선기 구리 단자·너트·악어 집게 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old worn copper metal surface. Reddish-orange copper (#9a5a32 to #c07a48) with darker brown oxidation, patches of dull green verdigris patina, black soot burn spots and fine scratches, slight hammered unevenness. Matte to satin, not polished, not shiny gold. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 22. prop_jumper_insulation_red.jpg — 합선기 빨간 점프선 피복 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the surface of old thick red rubber electrical cable insulation, filling the image. Dull brick-red rubber (#8a2a20 to #a83a2a), fine lengthwise extrusion lines running horizontally, small cracks from age, black grease smudges and grey dust, a few slightly melted darker spots. Matte rubber, not glossy. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no stripes of other colours, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 23. prop_dark_glass.jpg — 아이템 화면·CCTV 렌즈 유리 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of an old dark smoked glass screen surface, turned off. Dark charcoal grey (around RGB 35-55, never pure black) with visible detail: greasy fingerprint smudges, wipe streaks, fine hairline scratches, specks of dust and a few small chips at random spots. Evenly spread detail, no single large mark in the centre. Flat even diffuse lighting, no reflections, no highlights, no glare, no vignette, no perspective. No text, no image on the screen, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 24. prop_black_bakelite.jpg — 이름표 받침·손잡이·스위치·테두리·전화기 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old worn black bakelite plastic surface. Very dark brown-black (around RGB 35-55, never pure black) with visible detail: fine mottled moulding grain, scuffs and rubbed lighter grey-brown wear patches, small scratches, dust in tiny pits, faint grease. Evenly spread detail, no single large mark in the centre. Matte, not glossy. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 25. room_blackout_concrete.jpg — 상대 뒤 벽 (1536×1024 가로, 좌우만 이어짐)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of an old soot-blackened concrete basement wall filling the image edge to edge. Very dark charcoal (around RGB 25-50, never pure black) with visible detail: rough cast concrete pores, faint horizontal formwork board lines, black soot staining heavier toward the top, dark water streaks running down, a few patches of scraped paint and small cracks. Evenly spread detail. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no graffiti, no doors, no objects. The left and right edges wrap seamlessly. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 26. decor_cardboard_box.jpg — 벽 옆 종이 상자 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the flat side of an old brown corrugated cardboard box. Dull brown kraft cardboard (#7a5a38 to #9a7650) with faint vertical corrugation ridges, water stains with darker rings, scuffed and torn surface fibres in spots, dirt smudges, a few strips of old yellowed packing-tape residue. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no printing, no logos, no labels, no box edges, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```


## 27. prop_worn_chrome.jpg — 라이터 몸통·뚜껑·휠, 돋보기 테 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old worn brushed chrome / nickel-plated metal. Mid grey metal (around RGB 110-150) with fine horizontal brushing lines, many small scratches and dents, the plating rubbed through to dull brass in a few small spots, dark grime in scratches, faint fingerprint smudges. Satin, not mirror-like. Flat even diffuse lighting, no reflections of a room, no highlights, no vignette, no perspective. No text, no logos, no engraving, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 28. prop_bottle_cork.jpg — 술병 코르크 마개 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of natural bottle cork surface. Light tan to brown cork (#a07850 to #6a4a2a) with typical dark pores and pits, small granular specks, a few darker wine/whisky stained patches. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no stamps, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 29. prop_cigarette_pack.jpg — 담뱃갑 몸통·뚜껑 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the printed card surface of an old crumpled cigarette pack, plain and unbranded. Faded deep maroon-red printed paperboard (#6a1e1a to #8a2c24) with fine paper fibre, soft crease lines, scuffed corners showing white card underneath in small spots, grease marks and dirt. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no letters, no logos, no warning labels, no pictures, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 30. prop_pack_foil.jpg — 담뱃갑 은박 띠 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of crinkled old silver-gold foil paper as found inside a cigarette pack. Dull champagne-silver foil (around RGB 140-170) with many fine crinkles and fold lines, a few torn edges, darkened tarnish spots. Satin, not mirror-like. Flat even diffuse lighting, no reflections of a room, no bright highlights, no vignette, no perspective. No text, no embossed logos, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 31. prop_elastic_band.jpg — 수첩 고무줄 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old black woven elastic band fabric, filling the image. Charcoal black (around RGB 40-60) with fine woven ribbing running horizontally, stretched fibres, small frayed threads, grey dust and slight fading. Matte fabric. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 32. prop_bottle_glass_brown.jpg — 술병 유리 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, straight-on orthographic photo of old amber-brown bottle glass surface seen flat. Warm brown glass tone (#7a4a20 to #a06a30) with subtle uneven thickness tint, tiny trapped air bubbles, faint mould seams, greasy fingerprint smudges and dust specks, a few fine scratches. Flat even diffuse lighting, no reflections, no highlights, no glare, no vignette, no perspective. No label, no text, no logos, no liquid line, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 33. screen_led_panel.jpg — 양쪽 전광판·가운데 판돈 표시창 바탕 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, straight-on orthographic photo of an old switched-off LED dot-matrix display panel behind dark smoked glass. A regular grid of small round unlit LED dots (dark grey-green, around RGB 30-55) on a near-black board, a faint fine dust layer, a few hairline scratches and smudges on the glass. All LEDs OFF — no glowing dots, no digits, no symbols. Evenly spread detail, no single large mark. Flat even diffuse lighting, no reflections, no highlights, no vignette, no perspective. No text, no numbers, no objects. Edges wrap seamlessly in both directions (the dot grid continues across the edges). Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 34. crt_screen_glass.jpg — 벽 감시 CRT 화면 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic photo of the screen glass of an old switched-off CRT security monitor, filling the whole image edge to edge (only the glass, no bezel). Dark grey-green phosphor glass (around RGB 30-60) with very faint horizontal scanlines, slightly lighter centre fading darker toward the corners because of the curved tube, dust, smudges and a couple of fine scratches. Screen OFF — no picture, no glow, no static. Flat even diffuse lighting, no room reflections, no highlights, no perspective. No text, no numbers, no objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 35. decor_oil_drum_side.jpg — 배경 드럼통 옆면 (1536×1024 가로, 좌우만 이어짐)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of the unrolled side of an old 200-litre steel oil drum, filling the image edge to edge. Faded dark blue-grey paint (#3a4450 to #4a5460) heavily chipped and scratched, orange-brown rust bleeding through, dents, oil drips and dirt running down, two raised horizontal rolling hoops at 33% and 66% height. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no labels, no hazard signs, no stencils, no objects. The left and right edges wrap seamlessly. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 36. decor_galvanized_metal.jpg — 배경 양동이 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old galvanized steel sheet. Dull grey zinc coating (around RGB 110-140) with the typical crystalline spangle pattern, white oxidation patches, small dents, dark grime and a few rust spots. Matte. Flat even diffuse lighting, no reflections, no highlights, no vignette, no perspective. No text, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```


## 37. card_rock_v2.jpg — 바위(주먹) 카드 앞면 (1024×1536 세로, 한 장)

```
Portrait image, 1024x1536, straight-on orthographic photo of the face of an old worn hand-made playing card filling the whole image edge to edge. Yellowed, dirty card stock (stained ivory #b8a888 to #7a6a4a) with a thin faded dark-red printed border inset 5% from the edges, soft creases, dog-eared corners, water rings and grime along the edges. In the centre, a large clenched fist (the "rock" hand gesture) printed like an old woodcut in faded dark-red ink, clearly recognisable as a fist, about 55% of the card height. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no card suits, no other objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 38. card_paper_v2.jpg — 보(손바닥) 카드 앞면 (1024×1536 세로, 한 장)

```
Portrait image, 1024x1536, straight-on orthographic photo of the face of an old worn hand-made playing card filling the whole image edge to edge. Yellowed, dirty card stock (stained ivory #b8a888 to #7a6a4a) with a thin faded dark-blue printed border inset 5% from the edges, soft creases, dog-eared corners, water rings and grime along the edges. In the centre, a large open flat hand with five spread fingers (the "paper" hand gesture) printed like an old woodcut in faded dark indigo-blue ink, clearly recognisable as an open palm, about 55% of the card height. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no card suits, no other objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 39. card_scissors_v2.jpg — 가위 카드 앞면 (1024×1536 세로, 한 장)

```
Portrait image, 1024x1536, straight-on orthographic photo of the face of an old worn hand-made playing card filling the whole image edge to edge. Yellowed, dirty card stock (stained ivory #b8a888 to #7a6a4a) with a thin faded dark-green printed border inset 5% from the edges, soft creases, dog-eared corners, water rings and grime along the edges. In the centre, a hand making the "scissors" gesture (index and middle finger extended in a V, other fingers folded) printed like an old woodcut in faded dark olive-green ink, clearly recognisable, about 55% of the card height. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no card suits, no other objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 40. card_back_v2.jpg — 카드 뒷면 (1024×1536 세로, 한 장)

```
Portrait image, 1024x1536, straight-on orthographic photo of the back of an old worn playing card filling the whole image edge to edge. Very dark brown-black card (#2a1e16 to #3a2a1e) with a symmetrical pattern printed in faded bone-white ink: a thin border inset 5% from the edges and a large central diamond made of three nested diamond outlines, with a fine lattice of small diamonds filling the background. Scuffed and rubbed so the ink is worn away in patches, creases, dog-eared corners, grime. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no logos, no faces, no other objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 41. felt_green_v2.jpg — 테이블 펠트 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old filthy dark green gambling-table felt. Murky dark olive-green (#1e2a18 to #2e3a22), short matted fibres, uneven fading, worn shiny patches where hands rubbed, several small round cigarette burn holes with scorched edges, dark spilled-drink stains, ash smudges, lint. Evenly spread detail, no single large mark in the centre. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No lines, no markings, no text, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 42. table_chalk_marking_v2.jpg — 테이블 흰 선 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old hand-painted off-white line paint on a dark surface, filling the whole image with paint only. Dirty bone-white paint (around RGB 185-215 — it must stay light so lines remain readable) with brush streaks, scuffed and chipped spots, grey grime rubbed into it, faint yellowing. Evenly spread detail. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no shapes, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 43. detector_paddle_v2.jpg — 탐지기 판 그림 (1024×1536 세로, 한 장 · 가운데 57% 띠만 씀)

```
Portrait image, 1024x1536, straight-on orthographic photo of the flat front face of an old handheld metal-detector paddle, worn dark charcoal plastic filling the whole image. Only inside the central vertical band (from 21% to 79% of the width, full height): a faded, chipped yellow painted border line inset a little from the band edges, and a long narrow recessed grip-texture panel down the middle of the band. Outside the band: the same plain dark plastic continues. Scratches, scuffs, grime in the corners. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no letters, no numbers, no logos, no objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 44. detector_panel_v2.jpg — 탐지기 조작판 (1536×1024 가로, 한 장 · 가운데 85% 띠만 씀)

```
Horizontal image, 1536x1024 (landscape), straight-on orthographic photo of the small control panel face of an old handheld detector, worn dark olive-black plastic filling the whole image. Only inside the central band (from 7% to 93% of the width, full height): a faded chipped yellow painted outline border with rounded corners, three small round worn indicator holes near the top right, a grid of small speaker holes on the left half, and a small rectangular worn rocker switch on the right. Outside the band: the same plain plastic continues. Scratches, grime. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no letters, no numbers, no logos, no objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 45. polygraph_trace_v2.jpg — 거짓말 탐지기 기록지 (1536×1024 가로, 한 장 · 가운데 56% 띠만 씀)

```
Horizontal image, 1536x1024 (landscape), straight-on orthographic photo of an old polygraph chart paper strip filling the whole image. Yellowed, stained graph paper with a faded red-brown millimetre grid. Only inside the central horizontal band (from 22% to 78% of the height, full width): one shaky dark ink trace running left to right — mostly a nervous wavering line with three sudden tall spikes — with small ink blots where the pen paused. Outside the band: the same plain grid paper continues. Creases, grime, a coffee ring. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 46. unchecked_v2.jpg — 물건 칸 이름표 배지 '확인 전' (1024×1024, 한 장)

```
Square image, 1024x1024, straight-on orthographic photo of a small old stamped steel tag filling the whole image edge to edge. Dull dark grey enamel paint (around RGB 70-95) worn through to rusty steel at the chipped edges and corners, one short thick horizontal dash painted by hand in faded dirty off-white exactly in the centre (about 40% of the width), small dents and scratches. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no letters, no numbers, no other marks, no objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 47. crt_monitor_front_v2.jpg — 벽 감시 CRT 앞 테두리 (1024×1024, 한 장)

```
Square image, 1024x1024, straight-on orthographic front view of the front bezel of an old 1980s CRT security monitor that fills the whole image edge to edge. Grimy yellowed off-white plastic bezel, cigarette-smoke stained to a dirty tan, a crack in one corner, scratches and dust in the seams, a slightly rounded rectangular screen opening in the upper 75% (the screen area is pure flat black, empty), two small worn round knobs on the lower right. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no brand logo, no objects. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```

## 48. cctv_housing_metal.jpg — 감시카메라 몸통·차양 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the painted metal housing of an old security camera. Off-white to light grey paint (around RGB 140-170), yellowed and filthy, chipped in many small spots showing rusty steel, dark grime streaks running down, dust. Matte. Evenly spread detail. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no logos, no stickers, no objects. Edges wrap seamlessly in both directions. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```


## 49. prop_glass_grime.jpg — 술잔 유리의 때 (1024×1024, 상하좌우 이어짐, 회색 마스크)

게임이 이 그림의 **밝기를 투명도로** 쓴다: 어두운 곳 = 맑은 유리(거의 투명), 밝은 곳 = 뿌연 때·지문(보임). 색 없음.

```
Seamless tileable texture, 1024x1024, flat straight-on orthographic image of grime on an old unwashed drinking glass, shown as a monochrome grey mask. The clean glass background is a flat even dark grey (around RGB 60-70). On it, lighter grey to off-white marks (around RGB 150-220): several greasy smudged fingerprints, wipe streaks, dried water spots, two or three faint ring-shaped residue marks, fine scratches and a few dust specks, scattered across the whole image with clean dark areas between them. Greyscale only, no colour. Flat even lighting, no reflections, no highlights, no glare, no vignette, no perspective. No text, no objects, no glass outline. Edges wrap seamlessly in both directions.
```

## 50. prop_bottle_label.jpg — 술병 상표 (1536×1024 가로, 좌우만 이어짐)

병 몸통에 한 바퀴 두르는 상표를 펼친 그림. **글자 없는 빈 상표.** 게임이 가로로 약 1.7배 늘려 두르므로 동그라미 같은 모양은 넣지 않는다.

```
Horizontal texture, 1536x1024 (landscape), straight-on flat orthographic photo of an old blank paper liquor bottle label unrolled flat, filling the image edge to edge. Yellowed cream paper (#c8b48a to #a8916a) with a thin faded dark brown double border line running along the top and bottom edges, a plain empty rectangular frame line in the centre with nothing inside it, brown water stains, torn and peeling patches where dark brown glass shows through, glue residue, grime and smudged fingerprints. Matte paper. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no letters, no numbers, no logos, no brand, no symbols, no pictures. The left and right edges wrap seamlessly. Mood: grim, eerie horror atmosphere of an underground illegal gambling den — old, grimy, desaturated, nothing clean or new. Add a few small faint traces of old dried blood (dark brownish-red specks, a small smear or a smudged fingerprint), subtle and sparse, no gore, no puddles, no splatter.
```


## 51. prop_taser_casing.jpg — 테이저건 몸통 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the surface of an old worn hard plastic tool casing in faded safety yellow (#b8962a to #8a7020), filling the image. Fine matte plastic grain, scuffs and scratches showing paler plastic, black grime worked into small dents, dust and greasy smudges, a few small chips. Matte, not glossy. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no labels, no stripes, no objects. Edges wrap seamlessly in both directions. Mid exposure. Mood: old, neglected and slightly eerie - grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 52. prop_taser_front.jpg — 테이저건 앞면 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic photo of the flat front face of an old handheld electrical device, filling the whole image edge to edge. Matte black hard plastic face with scuffs and grey dust. Two small round metal contact studs, dull steel with slight dark discoloration, centred at 30% and 70% of the width, both at 50% of the height. A thin raised rim around the edge of the face. Grime in the corners. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no logos, no sparks, no objects. Mood: old, neglected and slightly eerie - grimy, desaturated, nothing clean or new.
```

## 53. prop_remote_face.jpg — 리모컨 윗면 (1024×1536 세로, 한 장)

```
Vertical texture, 1024x1536 (portrait), straight-on top-down orthographic photo of the top face of an old 1990s TV remote control, filling the whole image edge to edge (only the face, no outline of the remote, no background). Dark grey worn plastic. A small round red rubber power button near the top centre (50% width, 10% height), a small dark infrared window strip along the very top edge, a cross-shaped direction pad with a round centre button in the middle (50% width, 40% height), and below it a grid of 12 small grey rubber buttons in 4 rows of 3 (from 58% to 90% height). All buttons blank. Rubber buttons shiny-worn from use, grime and dirt packed around them, scratches, greasy fingerprints. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no symbols on buttons, no logos. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 54. prop_block_sticker.jpg — 탐지 차단 스티커 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on top-down orthographic photo of a single square sticker filling the whole image edge to edge (only the sticker, no background). Dull silver metallic foil sticker with a faint fine diagonal grid pattern, slightly crumpled and scratched. In the centre, a simple dark grey printed symbol: an outline of an eye crossed by one diagonal line (shape only). A thin dark border around the edge, one corner slightly peeling and curled, grime and smudged fingerprints, small creases. Flat even diffuse lighting, no shadows, no glare, no rainbow reflections, no vignette, no perspective. No text, no numbers, no letters, no logos. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```


## 55. prop_polygraph_hand_plate.jpg — 거짓말 탐지기 손 얹는 판 (1536×1024 가로, 한 장)

```
Horizontal texture, 1536x1024 (landscape), straight-on top-down orthographic photo of the flat top plate of an old simple lie-detector box where a person rests one hand, filling the whole image edge to edge. Dark worn gunmetal steel plate with scratches and chipped black paint, a countersunk screw in each corner. In the centre-left (centred at 40% width, 50% height), a recessed outline of a right hand, palm down with fingers slightly spread, about 70% of the image height tall, worn smooth and darker from use, with greasy palm prints inside it. Five small round dull brass contact pads at the fingertips and one larger oval brass pad under the palm. To the right (centred at 80% width, 50% height), an empty round recessed hole about 30% of the image height wide for a gauge. Grime in the seams. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no labels, no wires, no objects, no real hand. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 56. prop_polygraph_gauge.jpg — 거짓말 탐지기 바늘 계기 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic photo of the round face of an old analog needle gauge, the round face filling the image (the circle touches all four edges, corners dark grey metal). Yellowed cream dial face with age stains, a semicircular scale of plain tick marks across the upper half, the right third of the scale painted in faded dark red and the left in faded green, no numbers. A single black needle pivoting from the centre, pointing straight up. Scratched, slightly cloudy glass cover with dust. Flat even diffuse lighting, no glare, no highlights, no vignette, no perspective. No text, no numbers, no letters, no logos. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 57. prop_dice_faces.jpg — 주사위 여섯 면 (1536×1024 가로, 3×2 칸)

```
Horizontal texture sheet, 1536x1024 (landscape), divided into an exact 3 columns x 2 rows grid of six equal square tiles (each tile exactly 512x512 pixels, no gaps, no gutters, no borders between them). Each tile is a straight-on top-down orthographic photo of ONE flat face of an old six-sided die, the face filling the whole tile edge to edge. Top row from left to right: one pip, two pips, three pips. Bottom row from left to right: four pips, five pips, six pips. Standard die pip layouts, pips centred inside each tile, every pip a round shallow drilled hole filled with worn dark brown-black paint; the single pip of the one-face is larger and filled with faded dark red. The face material is old yellowed bone / aged ivory with fine grain, hairline cracks, grime in the pip holes and small chips near the tile edges. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective, no rounded 3D corners shown (flat faces only). No text, no numbers, no letters, no logos, no background, no hands. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 58. prop_dice_bone.jpg — 주사위 바탕 (1024×1024, 상하좌우 이어짐)

```
Square seamless tileable texture, 1024x1024, straight-on top-down orthographic photo of old yellowed bone / aged ivory material, the same material as an old die, filling the whole image edge to edge. Fine natural grain and tiny pores, faint hairline cracks, grey-brown grime settled into scratches, slightly uneven yellow-cream tone. No pips, no holes, no shapes. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no logos. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 59. prop_dice_cup_leather.jpg — 주사위 통 바깥 (1536×1024 가로, 좌우만 이어짐)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of the unrolled outer side wall of an old leather dice cup, filling the whole image edge to edge. Dark oxblood-brown leather, cracked and scuffed, worn lighter along rubbed areas, dark grease from hands in the middle band, one vertical stitched seam with dark thread running from top to bottom near the left third. A thin plain darker band along the top edge and along the bottom edge (where metal rims will sit). The left and right edges must join seamlessly when wrapped around a cylinder. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective, no curvature. No text, no numbers, no letters, no logos, no embossed emblems. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains and one smudged fingerprint.
```

## 60. prop_dice_cup_inside.jpg — 주사위 통 안쪽 (1024×1024, 상하좌우 이어짐)

```
Square seamless tileable texture, 1024x1024, straight-on top-down orthographic photo of worn dark felt lining, like the inside of an old dice cup, filling the whole image edge to edge. Very dark charcoal grey-green felt (not pure black, visible fibres around RGB 35-55), matted and pilled, rubbed bald in small patches, a few tiny bone-coloured dust specks and grit. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no logos, no objects. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```

## 61. prop_dice_cup_rim.jpg — 주사위 통 테두리 띠 (1024×1024, 상하좌우 이어짐)

```
Square seamless tileable texture, 1024x1024, straight-on orthographic photo of an old tarnished brass metal band surface, filling the whole image edge to edge. Dull brownish brass with dark green-black tarnish in patches, fine horizontal wear scratches, small dents, grime. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no shadows, no shiny highlights, no reflections, no vignette, no perspective. No text, no numbers, no letters, no logos, no rivets in a pattern. Mood: grim, eerie horror atmosphere of an underground gambling den - old, grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown stains.
```


## 62. mask_front.jpg — 상대 가면 앞면 색 (1024×1536 세로, 한 장)

```
Vertical texture, 1024x1536 (portrait), exact straight-on orthographic front view of ONE handmade horror face mask lying flat toward the camera, used as the colour (albedo) texture of a 3D mask model. The mask is a tall smooth oval shaped like a bald human face (high domed forehead, no ears, no hair), centred, its widest point touching the left and right image edges with about 20 px margin, the top of the forehead about 20 px from the top edge and the chin about 20 px from the bottom edge. Everything outside the mask is pure black RGB 0,0,0. Material: thin weathered latex / papier-mache shell, matte, fine pitted pores, grey-beige skin tone mottled with faint olive-green and brown patches, darker grime toward the edges. Features, exactly like this: two large round-oval empty eye holes at mid height, slightly droopy, with soft thick rims; a prominent long rounded nose between and below them with two small narrow nostril slits; a wide ragged torn mouth opening below the nose whose upper and lower edges look ripped and curled; four loose vertical stitches of rough brown jute twine crossing the mouth opening (two at the left corner, two at the right corner); on the upper-left forehead a short vertical cut closed with three horizontal twine stitches; on the upper-right forehead a long vertical seam running from the top edge down to just above the right eye, closed with five horizontal twine stitches; one twine stitch on the left temple edge and one on the left cheek edge; a deep diagonal scar slash crossing just above-left of the left eye from the brow down to the cheek; four parallel diagonal claw scratches on the right cheek below the right eye with two twine stitches at the right edge of the cheek; a large dark rust-brown soot and dried-blood stain on the right side of the forehead and temple; fine hairline cracks across the forehead, cheeks and chin; small dark worn stencil digits "1184" painted on the lower right of the chin, just right of the mouth. The eye holes, nostril slits and mouth opening are cut through and must be pure black RGB 0,0,0 (no inside visible). Flat even diffuse lighting from the front, NO cast shadows, NO dark shading in the eye sockets other than the pure black holes, no highlights, no vignette. No other text, no logo, no watermark, no frame, no background objects.
```

## 63. mask_height.jpg — 상대 가면 높낮이 (1024×1536 세로, 한 장 — 62번을 고쳐서)

```
Edit the mask_front image you just made (62) — do not draw a new mask. Turn it into a greyscale height (depth) map of the very same mask, 1024x1536 (portrait), keeping the outline, the eye holes, the nostril slits, the mouth opening and every stitch, scar and crack at exactly the same pixel positions. Brightness = how close the surface is to the viewer: the tip of the nose pure white, the nose bridge, brow ridges, cheekbones and the centre of the forehead light grey, the surface falling off smoothly to darker grey toward the outer rim of the oval, the rim itself dark grey (about RGB 40). The mask is a curved shell: smooth gradients, no hard steps except at the cut edges. Raised details slightly lighter than their surroundings: the twine stitches, the curled edges of the torn mouth, the eye-hole rims. Cut-in details slightly darker: the scar slash, the claw scratches, the forehead seam, the hairline cracks. Everything outside the mask and inside the eye holes, nostril slits and mouth opening is pure black RGB 0,0,0. Greyscale only, no colour, no stain colours, no text (the 1184 digits are flat paint, so they do not appear), no shading from lighting, no noise.
```

## 64. mask_inside.jpg — 가면 안쪽 면 (1024×1024, 상하좌우 이어짐)

```
Square seamless tileable texture, 1024x1024, straight-on top-down orthographic photo of the inner (back) side of an old handmade latex / papier-mache mask shell, filling the whole image edge to edge. Rough unpainted dirty-grey material with visible layered paper fibres and dried glue, sweat and grease stains in yellow-brown patches, small dark flecks, faint dried old blood smudge, slightly more uneven than the outside. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no shadows, no highlights, no vignette. No text, no holes, no objects.
```

## 65. mask_twine.jpg — 꿰맨 노끈 (1024×1024, 상하좌우 이어짐)

```
Square seamless tileable texture, 1024x1024, straight-on orthographic photo of thick rough brown jute twine laid side by side in straight horizontal lines filling the whole image edge to edge, as a material for twine stitches wrapped around a thin tube. Each strand twisted from fibres, fuzzy stray hairs, tones from light tan to dark brown, dirty and greasy in places, a few tiny dried dark-red stains. Strands run exactly left to right. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no shadows between strands deeper than mid grey, no highlights, no vignette. No text, no knots, no objects.
```

## 66. mask_surface.jpg — 가면 표면 잔결 (1024×1024, 상하좌우 이어짐)

```
Square seamless tileable texture, 1024x1024, straight-on extreme close-up orthographic photo of the weathered surface of an old latex / plaster mask, filling the whole image edge to edge. Fine pitted skin-like pores of different sizes, tiny hairline cracks, soft dents, grey-beige base with very slight olive and brown mottling, low contrast overall. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no shadows, no highlights, no vignette. No text, no stitches, no holes, no objects.
```


## 67. helmet_shell_metal.jpg — 전기충격 모자 겉면 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the outer surface of an old hand-made metal skull cap from a 1930s laboratory apparatus, filling the image edge to edge. Dull dark grey-brown riveted steel sheet (#4a4038 to #6a5a48), overlapping hammered plates joined by rows of small round dome rivets, dents and hammer marks, orange-brown rust blooms around the rivets, flaking black paint, faint blue-brown heat tint in patches, grime in the seams. Matte, not shiny. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no logos, no objects, no people. Mid exposure. Mood: old, neglected and eerie - grimy, desaturated, nothing clean or new, with a few small faint dark reddish-brown specks and one smudged fingerprint.
```

## 68. helmet_top_plate.jpg — 모자 꼭대기 둥근 단자판 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on top-down orthographic photo of a round thick metal terminal plate seen from directly above, the circle centred and touching all four image edges, the four corners outside the circle filled with the same dark riveted steel as the plate rim. The plate: worn dark steel disc with a ring of eight evenly spaced hex bolts near the rim, an inner raised ring of dull copper, and at the exact centre a round copper terminal post (about 18% of the image width) with a screw-down collar where a thick cable would attach; darkened soot discoloration and faint blue heat tint radiating from the centre post, verdigris green in the copper crevices, rust and grime in the bolt seats, fine scratches. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no symbols, no cable, no objects, no people. Mood: old, neglected and eerie - grimy, desaturated, with a few small faint dark reddish-brown specks.
```

## 69. helmet_sponge_lining.jpg — 모자 안쪽 젖은 스펀지 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic extreme close-up photo of an old damp natural sea sponge pad, filling the image edge to edge. Irregular open pores and holes of many sizes, dirty yellow-brown to grey-brown colour (#7a6a48 to #5a4a32), darker wet patches, grime and dust caught in the pores, a few small faint dark reddish-brown stains. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no objects, no people. Mid exposure. Mood: old, neglected and unsettling - grimy, desaturated, nothing clean or new.
```

## 70. helmet_strap_leather.jpg — 모자 가죽 턱끈·테두리 띠 (1024×1024, 좌우만 이어짐)

```
Texture 1024x1024 that tiles seamlessly left-to-right only, straight-on orthographic photo of one long old leather strap running horizontally across the whole image, the strap filling the full height. Dark brown cracked leather (#3a2818 to #5a3c24), worn lighter along both long edges, a row of small stitching holes with frayed dark thread along the top and bottom edges, creases across the strap, greasy dark patches, scuffs. Left and right ends continue seamlessly (no buckle, no strap end). Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no metal parts, no objects, no people. Mood: old, neglected and eerie - grimy, desaturated, with a few small faint dark reddish-brown specks.
```

## 71. helmet_cable_rubber.jpg — 늘어진 굵은 검은 고무 전선 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the surface of old thick black rubber-insulated electrical cable, as a material wrapped around a long tube, filling the image. Dark charcoal rubber (#2a2826 to #3e3a36), not pure black, fine lengthwise extrusion lines running exactly left to right, small age cracks, grey dust, dull grease smudges, a few faded cloth-tape patches in dirty beige. Matte rubber, not glossy. Must tile seamlessly in both directions with no visible seams and no single large central feature. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no stripes of other colours, no objects, no people. Mid exposure. Mood: old, neglected and eerie - grimy, desaturated.
```

## 72. line_groove.jpg — 칸 선·결과 칸 선 홈 (1024×1024, 좌우만 이어짐)

```
Texture 1024x1024 that tiles seamlessly left-to-right only, extreme close-up straight-on orthographic photo of ONE straight groove line scratched and gouged by hand into an old dark wooden gambling table, the groove running horizontally across the whole image and filling the full image height (the top and bottom image edges are the two edges of the groove, no surface outside it). Inside the groove: rough splintered torn wood fibres, dark brown-black grime and old dirt packed in (#2a2018 to #4a3a2a), faint traces of old pale chalk dust worn almost away along the bottom of the cut, tiny chips and nicks along both edges, a few small faint dark reddish-brown specks. Left and right ends continue seamlessly (no end of the line). Matte, dull, not glowing, not painted, nothing white or bright. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no objects, no people. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy, desaturated.
```

## 73. line_usable_brass.jpg — '지금 누를 수 있음' 틀 (1024×1024, 좌우만 이어짐)

```
Texture 1024x1024 that tiles seamlessly left-to-right only, extreme close-up straight-on orthographic photo of ONE straight strip of old brass wire inlaid flush into dark wood, the strip running horizontally across the whole image and filling the full image height (the top and bottom image edges are the two edges of the brass strip, no wood outside it). Dull tarnished brass (#8a6a3a to #b08a4a), brown-black tarnish in patches, faint green verdigris in tiny scratches, fine lengthwise wear lines, grime ground into small dents, a few small faint dark reddish-brown specks. Left and right ends continue seamlessly. Satin to matte, not polished, not shiny gold, not glowing. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no objects, no people. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy, desaturated.
```

## 74. line_active_yellow.jpg — '아이템 사용 중' 틀 (1024×1024, 좌우만 이어짐)

```
Texture 1024x1024 that tiles seamlessly left-to-right only, extreme close-up straight-on orthographic photo of ONE straight stripe of old industrial yellow warning paint brushed on dark wood, the stripe running horizontally across the whole image and filling the full image height (the top and bottom image edges are the two edges of the paint stripe, no wood outside it). Strong but aged mustard-yellow paint (#d8a820 to #f0c030), clearly yellow, with brush streaks running lengthwise, chipped and flaking patches showing dark wood underneath (small, so the stripe still reads as solid yellow), black grime and dust in the cracks, a few small faint dark reddish-brown specks. Left and right ends continue seamlessly. Matte, no gloss, not glowing, no black-and-yellow hazard stripes. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no objects, no people. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy.
```

## 75. label_active_plate.jpg — ACTIVE 판 바탕 (1536×1024 가로, 한 장)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of a small blank old stamped steel name tag plate filling the whole image edge to edge. Dark blackened steel (#2a2622 to #3e3832), not pure black, a thin raised rim all around about 4% of the width inside the image edges with dull worn yellow paint left on the rim, a small rusty rivet in each of the four corners, fine scratches, rust freckles, grime, a few small faint dark reddish-brown specks. The large centre area is plain, flat and EMPTY - the game writes a word there. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no letters, no numbers, no logos, no symbols, no objects, no people. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy, desaturated.
```

## 76. mark_chalk_white.jpg — 흰 분필 획 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, extreme close-up top-down orthographic photo of a thick smeared layer of old white-grey chalk rubbed onto rough dark wood, the chalk filling the whole image edge to edge (no shape, no letter, no outline). Dusty off-white to bone grey chalk (#c8c2b2 to #e0dacb), never pure white, uneven coverage with grainy texture, dark wood grain showing through in streaky gaps, smudged finger wipes, powdery dust, a few small faint dark reddish-brown specks. Must tile seamlessly in both directions with no visible seams and no single large central feature. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no X, no symbols, no objects, no people. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy.
```

## 77. mark_blood_paint.jpg — 마른 피 붓 획 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, extreme close-up top-down orthographic photo of a thick layer of old dried dark red paint brushed on rough dark wood, the paint filling the whole image edge to edge (no shape, no letter, no outline), the look of old dried blood-coloured paint. Dark crimson to brownish maroon (#5a0c08 to #9a1c12), coarse brush bristle streaks, thicker crusted ridges, cracked dry patches, thin areas where dark wood grain shows through, grime and dust. Must tile seamlessly in both directions with no visible seams and no single large central feature. Matte, dry, not wet, not glossy, not bright red. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no X, no symbols, no drips, no objects, no people, no gore. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy.
```

## 78. mark_engrave_cut.jpg — 속임수 자리 문양 새김 속 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, extreme close-up top-down orthographic photo of the bottom of deep knife cuts in old dark wood, filling the whole image edge to edge (no shape, no letter, no outline): splintered torn wood fibres stained deep brownish red (#4a0e08 to #7a1e12) as if dark red ink or old dried stain soaked into the cut, darker almost black-red where it pooled, lighter raw wood fibres catching through in thin streaks, grime and dust. Must tile seamlessly in both directions with no visible seams and no single large central feature. Matte, dry, not wet, not glossy, not bright red, not glowing. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no symbols, no objects, no people, no gore. Mid exposure. Mood: grim, eerie underground illegal gambling den - old, grimy.
```

---

## 전수 조사 기록 (Claude — 웹 판 v0.5.0, 2026-12-05)

**3차 — 분위기** (v3.0, 사용자 지시 "감시카메라도 없는데 추가 … 카드 같은 건 방 분위기랑 안 어울려 … 공포스럽고 섬뜩한 분위기랑 어울리지 않는 텍스처 모두 찾아서 … 피 흔적도 살짝"): 쓰이는 이미지 53장(GLB 안 42 + 정면 그림 11 + 화면 아이콘 4)을 한 장에 모아 하나씩 판정.

| 분위기 안 맞음 → 다시 만듦 | 까닭 | 번호 |
|---|---|---|
| 카드 앞면 3장 (바위·보·가위) | 깨끗한 벡터 아이콘, 밝은 크림색 | 37~39 |
| 카드 뒷면 | 깨끗한 벡터 마름모 | 40 |
| 펠트 | 카지노처럼 쨍한 초록 | 41 |
| 테이블 흰 선 | 새 페인트처럼 깨끗함 | 42 |
| 탐지기 판·조작판 | 깔끔한 UI 그림·글자(SCANNER·S-08) | 43·44 |
| 거짓말 탐지기 기록지 | 깨끗한 벡터 그래프 | 45 |
| 이름표 배지 '—' | 회색 평면 사각형 | 46 |
| 감시 CRT 앞 테두리 | 밝고 깨끗한 플라스틱 | 47 |
| 감시카메라 | GLB 상자(0.22×0.18×0.40 m, 녹슨 철, 렌즈가 옆으로 누운 원판, 플레이어 쪽을 봄)는 카메라로 안 보임 → 코드로 2대(오른쪽 벽·상대 쪽 왼쪽 위 모서리, 테이블을 향함, 빨간 불 깜빡임) | 48 (몸통) |

그대로 둔 것: 벽·바닥·천장 콘크리트, 녹슨 철·리벳 판·철띠, 그을린 철, 나무 판, 가죽, 문·배전반·환풍기·통풍구·배선함·돈통·깡통 정면, 앞판 문양, 의자 천, 전선, 낡은 종이, 유리·술, 빨간 표시등·전구 — 이미 낡고 어두움. 전광판의 초록·빨강 아이콘은 LED 불빛이라 그대로(바탕은 33번). 이 판정과 별개로 **20~48번 모든 프롬프트 끝에 분위기·옅은 핏자국 문장**을 붙였다.


**1차** (v2.0): `web/audit.js` 가 화면에 그려지는 메시를 모두 검사 — 이미지 없음·한 색 이미지·UV 뭉개짐·늘어남·해상도.
**2차** (v2.1, 사용자 지적 "술잔, 술병, 돋보기, 카드, 전광판 … 눈에 보이는 모든 부분"): 1차는 ① 코드로 그리는 화면(전광판·판돈 표시창·CRT)을 검사에서 뺐고, ② 이미지가 '붙어 있는지'만 봐서 물건과 상관없는 공용 이미지(라이터에 녹슨 철 등)를 놓쳤다. 2차는 메시 790개를 부품 201묶음으로 나눠 묶음마다 '그 물건의 이미지인가'를 판정하고, 술잔·술병·담뱃갑·라이터·돋보기·카드·전광판을 가까이 찍어 눈으로 확인했다.

| 걸린 것 | 면 수 | 처리 |
|---|---|---|
| 이미지 없이 코드로만 그린 화면: 양쪽 전광판·판돈 표시창 | 3 | 33번 요청 (숫자·하트는 코드가 그 위에) |
| 코드 지지직만 있는 벽 CRT 화면 | 1 | 34번 요청 |
| 라이터 몸통·뚜껑·휠, 돋보기 테 — 녹슨 철을 빌림 | 11 | 27번 요청 |
| 술병 코르크 — 녹슨 철을 빌림 | 4 | 28번 요청 |
| 담뱃갑 몸통·뚜껑 — 낡은 종이를 빌림 / 은박 띠 — 녹슨 철 | 10 / 5 | 29·30번 요청 |
| 수첩 고무줄 — 녹슨 철을 빌림 | 4 | 31번 요청 |
| 술병 유리 — 술잔 투명 유리를 같이 씀 | 4 | 32번 요청 |
| 배경 드럼통 — 녹슨 철 / 양동이 — 그을린 철 | 2 / 1 | 35·36번 요청 |
| 벽 서류 상자(`intake_boxes`) — 낡은 종이를 빌림 | 4 | 26번(종이 상자)에 포함 |
| 술(잔·병 안) — 이미지는 있으나 불투명하게 그려 모래처럼 보임 | 4 | 코드로 고침 (반투명 호박색 + 같은 이미지로 은은한 빛) |
| 카드 앞·뒤·옆면, 카드 받침, 이름표, 배지 그림, 거짓말 탐지기 기록지, 탐지기 판 | — | 전용 이미지 있음 — 문제 없음 |
| 전등 빛 기둥 | 1 | 면이 아니라 빛 효과 (이미지 대상 아님) |

1차 결과:

`web/audit.js` 가 화면에 그려지는 메시 794개를 모두 검사했다 (뷰어 로그 `[AUDIT]`, 브라우저 `window.__gm.audit`).

| 걸린 것 | 면 수 | 처리 |
|---|---|---|
| 이미지 없음 (NO_IMAGE) | 0 | — |
| 동전 깡통 9개가 전용 이미지 `tin_canister_side.jpg` 대신 녹슨 철 | 9 | 코드로 적용 (원통 둘레로 감음) — 새 이미지 필요 없음 |
| 가는 부품 이미지가 4배 넘게 늘어남 (철창 창살·기둥·파이프·전선·의자 팔걸이·끈·수첩 띠·탐지기 손잡이 골·전화 수화기) | 101 | 같은 이미지를 월드 좌표로 다시 깔아 고침 — 새 이미지 필요 없음 |
| 거의 검은 한 색 이미지 `prop_dark_lens.jpg` (평균 밝기 18/255) | 39 | 23·24번 요청 |
| 완전 검정 이미지 `room_blackout_surface.jpg` (평균 3/255) | 1 (상대 뒤 벽) | 25번 요청 |
| 종이 상자가 낡은 종이 이미지를 빌려 씀 | 12 | 26번 요청 |
| 합선기 윗판·구리 단자·빨간 선이 다른 이미지를 빌려 씀 | 22 | 20~22번 요청 (몸통·검은 선·스위치는 기존 그을린 철·전선 이미지 그대로) |
| 공구 선반 몸통 해상도 68 px/m (기준 70) | 1 | 2차에서 같은 이미지를 월드 좌표로 깔아 고침 |
| 테이블 분필 선(6 mm 폭)이 늘어남 | 104 | 선 방향으로 늘어나는 것은 보이지 않아 정상으로 봄 |
| 펠트가 한 색처럼 계산됨 | 1 | 직접 봤을 때 결이 보여 오판으로 봄 (검사 기준 고침) |

올라오면 뷰어가 저절로 바꿔 쓴다 (`web/materials.js` `PENDING_IMAGES` — 없으면 빌린 이미지 그대로, 로그 `pending_chatgpt=`).

**4차** (v3.2, 사용자 지적 "술잔, 술병은 그대로인데?"): 화면으로 다시 보니 ① 술잔 유리는 GLB 의 깨끗한 `prop_glass_surface` 를 30 % 불투명도로 그대로 써서 새것 같은 맑은 유리였다 — 3차 분위기 조사 때 이미지 파일만 보고 '낡음'으로 판정해 요청하지 않았음(잘못). ② 술병은 32번 갈색 유리가 들어갔지만 같은 30 % 불투명도라 무늬가 거의 안 보이고 안의 술 색만 보였다. 고침: 술병 유리 불투명도 0.88·어둡게(코드, 바로 적용), 상표 띠(코드 + 50번), 술잔 유리 때 마스크(49번).
