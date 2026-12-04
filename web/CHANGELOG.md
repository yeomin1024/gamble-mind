# web/ CHANGELOG — 플레이어 시점 웹 도박방 (작업 중)

| 버전 | 날짜 | 변경 | 파일 |
|---|---|---|---|
| v0.1.0 (작업 중) | 2026-12-04 | 시작: 단계 로그 모듈, 코드로 그리는 재질 질감(녹슨 철·벽·주름 철판·바닥·나무·가죽·흰 선이 든 펠트·계기판·문양), Three.js r170 동봉(CDN 차단 대비). 방·테이블 형태, 조명, 시점 조작은 다음 커밋. | `log.js`, `textures.js`, `vendor/` |
| v0.1.1 (작업 중) | 2026-12-04 | 사용자 지시 "chatgpt로 이미지 조각 생성해서 에셋 만들면 되잖아": 재질을 ChatGPT 이미지로 바꾸기로 함. 요청 파일 `assets/textures/textures_chatgpt.md`(11장). 이미지가 오기 전까지 `textures.js` 코드 질감은 대체용. | `assets/textures/textures_chatgpt.md` |
| v0.1.2 (작업 중) | 2026-12-04 | 사용자 지적 "더 필요한거 아니야": 요청 파일 v1.1 — 천장·철띠·통풍구·환풍기 외함·배전함·깡통·감시 CRT·돈통 8장 추가(총 19), 이미지 안 쓰는 것 목록 명시. | `assets/textures/textures_chatgpt.md` |
| v0.1.0 | 2026-12-04 | 첫 실행판. `index.html`(저장소 맨 위) + `web/main.js`(카메라·조작·조명·렌더), `scene.js`(방 12개 소품·테이블, 좌표 = `data/layout.json`·`room_props.json`), `materials.js`(이미지 우선·없으면 코드 질감, 이음매 검사·자동 보정), `screens.js`(CRT 수량 3/3/3·맥박·하트 5 — `game_contract.json` 값). 테이블 위 물건·카드 없음(자체 점검 `table_items=0`), 흰 선 26개 확인. 시점 = 플레이어 자리 눈 (0, 2.0, 2.78) → (0, 0.78, -0.2), 가로 시야 86°. 조명: 펜던트 스포트 22, 벽 쪽 약한 반사광 5개(소품 윤곽용), 경고등 0.45±0.15. | `index.html`, `web/*.js` |
