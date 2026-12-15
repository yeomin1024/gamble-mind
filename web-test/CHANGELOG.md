# CHANGELOG — web-test (테스트용 카드 대결 웹게임)

## v0.1.1 — 2026-12-16
- `index.html`: 아티팩트 게시용 `claude:search` 메타 추가 (동작 변경 없음).

## v0.1.0 — 2026-12-15 (최초)
- `core.js`: Logger(`[STAGE] [TS] k=v`, DEBUG/INFO/WARN, `?log=debug`), 시드 RNG(로그에 seed 기록), CHEATS 테이블 6종,
  매치 상태머신(`createMatch/startGame/doShuffle/exchange/pick/reveal/nextRound`), 속임수(`useCheat/fakeAction`), 탐지(`accuse`), AI.
- `ui.js` / `index.html`: 속임수 3개+특기 선택 화면, 대결 화면, 로그 패널.
- `test.js`: 상성표, AI 자기대전 400매치(종료·범위 정합성), 행운셔플 효과(평균 5.54→6.91), 탐지/특기/게이지 시나리오.
- 연구/교육용 테스트 게임이며 실제 도박·투자 조언이 아님. 기존 Godot 자산(`data/`, `docs/`)은 수정하지 않음.
