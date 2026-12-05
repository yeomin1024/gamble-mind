# Gamble Mind 재질 이미지 추가 7장 — ChatGPT용 (읽고 그대로 만들고 각 저장 경로에 올리기)

작성 2026-12-05 v2.0 · Claude — 합선기 아이템 3장 + 전수 조사(웹 판 `web/audit.js`)에서 '무늬 없이 한 색으로 보이는 면'·'다른 이미지를 빌려 쓴 면' 4장

이 이미지들은 3D 모델 **표면에 씌우는 재질 사진**이다. 장면 그림이 아니다. 조명·그림자·원근은 게임이 따로 계산하므로 이미지에는 넣지 않는다. (1~19번 이미지는 `textures_chatgpt.md` v1.1 — 이미 다 올라와 있으니 만들지 않는다.)

| 번호 | 저장 경로 | 크기 | 이어 붙이기 | 씌울 곳 |
|---|---|---|---|---|
| 20 | `assets/textures/prop_short_circuit_panel.jpg` | 1536×1024 가로 | 없음 (한 장) | 합선기 윗판 |
| 21 | `assets/textures/prop_copper_terminal.jpg` | 1024×1024 | 상하좌우 | 합선기 단자·너트·악어 집게 |
| 22 | `assets/textures/prop_jumper_insulation_red.jpg` | 1024×1024 | 상하좌우 | 합선기 빨간 점프선·집게 덮개 |
| 23 | `assets/textures/prop_dark_glass.jpg` | 1024×1024 | 상하좌우 | 아이템 화면·CCTV 렌즈 (지금 거의 검은 한 색) |
| 24 | `assets/textures/prop_black_bakelite.jpg` | 1024×1024 | 상하좌우 | 아이템 이름표 받침·손잡이·스위치·테두리·전화기 (지금 거의 검은 한 색) |
| 25 | `assets/textures/room_blackout_concrete.jpg` | 1536×1024 가로 | 좌우만 | 상대 뒤 벽 (지금 완전 검정 한 색) |
| 26 | `assets/textures/decor_cardboard_box.jpg` | 1024×1024 | 상하좌우 | 벽 옆 종이 상자 (지금 낡은 종이 이미지를 빌려 씀) |

## ChatGPT에게 — 이 파일을 읽으면 할 일

0. 이 주소를 지금 새로 열어 그 내용만 쓴다. 답의 첫 줄에 이 파일 맨 위 '작성' 줄을 그대로 적는다. 저장소 `assets/textures/` 에 이미 있는 파일 이름은 건너뛴다.
1. 아래 7장을 **20번부터 차례로 모두** 만든다. 질문하지 말고, 한 장을 만든 뒤 멈추지 말고 다음 장으로 넘어간다. 이미지 한도로 멈추면 사용자가 `계속`이라고 보낸다 → 아직 안 만든 번호부터 이어서.
2. 각 장은 그 칸의 **프롬프트(``` 안)를 바꾸지 않고 그대로** 쓴다. 크기는 위 표대로.
3. **공통 규칙 (모든 장)**
   - 정면·수직으로 내려다본 **평면 사진** (정사영). 원근·기울기·소실점 없음.
   - **고르고 평평한 조명** — 한쪽에서 비추는 빛, 드리운 그림자, 반짝이는 하이라이트, 가장자리 어둡게(비네트) 없음.
   - 글자·숫자·로고·워터마크·테두리·여백 없음. 사람·손·다른 물건 없음.
   - '이어 붙이기'가 '상하좌우'인 장은 **같은 그림을 옆·위아래로 붙였을 때 이음매가 보이지 않게** (끝과 끝이 이어지는 무늬, 한가운데만 있는 큰 얼룩 없음). '좌우만'인 장은 왼쪽 끝과 오른쪽 끝만 이어지게.
   - **어두운 재질(23·24·25번)도 무늬가 보이게** — 완전한 검정 한 색 금지. 얼룩·긁힘·먼지·결이 눈에 보이는 짙은 회색(대략 RGB 30~60)으로. 게임이 조명으로 다시 어둡게 만든다.
   - 노출은 **중간 밝기**, 광택 나는 새것 없음 — 녹·때·마모로 낡은 느낌.
4. 한 장마다 바로 위에 번호와 저장 경로를 한 줄 적는다 (예: `21. assets/textures/prop_copper_terminal.jpg`).
5. **다 만들면 저장소에 넣는다 — 장마다 적힌 저장 경로 그대로.**
   - 저장소 `yeomin1024/gamble-mind` **main** 브랜치. 파일 이름·폴더는 표와 한 글자도 다르지 않게.
   - **올리기 전에 JPEG(.jpg)로 바꿔 700KB 이하로** — 파이썬(PIL)으로 RGB·크기 그대로·품질 90부터 5씩 낮춰 700KB 아래가 될 때까지 저장. GitHub 앱은 약 768KB 를 넘는 파일을 잘라 올려 깨진다. 올린 뒤 GitHub 의 파일 크기(바이트)가 내 파일과 같은지 확인하고, 다르면 다시 올린다.
   - 커밋 메시지: `[재질] <파일 이름>`. 다 올리면 올린 경로와 커밋 링크를 목록으로 적는다.
   - **올리기가 실패하면** 묻지 말고: 만든 그림을 번호 순서대로 다시 보여 주고(그림마다 위에 번호와 저장 경로), 마지막에 이 문장을 그대로 쓴다: **"이 그림들을 이 순서대로 Claude 대화창에 붙여 넣어 주세요. Claude가 검수한 뒤 각 저장 경로에 올립니다."** 그 아래에 직접 올리는 링크: https://github.com/yeomin1024/gamble-mind/upload/main/assets/textures

---

## 20. prop_short_circuit_panel.jpg — 합선기 윗판 (1536×1024 가로, 한 장)

```
Horizontal texture, 1536x1024 (landscape), straight-on top-down orthographic photo of the stamped steel top plate of a crude hand-built electrical short-circuit device, filling the whole image edge to edge. Dark gunmetal steel plate with brushed scratches and chipped black paint, a countersunk screw in each of the four corners. Two round scorched socket rings centred at 20% and 80% of the width, both at 83% of the height from the top: blackened burn marks and soot spraying outward around each ring, a little melted residue. A small rectangular toggle mounting plate centred at 50% width, 28% height from the top, with two tiny screws. Between the two sockets, a simple embossed lightning-bolt hazard symbol (shape only). Grime in the seams, faint heat-tint blue and brown discoloration near the sockets. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no numbers, no letters, no labels, no wires, no objects.
```

## 21. prop_copper_terminal.jpg — 합선기 구리 단자·너트·악어 집게 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old worn copper metal surface. Reddish-orange copper (#9a5a32 to #c07a48) with darker brown oxidation, patches of dull green verdigris patina, black soot burn spots and fine scratches, slight hammered unevenness. Matte to satin, not polished, not shiny gold. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no objects. Edges wrap seamlessly in both directions. Mid exposure.
```

## 22. prop_jumper_insulation_red.jpg — 합선기 빨간 점프선 피복 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the surface of old thick red rubber electrical cable insulation, filling the image. Dull brick-red rubber (#8a2a20 to #a83a2a), fine lengthwise extrusion lines running horizontally, small cracks from age, black grease smudges and grey dust, a few slightly melted darker spots. Matte rubber, not glossy. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no stripes of other colours, no objects. Edges wrap seamlessly in both directions. Mid exposure.
```

## 23. prop_dark_glass.jpg — 아이템 화면·CCTV 렌즈 유리 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of an old dark smoked glass screen surface, turned off. Dark charcoal grey (around RGB 35-55, never pure black) with visible detail: greasy fingerprint smudges, wipe streaks, fine hairline scratches, specks of dust and a few small chips at random spots. Evenly spread detail, no single large mark in the centre. Flat even diffuse lighting, no reflections, no highlights, no glare, no vignette, no perspective. No text, no image on the screen, no objects. Edges wrap seamlessly in both directions.
```

## 24. prop_black_bakelite.jpg — 이름표 받침·손잡이·스위치·테두리·전화기 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old worn black bakelite plastic surface. Very dark brown-black (around RGB 35-55, never pure black) with visible detail: fine mottled moulding grain, scuffs and rubbed lighter grey-brown wear patches, small scratches, dust in tiny pits, faint grease. Evenly spread detail, no single large mark in the centre. Matte, not glossy. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no objects. Edges wrap seamlessly in both directions.
```

## 25. room_blackout_concrete.jpg — 상대 뒤 벽 (1536×1024 가로, 좌우만 이어짐)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of an old soot-blackened concrete basement wall filling the image edge to edge. Very dark charcoal (around RGB 25-50, never pure black) with visible detail: rough cast concrete pores, faint horizontal formwork board lines, black soot staining heavier toward the top, dark water streaks running down, a few patches of scraped paint and small cracks. Evenly spread detail. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no graffiti, no doors, no objects. The left and right edges wrap seamlessly.
```

## 26. decor_cardboard_box.jpg — 벽 옆 종이 상자 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of the flat side of an old brown corrugated cardboard box. Dull brown kraft cardboard (#7a5a38 to #9a7650) with faint vertical corrugation ridges, water stains with darker rings, scuffed and torn surface fibres in spots, dirt smudges, a few strips of old yellowed packing-tape residue. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No text, no printing, no logos, no labels, no box edges, no objects. Edges wrap seamlessly in both directions. Mid exposure.
```

---

## 전수 조사 기록 (Claude — 웹 판 v0.5.0, 2026-12-05)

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
| 공구 선반 몸통 해상도 68 px/m (기준 70) | 1 | 기준에 거의 닿아 그대로 둠 |
| 테이블 분필 선(6 mm 폭)이 늘어남 | 104 | 선 방향으로 늘어나는 것은 보이지 않아 정상으로 봄 |
| 펠트가 한 색처럼 계산됨 | 1 | 직접 봤을 때 결이 보여 오판으로 봄 (검사 기준 고침) |

올라오면 뷰어가 저절로 바꿔 쓴다 (`web/materials.js` `PENDING_IMAGES` — 없으면 빌린 이미지 그대로, 로그 `pending_chatgpt=`).
