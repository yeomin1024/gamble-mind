# Gamble Mind web — CHANGELOG

## v0.4.0 — 2026-12-15
- **ui.js / index.html**: 발라트로풍 UI로 전면 교체 (부채꼴 손패, 마우스 기울기, 딜/뒤집기 애니메이션, 도장형 버튼, 소용돌이 배경, CRT 오버레이 토글).
- 흐름 변경: 단계식 메뉴 → 손패 카드를 직접 클릭해 선택하고 `카드 제출` / `패교환` 버튼 사용. 속임수·탐지는 카드형 트레이.
- 추가 로그: `[UI]` 단계 (DEBUG 레벨, `?log=debug`로 확인). 게임 로직 로그는 core.js 그대로.
- **core.js**: v0.3.1 그대로, 변경 없음 (규칙·확률·AI 동일).
- 검증: Playwright로 한 매치(3:2, 30라운드) 자동 진행, 페이지 오류 0건.

## v0.5.0 — 2026-12-15 (core v0.5.0 / UI v0.5.0)
- **core.js `createMatch/tossCoin/chooseOrder/startGame`**: 동전 던지기(앞/뒤 맞힌 쪽이 선공·후공 선택), 게임마다 선공 교대. 선공/후공은 현재 표시·RNG 소비 순서만 정하며 규칙상 이점은 없음(아래 질문 참고).
- **core.js `startGame/allCards/reveal`**: 양쪽 모두 킹+에이스 보유(`g.special[s]`가 배열). 카드 소진 시: 한쪽만 소진=그쪽 패배, 양쪽=무승부 게임(점수 변동 없음).
- **core.js 단계 장벽(`confirm/checkBarrier/enterWindow/beginRound`)**: 순서 개념 제거. prep(행동 선택, 동시) → 셔플 → review(발각 여부·의심행동·탐지) → pick(동시 선택, 먼저 고른 쪽 대기) → tamper(공개 전 확인) → 양쪽 준비되면 자동 공개. 구간 중 새 의심행동이 생기면 상대의 확인이 해제됨(`nudge`).
- **core.js `useCheat/fakeAction/revealActs`**: 의심행동은 review/tamper 구간에서만 공개. 그 전의 행동은 구간 시작 때 공개되고 “발각 여부” 요약이 기록됨.
- **core.js `ITEMS/checkItem/useItem`**: 일회용 아이템 8종(방패·더블 다운·정찰·세탁·누명·레이더·승급·알리바이). 매치당 각 1회, 라운드당 1개. 속임수가 아니라 게이지·의심행동 없음. 알리바이는 `accuse`에서 첫 적중을 무효화.
- **core.js `AI`**: `needsAct/act/window/items`로 동시 진행 대응. `createMatch`의 `over/winner/g` 초기화가 주석에 먹히던 버그 수정.
- **ui.js / index.html**: 동전 화면, 아이템 선택·트레이, 단계별 버튼, 상대 선택 완료/대기 표시, WebAudio 합성 사운드(소리 켬/끔 버튼), `[UI]` 로그.
- **test_core.js**: AI vs AI 300매치(1,013게임·7,458라운드) 교착·불변식 점검 통과.
- 위험 파라미터 변경: 없음(게이지·탐지 횟수·발각률 공식 동일). 카드 구성(양쪽 킹+에이스)과 AI의 특수카드 선택 확률(전체 10%)은 규칙 변경에 따른 조정.
