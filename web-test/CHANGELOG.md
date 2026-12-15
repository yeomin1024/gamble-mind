# CHANGELOG — web-test (테스트용 카드 대결 웹게임)

## v0.3.1 — 2026-12-17
- ⚠ 규칙 정정: 스킬 한도를 '특기 포함 2종'에서 **특기(별도) + 그 외 최대 2종**으로 수정. `core.js` `createMatch`(`m.skills`는 특기 제외), `checkCheat/useCheat/AI.has`. `ui.js` 표기·설정 문구, `RULES.md`, `test.js` 갱신.

## v0.3.0 — 2026-12-17
- `core.js` `createMatch/doShuffle`: 숫자패 5장(`handSize`, 설정 가능 3~8). 기본값 변경: 8→5.
- `core.js` `CHEATS/checkCheat/useCheat`: 교환패 엿보기(`peek_exch`) 추가(2~3장, 상대가 교환한 뒤에만). 속임수 3개 선택 제거 → 특기 1개 선택, 매치 중 전체 스킬 2종 한도(`m.skills`, `MAX_SKILLS`). AI 로드아웃도 특기만.
- ⚠ 리스크 파라미터 변경: 발각률을 스킬별 고정값에서 **의심게이지÷5**로 통일(`useCheat`), 시작 게이지 0→1, 하한 1(`GAUGE_MIN`), 매치 중 초기화 없음. 스킬별 `detect` 필드 삭제.
- `core.js` `ev()/m.feed`: 화면용 게임 피드(공개/비공개 분리).
- `ui.js`: 행동 메뉴(교환패 선택/결과카드 선택/속임수 사용/의심행동만/탐지) 단계식 UI, 우측 게임 로그 패널, 설정 화면(특기·숫자패 수). `index.html`: 스타일 추가.
- `test.js`: 발각률 측정(게이지1→19.3%, 3→59.4%), 스킬 2종 한도, 교환패 엿보기, 피드 비공개 검증. AI 자기대전 1669게임 유리 쪽 승률 61.8%.

## v0.2.0 — 2026-12-16
- `core.js` `drawCards/doShuffle`: 행운 셔플·덱 오염을 첫 8장 중 2~3장에만 적용(가중치 0.35→0.6, 교환 드로우 편향 제거). 평균 숫자 효과 +1.37 → +0.64.
- `core.js` `CHEATS/useCheat/checkCheat`: 선택 엿보기(`peek_pick`) 삭제. 패 엿보기를 '일부 패 엿보기'(3장, 낸 카드 포함 가능, 게임 중 기억 `g.known`)로 변경. ⚠ 게이지 비용(+2)·발각률(40%)은 변경하지 않음.
- `core.js` `AI`: 엿보기 정보로 카드 고르던 로직 제거, 에이스 선택 시 숫자로 바꿔치기. (유리 쪽 승률 61%→65%)
- `ui.js`: 탐지 버튼은 상대 의심행동이 보일 때만 활성화, 의심행동 발생 시 탐지 여부 팝업(탐지한다/넘어간다). 무관 탐지(매치 1회)는 별도 버튼 유지.
- `test.js`: 편향 장수(2,3), 엿보기 3장 기억, 속임수 5종 검증 추가.

## v0.1.1 — 2026-12-16
- `index.html`: 아티팩트 게시용 `claude:search` 메타 추가 (동작 변경 없음).

## v0.1.0 — 2026-12-15 (최초)
- `core.js`: Logger(`[STAGE] [TS] k=v`, DEBUG/INFO/WARN, `?log=debug`), 시드 RNG(로그에 seed 기록), CHEATS 테이블 6종,
  매치 상태머신(`createMatch/startGame/doShuffle/exchange/pick/reveal/nextRound`), 속임수(`useCheat/fakeAction`), 탐지(`accuse`), AI.
- `ui.js` / `index.html`: 속임수 3개+특기 선택 화면, 대결 화면, 로그 패널.
- `test.js`: 상성표, AI 자기대전 400매치(종료·범위 정합성), 행운셔플 효과(평균 5.54→6.91), 탐지/특기/게이지 시나리오.
- 연구/교육용 테스트 게임이며 실제 도박·투자 조언이 아님. 기존 Godot 자산(`data/`, `docs/`)은 수정하지 않음.
