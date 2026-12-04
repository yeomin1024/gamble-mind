# Gamble Mind 재질 이미지 19장 — ChatGPT용 (읽고 그대로 만들고 각 저장 경로에 올리기)

작성 2026-12-04 v1.1 · Claude — v1.1: 12~19번 8장 추가 (천장·철띠·통풍구·환풍기·배전함·깡통·CRT·돈통) (웹 도박방 플레이어 시점 판 `web/` 에 씌울 재질 이미지)

이 이미지들은 3D 모델(테이블·벽·바닥·문·배전반) **표면에 씌우는 재질 사진**이다. 장면 그림이 아니다. 조명·그림자·원근은 게임이 따로 계산하므로 이미지에는 넣지 않는다.

| 번호 | 저장 경로 | 크기 | 이어 붙이기 |
|---|---|---|---|
| 1 | `assets/textures/felt_green.jpg` | 1024×1024 | 상하좌우 |
| 2 | `assets/textures/wood_planks_dark.jpg` | 1024×1024 | 상하좌우 |
| 3 | `assets/textures/iron_rust.jpg` | 1024×1024 | 상하좌우 |
| 4 | `assets/textures/iron_plate_rivets.jpg` | 1024×1024 | 없음 (한 장) |
| 5 | `assets/textures/wall_peeling.jpg` | 1024×1536 세로 | 좌우만 |
| 6 | `assets/textures/wall_ribbed_sheet.jpg` | 1024×1536 세로 | 좌우만 |
| 7 | `assets/textures/floor_concrete.jpg` | 1024×1024 | 상하좌우 |
| 8 | `assets/textures/leather_worn.jpg` | 1024×1024 | 상하좌우 |
| 9 | `assets/textures/door_steel_front.jpg` | 1024×1536 세로 | 없음 (한 장) |
| 10 | `assets/textures/relay_cabinet_front.jpg` | 1024×1536 세로 | 없음 (한 장) |
| 11 | `assets/textures/apron_suits.jpg` | 1536×1024 가로 | 없음 (한 장) |
| 12 | `assets/textures/ceiling_concrete.jpg` | 1024×1024 | 상하좌우 |
| 13 | `assets/textures/iron_band_rivets.jpg` | 1536×1024 가로 | 좌우만 |
| 14 | `assets/textures/vent_grille.jpg` | 1024×1024 | 없음 (한 장) |
| 15 | `assets/textures/wall_fan_housing.jpg` | 1024×1024 | 없음 (한 장) |
| 16 | `assets/textures/junction_box_front.jpg` | 1024×1024 | 없음 (한 장) |
| 17 | `assets/textures/tin_canister_side.jpg` | 1536×1024 가로 | 좌우만 |
| 18 | `assets/textures/crt_monitor_front.jpg` | 1024×1024 | 없음 (한 장) |
| 19 | `assets/textures/cashbox_front.jpg` | 1536×1024 가로 | 없음 (한 장) |

## ChatGPT에게 — 이 파일을 읽으면 할 일

0. 이 주소를 지금 새로 열어 그 내용만 쓴다. 답의 첫 줄에 이 파일 맨 위 '작성' 줄을 그대로 적는다. **이미 1~11번을 올렸다면 12번부터** 만든다 (저장소 `assets/textures/` 에 이미 있는 파일 이름은 건너뜀).
1. 아래 19장을 **1번부터 차례로 모두** 만든다. 질문하지 말고, 한 장을 만든 뒤 멈추지 말고 다음 장으로 넘어간다. 이미지 한도로 멈추면 사용자가 `계속`이라고 보낸다 → 아직 안 만든 번호부터 이어서.
2. 각 장은 그 칸의 **프롬프트(``` 안)를 바꾸지 않고 그대로** 쓴다. 크기는 위 표대로.
3. **공통 규칙 (모든 장)**
   - 정면·수직으로 내려다본 **평면 사진** (정사영). 원근·기울기·소실점 없음.
   - **고르고 평평한 조명** — 한쪽에서 비추는 빛, 드리운 그림자, 반짝이는 하이라이트, 가장자리 어둡게(비네트) 없음.
   - 글자·숫자·로고·워터마크·테두리·여백 없음. 사람·손·물건(잔·카드·소품) 없음.
   - '이어 붙이기'가 '상하좌우'인 장은 **같은 그림을 옆·위아래로 붙였을 때 이음매가 보이지 않게** (끝과 끝이 이어지는 무늬, 한가운데만 있는 큰 얼룩 없음). '좌우만'인 장은 왼쪽 끝과 오른쪽 끝만 이어지게.
   - 노출은 **중간 밝기** — 게임 안에서 어두운 조명으로 다시 어두워지므로 이미지 자체를 검게 만들지 않는다. 광택 나는 금빛 없음, 녹·때·마모로 낡은 느낌.
4. 한 장마다 바로 위에 번호와 저장 경로를 한 줄 적는다 (예: `3. assets/textures/iron_rust.jpg`).
5. **다 만들면 저장소에 넣는다 — 장마다 적힌 저장 경로 그대로.**
   - 저장소 `yeomin1024/gamble-mind` **main** 브랜치. 파일 이름·폴더는 표와 한 글자도 다르지 않게.
   - **올리기 전에 JPEG(.jpg)로 바꿔 700KB 이하로** — 파이썬(PIL)으로 RGB·크기 그대로·품질 90부터 5씩 낮춰 700KB 아래가 될 때까지 저장. GitHub 앱은 약 768KB 를 넘는 파일을 잘라 올려 깨진다. 올린 뒤 GitHub 의 파일 크기(바이트)가 내 파일과 같은지 확인하고, 다르면 다시 올린다.
   - 커밋 메시지: `[재질] <파일 이름>`. 다 올리면 올린 경로와 커밋 링크를 목록으로 적는다.
   - **올리기가 실패하면** 묻지 말고: 만든 그림을 번호 순서대로 다시 보여 주고(그림마다 위에 번호와 저장 경로), 마지막에 이 문장을 그대로 쓴다: **"이 그림들을 이 순서대로 Claude 대화창에 붙여 넣어 주세요. Claude가 검수한 뒤 각 저장 경로에 올립니다."** 그 아래에 직접 올리는 링크: https://github.com/yeomin1024/gamble-mind/upload/main/assets/textures

---

## 1. felt_green.jpg — 테이블 펠트 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old worn dark green billiard/card-table felt cloth. Short dense fibers visible up close, dark olive-green base (#2c3a22 to #3a4a2a), subtle uneven fading, a few lighter rubbed patches where hands rested, faint darker stains, tiny lint. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No lines, no markings, no text, no objects. Edges wrap seamlessly in both directions. Mid exposure, not black.
```

## 2. wood_planks_dark.jpg — 테이블 몸통·난간·다리 나무 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old dark weathered wooden boards, 6 boards running horizontally across the image, wood grain horizontal. Very dark brown to near-black stained oak (#3a2e22 to #231e18) with black grime in the grain, hairline cracks and splits along the grain, rubbed lighter worn edges on each board, thin dark seams between boards. Matte, not varnished, not glossy. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No nails, no text, no objects. Edges wrap seamlessly in both directions. Mid exposure, not black.
```

## 3. iron_rust.jpg — 녹슨 철 (CRT 외함·철창·소품 공용, 1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of an old dark iron sheet surface. Dark gunmetal brown-grey base (#302b25) with patches of orange-brown oxide rust, pitting, flaking corrosion, oily fingerprints and grime, fine scratches. Matte, practical and dirty, no polished or gold shine. Flat even diffuse lighting, no shadows, no specular highlights, no vignette, no perspective. No rivets, no bolts, no text, no objects. Edges wrap seamlessly in both directions. Mid exposure, not black.
```

## 4. iron_plate_rivets.jpg — 테이블 모서리 철판 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic photo of a single old square iron corner plate filling the whole image edge to edge. Dark rusty iron (#302b25) with orange-brown oxide, worn edges, and a row of round domed rivets running along all four edges about 6% in from the border (7 rivets per side, evenly spaced). Matte and dirty, no gold, no polish. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no objects, no background visible.
```

## 5. wall_peeling.jpg — 옆벽·앞벽 (1024×1536 세로, 좌우만 이어짐)

```
Vertical texture, 1024x1536 (portrait), straight-on orthographic photo of an old underground basement wall, the full height from ceiling (top edge) to floor (bottom edge). Grey-brown concrete plaster (#38362e) with large patches of peeling dark green paint, rust-brown streaks running down from the top, water stains, and a darker damp moldy band along the bottom 20%. Grimy and abandoned, matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No pipes, no objects, no text, no graffiti. The left and right edges wrap seamlessly; top and bottom do not need to. Mid exposure, not black.
```

## 6. wall_ribbed_sheet.jpg — 뒷벽 골판 철 (1024×1536 세로, 좌우만 이어짐)

```
Vertical texture, 1024x1536 (portrait), straight-on orthographic photo of an old corrugated / ribbed steel wall sheet, full height from ceiling (top edge) to floor (bottom edge). Vertical ribs evenly spaced, 8 ribs across the width. Dark brown-grey metal with rust bleeding down the ribs, dirt, scratches and a darker grimy bottom band. Matte, no shine. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No door, no objects, no text. The left and right edges wrap seamlessly; top and bottom do not need to. Mid exposure, not black.
```

## 7. floor_concrete.jpg — 바닥 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of an old worn basement concrete floor. Dark grey-brown concrete (#38362e) with hairline cracks, dark oil stains, scuffs, small pits and fine grit. Matte. No blood, no gore. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No lines, no tiles, no objects, no text. Edges wrap seamlessly in both directions. Mid exposure, not black.
```

## 8. leather_worn.jpg — 구속 의자 가죽 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, top-down orthographic photo of old cracked dark brown leather upholstery (#241c17 to #3a2a20). Fine crackle pattern, worn lighter scuffs, grime. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No stitching, no buttons, no objects, no text. Edges wrap seamlessly in both directions. Mid exposure, not black.
```

## 9. door_steel_front.jpg — 철문 앞면 (1024×1536 세로, 한 장)

```
Vertical texture, 1024x1536 (portrait), straight-on orthographic front view of an old heavy steel prison-style door that fills the whole image edge to edge (no wall or frame around it). Dark rusty riveted steel, a Z-shaped diagonal brace across the lower half, rivet lines along the edges, a small rectangular barred inspection window in the upper third (three vertical bars, pure black behind the bars), a simple iron handle on the right at mid height. Rust streaks, grime, dents. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no signs, no numbers.
```

## 10. relay_cabinet_front.jpg — 배전반 앞면 (1024×1536 세로, 한 장)

```
Vertical texture, 1024x1536 (portrait), straight-on orthographic front view of an old electrical relay cabinet panel that fills the whole image edge to edge. Dark rusty grey-green painted steel with screws in the corners. Upper part: two round analog dial gauges side by side with yellowed faces and black needles (tick marks only, no numbers or letters). Middle: a row of five black circuit breakers, below them three small round red indicator lamps (unlit, dark red glass). Lower part: three black toggle switches. Chipped paint, rust, grime. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no labels, no numbers, no logos.
```

## 11. apron_suits.jpg — 테이블 앞판 문양 (1536×1024 가로, 한 장)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic front view of a long old dark wooden table front panel. All carving is inside a horizontal band across the middle 30% of the image height; above and below that band is plain dark weathered wood with horizontal grain. In the band, centered: four playing card suit symbols carved in low relief in a row with equal spacing — spade, diamond, club, heart — flanked on the left and right by carved curling vine scroll ornaments. Very dark brown wood (#231e18 to #3a2e22), black grime in the carving, worn lighter raised edges. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no metal, no objects.
```

## 12. ceiling_concrete.jpg — 천장 (1024×1024, 상하좌우 이어짐)

```
Seamless tileable texture, 1024x1024, straight-on orthographic photo of an old underground concrete ceiling slab seen from below. Dark grey-brown concrete with formwork board marks, soot and smoke stains, water leak rings, rust drips. Matte. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No pipes, no lamps, no objects, no text. Edges wrap seamlessly in both directions. Mid exposure, not black.
```

## 13. iron_band_rivets.jpg — 테이블 난간 철띠·CRT 외함 테두리·문틀 (1536×1024 가로, 좌우만 이어짐)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of a long strip of old dark iron strapping that fills the whole image edge to edge. One row of evenly spaced round domed rivets runs along the horizontal center line (8 rivets across the width, first and last rivet half a spacing in from the edges so the pattern repeats). Dark rusty iron (#302b25), orange-brown oxide, worn edges, grime. Matte, no gold, no polish. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no objects. The left and right edges wrap seamlessly.
```

## 14. vent_grille.jpg — 테이블 양쪽 아래 통풍구 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic front view of an old rectangular iron ventilation grille that fills the whole image edge to edge: a thick riveted iron frame and 9 horizontal louver slats with pure black gaps between them. Dark rusty iron, oxide, dust in the slats. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no objects.
```

## 15. wall_fan_housing.jpg — 벽 환풍기 외함 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic front view of an old square industrial wall exhaust fan housing that fills the whole image edge to edge: a square rusty sheet-metal frame with a bolt in each corner and a large round opening in the center (diameter about 80% of the width). Inside the opening is pure flat black (empty — no blades, no grille). Dust, grease and rust stains on the frame. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no objects.
```

## 16. junction_box_front.jpg — 벽 전기 배전함 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic front view of the hinged lid of an old square electrical junction box that fills the whole image edge to edge. Beige-grey paint heavily chipped over rusty steel, a screw in each corner, a small latch on the right side, water stains running down. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no warning signs, no labels, no objects.
```

## 17. tin_canister_side.jpg — 철창 선반의 동전 깡통 옆면 (1536×1024 가로, 좌우만 이어짐)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic photo of the unrolled side surface of an old round metal tin canister, filling the image edge to edge. Dull brass-brown tin with two raised horizontal ribbed bands (one at 20% height, one at 80% height), dents, scratches, dark tarnish and rust spots. Matte, not shiny gold. Flat even diffuse lighting, no shadows, no highlights, no vignette, no perspective. No labels, no text, no objects. The left and right edges wrap seamlessly.
```

## 18. crt_monitor_front.jpg — 벽 감시용 CRT 앞면 (1024×1024, 한 장)

```
Square texture, 1024x1024, straight-on orthographic front view of the front bezel of an old 1980s CRT security monitor that fills the whole image edge to edge. Grimy off-white/grey plastic bezel with yellowed stains, a slightly rounded rectangular screen opening in the upper 75% (the screen area is pure flat black, empty), two small round knobs on the lower right. Dust and scratches. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no brand logo, no objects.
```

## 19. cashbox_front.jpg — 선반의 철제 돈통 앞면 (1536×1024 가로, 한 장)

```
Horizontal texture, 1536x1024 (landscape), straight-on orthographic front view of an old metal cash box that fills the whole image edge to edge: dull grey-green painted steel, a lid seam line across the upper 30%, a small keyhole lock plate in the center of the seam, scratches, chipped paint, rust at the corners. Matte. Flat even diffuse lighting, no cast shadows, no highlights, no vignette, no perspective. No text, no labels, no objects.
```

---

## Claude 메모 (이미지가 들어온 뒤)

- 흰색 선 26개(물건 24·결과 2)는 좌표가 정확해야 하므로 이미지에 그리지 않고 코드가 펠트 위에 그린다.
- CRT 화면(수량 3/3/3, 맥박·하트 5개)은 움직여야 하므로 코드가 그린다.
- 표면의 울퉁불퉁함(범프)은 각 이미지 밝기에서 코드가 만든다. 이미지가 아직 없으면 `web/textures.js` 의 코드 질감으로 대신 보인다.
- 이미지로 하지 않는 것 — 모양(geometry)과 단색으로 충분하거나 코드가 그려야 하는 것: 사슬·수갑·철창 쇠창살·파이프·전선(녹슨 철 3번 공용) · 펜던트 갓(3번) · 카드 랙(나무 2번) · 회전식 전화기(검은 베이클라이트 단색) · 재떨이·CCTV(작아서 단색) · 의자 다리·팔걸이(2·3번) · 경고등·LED·전구 빛·빛줄기·먼지(코드) · 감시 CRT 화면 잡음(코드).
- 표면 요철 지도(노멀·거칠기)는 ChatGPT 가 같은 그림과 맞춰 그리기 어려워 요청하지 않고, 코드가 각 이미지 밝기에서 만든다.
- 들어오면 Claude 가 장마다 확인: 이어 붙인 자리 이음매 · 글자·물건 없음 · 너무 어둡지 않음 · 크기. 통과 못 한 장만 다시 요청.
