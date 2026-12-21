# CHANGELOG — Gamble Mind (Roblox / Luau)

## v0.1.0 — 2026-12-18 — 최초 포팅 (기준: 웹 core.js v0.5.0)
**왜**: 웹 버전과 규칙·확률·AI가 똑같은 Roblox 버전 요청.

| 모듈 | 변경 |
|---|---|
| `src/shared/GambleCore.lua` | 웹 `core.js` v0.5.0 전체를 Luau로 포팅. mulberry32 를 `bit32` 로 구현해 **같은 시드 → 같은 난수열**. `GM.viewFor(m, side)` 추가: 서버가 클라이언트에 보낼 "숨은 정보가 걸러진" 스냅샷 생성(상대 손패·상대 선택·미공개 의심행동 제외). |
| `src/server/GambleServer.server.lua` | 서버 권한(authoritative) 세션. 플레이어별 매치 1개, RemoteEvent `GambleRemotes/Action`(클라→서버), `State`(서버→클라). 입력 검증, 초당 20회 레이트 리밋, `pcall` 보호, AI는 `task.delay` 로 사람처럼 지연 후 행동. |
| `src/client/GambleClient.client.lua` | 코드로만 만든 GUI(에디터 작업 없음): 타이틀(특기·아이템 선택), 동전 던지기, 부채꼴 손패, 속임수/아이템/탐지 트레이, 의심행동 모달, 로그 패널. 서버 스냅샷만 그리며 판정은 하지 않음. |
| `test/*` | `parity.js`/`parity.lua`(웹↔Luau 동일성 diff), `test_core.lua`(AI 500매치 시뮬), `test_view.lua`(정보 누출·직렬화 검사). |

**검증 (Luau CLI 에서 실행)**
- parity: 웹 core vs Luau core, 1,500매치 / 60개 전체 피드 덤프(18,825줄) → **diff 0줄**, 교착 0.
- `test_core.lua 500`: stuck=0, errors=0, 1,698게임/12,420라운드, 무승부 게임 170(웹과 동일), 아이템 8종 모두 사용됨.
- `test_view.lua 200`: 38,950개 뷰에서 오류 0 — 상대 선택 조기 노출 없음, 상대 `priv` 로그 누출 없음, 혼합/희소 테이블 없음(RemoteEvent 직렬화 안전).
- `luau-lsp analyze`(Roblox 정의 포함): 타입 오류·경고 0.

**미검증/한계 (솔직하게)**
- **Roblox Studio 에서 실제 실행은 못 해봄.** 서버/클라이언트 스크립트와 GUI 배치는 정적 분석만 통과.
- 사운드: 에셋 ID 가 비어 있어 **무음**. `GambleClient` 의 `SFX_IDS` 를 채우면 재생.
- AI 대전만 지원(PvP 없음). CRT/소용돌이 셰이더는 미구현(Roblox UI 로는 단순화).
- 선공/후공은 웹과 동일하게 표시 외 규칙 효과 없음.

## v0.1.1 — 2026-12-21 — GambleCore 로딩 강화 (서버/클라이언트)
- **증상:** Studio 에서 `Attempted to call require with invalid argument(s)` (GambleServer.server:9). `Shared/GambleCore` 가 ModuleScript 가 아닌 종류(Script/LocalScript/Folder)로 만들어졌을 때 발생.
- **변경:** `GambleServer.server.lua`, `GambleClient.client.lua` 에 `loadCore()` 추가. ReplicatedStorage 전체에서 이름이 `GambleCore` 인 ModuleScript 를 찾아 require (폴더 이름 `Shared` 에 의존하지 않음). 종류가 틀리면 ClassName 과 경로를 알려주는 에러를 낸다.
- 규칙/AI 로직 변경 없음 (GambleCore.lua 불변). 
