# Gamble Mind — Godot 3D 제작 인계 패키지

최종 기준: **어두운 폐쇄형 도박방 + 낡은 사각 테이블**, 2026-12-04 수정본.
**물건 받침 트레이와 결과 카드 통은 제거했습니다. 24개 물건 자리와 2개 결과 자리는 펠트 위 흰색 선으로만 표시합니다.**

이 저장소는 Claude Opus 5.5가 실제 게임을 구현하기 위한 제작 자료와 실행 가능한 공간 검증용 블록아웃입니다. 완성 게임이나 완성된 고품질 모델로 표시하지 않습니다.

## 바로 시작

1. [Claude 구현 지침](docs/CLAUDE_OPUS_HANDOFF.md)을 읽습니다.
2. [확정 사양](docs/01_SPEC.md), [모델링 명세](docs/02_MODELING.md), [좌표 데이터](data/layout.json)를 확인합니다.
3. Godot 4.3 이상에서 `project.godot`을 열고 F6 대신 **F5**로 실행합니다. 검증 버전은 [검증 기록](docs/VALIDATION.md)에 적습니다.
4. **F1** 방+테이블 / **F2** 방만 / **F3** 테이블만 / **L** 작업 조명으로 전환합니다.
5. Blender에서 `assets/models/layout_blockout.blend`를 열어 named parts를 교체해 모델링합니다.

## 웹 판 — 플레이어 시점 도박방 (v1.3.0, 2026-12-06) — 게임 가능 (블라인드 다이스 · 가위바위보)

Godot 없이 브라우저에서 보는 확인용 판이다. `index.html` + `web/` (Three.js r170 동봉). 모양은 저장소 GLB(`assets/models/room_blockout.glb`·`table_blockout.glb`) 그대로, 좌표 점검은 같은 `data/*.json`.

- 바로 보기(claude.ai 아티팩트): https://claude.ai/artifact/LXYRTKzkoJxE6Sca2TdJVL — 파일을 바꾸면 같은 주소로 다시 올린다.
- 실행: 저장소 맨 위에서 정적 서버로 `index.html` 을 연다 (예: `python3 -m http.server`).
- 조작: 드래그 둘러보기 · **아래로 끌기·↓·T·[테이블 전체 보기] = 테이블 전체가 화면에 들어오는 시점** · 휠/핀치 확대 · 더블클릭·R 정면 · L 작업 조명 · F 전등 깜빡임 · H 공포 필터 · `[`·`]` 조명 · '진단'에 단계 로그.
- **게임 (v0.8.0)** — 규칙 = 최종 웹 게임 `yeomin1024-ytb/game/gamble-web` v0.26.1 의 가위바위보 속임수 규칙을 그대로 옮긴 `web/rules.js` (다른 점은 파일 맨 위에 — 딴짓 3곳·테이저건 3턴 2번·스티커 1칸·다이얼 1~5·아이템은 경기당 1번, 쓰면 사라짐), 화면 연출 = `web/play.js`. 물건에 커서 = 이름·설명·지금 쓸 수 있는지 · 내 차례에만 카드 받침이 테이블 구멍에서 올라옴 → 카드 클릭 → 낸 카드는 받침에서 빠져 가운데로(뒷면) → 받침은 다시 내려감 · 속임수 포인트 = 나무판 물건 5개(내 포인트는 옅은 분필 점선 원) · 나중에 낼 때 내 나무판 물건 클릭 = 포인트면 속임수(상대 카드를 엿봄), 아니면 딴짓 → 「!」 · 상대 나무판 클릭 = 메모(? → ✗ → 붉은 원 → 지움) · 진 판(먼저 냈을 때) = 탐지기·거짓말탐지기 클릭 또는 [넘어가기]/Enter · 대상 고르기 중 Esc 취소 · 다이얼 = 진 쪽이 잃는 목숨(내 차례에 클릭·휠, 상대가 올린 값 아래로는 못 내림) · 합선기 바꿔치기 = 결과 직전 불이 꺼졌다 켜지며 카드가 바뀜. 시험: `node tests/rules.test.mjs 400`(규칙 36) · `node tests/e2e_play.cjs <폴더>`(브라우저로 끝까지).
- 앉은 시점 = `scripts/handoff_viewer.gd` 플레이어 카메라와 같은 값. 테이블 전체 시점의 시야각은 화면 비율마다 자동 계산(로그 `CAMERA fits_whole_table`).
- 배경 물건·다시 깐 전선·수갑 = `web/decor.js` (표 한 곳에서 위치를 고침). 뒷벽만 무조명으로 어둡고 나머지 방은 보조광으로 보임.
- 재질 = GLB 안 이미지 그대로(`docs/all-surface-texture-audit.md`) + GLB에 없는 정면 그림(`assets/textures/*_front.jpg` 등). 점검 로그 `BUILD check=handoff … result=PASS`(카드 6·물건 22·빈 칸 2·방 소품 20 — 기대값은 `data/layout.json` 에서).
- **블라인드 다이스 (v1.0.0)** — 바 메뉴 [게임: …] 로 가위바위보와 바꿈(처음은 블라인드 다이스). 결과 카드 자리에 각자 주사위 통 + 주사위 2개(`web/dice.js`, 이미지 57~61) · 내 통 클릭 = 가린 채 굴림 · 둘 다 굴리면 함께 열어 합이 큰 쪽 승(같으면 비김) · 속임수 = 먼저 굴린 주사위 엿보기 · 합선기 = 엿보는 사람에게 보일 가짜 결과(1·2 / 6·6) · 왼쪽 전광판은 결과 확인 동안만 두 사람 주사위와 합. 시험 `node tests/e2e_dice.cjs <폴더>`.
- **상대 모습 (v1.2.0)** — 사용자가 올린 뼈대 있는 죄수 모델(`assets/models/opponent_prisoner.glb`)을 상대 의자에 앉힘(척추·목·다리·팔을 불러올 때 한 번 자세 잡기, 팔은 2관절 IK 로 테이블 가장자리, 고개는 플레이어 쪽, 숨쉬기 흔들림). 크기 = 키 1.85 m × 1.3 배(`OPPONENT.scale`), 상대 의자는 테이블 쪽으로 0.2 m. **흰 가면 + 이목구비(눈·눈썹·코·입) 검정** — 이미지 62~66 으로 코드에서 만들고, 두 눈 사이 거리로 크기를 맞춘 뒤 얼굴 형상대로 눌러 붙여 머리 뼈에 붙임(로그 `mask`·`mask_fit`). 수감자 느낌: 머리 꿰맨 흉터·팔 베인 자국·화상·손목 멍, 피부·죄수복 얼룩을 텍스처에 칠함(로그 `opponent_scars`). 코드 `web/opponent.js`·`web/rig.js`.
- **내 손 (v1.2.0)** — 사용자 손 모델(`assets/models/player_hands.glb`)을 플레이어 쪽 테이블 가장자리에 펴서 올림 + **왼손목에 낡은 팔찌**(땋은 가죽끈 세 가닥·찌그러진 황동판·구슬 둘, 코드로 만듦 — 로그 `bracelet`). 테이블 전체 보기에서는 숨김. 코드 `web/hands.js`.
- **판 표시 (v1.3.0)** — 지금 클릭하면 되는 내 아이템·나무판 칸은 흰 테두리가 번쩍임(그 밖의 아이템은 흰 선 없음) · 속임수 칸 5곳 바닥 = 새긴 붉은 문양 · 탐지기·돋보기 검사 결과 = 칸 바닥 흰 X(없음) / 빨간 X(속임수 — 그 물건은 사라짐, 리모컨으로 풀림) · 커서 아래 물건 = 파란 테두리 빛(`web/post.js`) · 설명은 화면 아래 가운데 · 나무판은 키 큰 물건(술잔·술병·라이터)이 플레이어 눈에서 먼 줄. 글꼴 = 송명·동해독도(SIL OFL, `assets/fonts/`).
- **모델 출처 (CC BY 4.0 — 상업적 이용 가능, 표기 필수)** — "Prisoner 3" by pierson3972 https://sketchfab.com/3d-models/prisoner-3-143c832d9736475cbaceb5c52646b794 · "Hands model rigged" by SomeOne34321 https://sketchfab.com/3d-models/hands-model-rigged-cbefd9fe847541dd8192e3281adf1bce — 둘 다 자세·가면·흉터·팔찌를 더해 고침. ⚠️ 리그·재질 이름(CC_Base, MI_Cahal…)으로 보아 원본이 다른 곳에서 온 것일 수 있어 스팀 출시 전 출처 확인 또는 교체 필요. 텍스처는 JPEG 로 다시 줄임(죄수 10.0 → 5.7 MB, 손 10.9 → 1.6 MB).
- 감시카메라 2대 = `web/cctv.js` (GLB 상자 `cctv` 는 숨김, 테이블을 향함).
- 합선기(`short_circuiter`, 양쪽 `*_left_r2c3`) = GLB에 아직 없어 `web/items.js` 가 코드로 만듦 (`tools/build_models.py` 반영은 Blender 환경에서 할 일).
- 표면 전수 조사 = `web/audit.js` (로그 `AUDIT`, 콘솔 `__gm.audit.flagged`). 이미지가 필요한 면은 `assets/textures/textures_chatgpt_v2.md`(20~48번, 29장 — 공포·섬뜩한 분위기 + 옅은 핏자국, 분위기 안 맞는 기존 이미지는 `_v2` 로 다시)로 ChatGPT에 요청 — 전광판·판돈 표시창·CRT 화면도 이미지 바탕 위에 코드로 숫자를 그림 — 올라오면 뷰어가 저절로 씀.

## 최종 외형 기준

![최종 테이블 — 흰색 선 표시](assets/reference/final/table.png)
![최종 방 — 어두운 기계식 도박방](assets/reference/final/room.png)

## 자료 안내

| 경로 | 용도 |
|---|---|
| `assets/reference/final/` | 최종 외형·조명 이미지 2장 |
| `assets/reference/modeling/` | 테이블 구조·소품·방 단면 참고 시트 3장; 형태 참고용 |
| `blueprints/` | 치수·배치·UI·재질 설계도 5종, 편집 가능한 SVG와 PNG |
| `data/layout.json` | 24개 물건, 6장 카드, 2개 결과 위치, 2개 CRT의 단일 좌표 기준 |
| `data/room_props.json` | 방 소품의 위치와 크기 |
| `data/game_contract.json` | 확정 규칙과 제안 기본값·미정 사항 분리 |
| `data/materials.json` | 재질 시작값과 제작 메모 |
| `assets/models/` | Blender 원본 + 테이블/방/유리잔/라이터/팔찌 GLB 블록아웃 |
| `assets/ui/` | 손 그림, 카드 앞뒷면, 검사 상태, CRT 목업 SVG/PNG |
| `tools/` | 좌표·설계도·모델 재생성 및 검증 스크립트 |
| `docs/` | 모델·재질·조명·Godot·게임 계약·검수·자산 목록 |

## 우선순위와 한계

최신 사용자 수정 → `docs/01_SPEC.md` 및 JSON → 정확한 SVG 설계도 → 최종 이미지 → 생성된 모델링 시트 순서입니다. 생성 시트의 투시·수량·뒷면 묘사가 충돌하면 시트를 따르지 않습니다. 실측 자료가 없으므로 미터 치수는 이미지 비율을 구현하기 위한 **제안 제작 치수**입니다.

GLB는 치수·배치·카드 앞뒷면·흰색 선을 확인하는 교체용 모델입니다. 최종 조각, UV 최적화, PBR 베이크, 캐릭터, 음원, 애니메이션과 게임 로직은 후속 구현 범위입니다. UI PNG는 편집 가능한 벡터 원본에서 생성한 기본 자산이며 최종 노후화·CRT 효과는 셰이더/데칼로 적용합니다.

이전 생성 문서와 이미지는 현재 트리에서 교체했습니다. Git 이력은 보존하여 변경을 검토하거나 되돌릴 수 있습니다.

[2026-12-05 최종 구현 인수 지시서](docs/2026-12-05-final-implementation.md)에서 오전 8시 이전 기준 대비 변경 사항, 재질 매핑과 웹 뷰어 반영 순서를 확인할 수 있습니다.
