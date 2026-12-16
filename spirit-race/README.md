# 정령 레이스 (프로토타입 v0.1.0)

물·불·풀 정령 카드를 뽑고 강화/합성해 **목표 전투력에 가장 먼저** 도달하는 10인 경쟁 게임(플레이어 1 + AI 9). 발라트로풍 UI, 웹 단일 페이지.
연구/교육용 프로토타입입니다.

## 실행
브라우저에서 `index.html` 을 열면 됩니다 (빌드 불필요).

```bash
cd spirit-race && python3 -m http.server 8000   # 또는 index.html 더블클릭
node test.js        # 로직 테스트
node sim.js 200     # AI 10명 자동 대전 200판 밸런스 요약 (인자: 판수 [목표전투력] [시드])
```

## 구조
| 파일 | 역할 |
|---|---|
| `core.js` | 카드/강화/합성/경제/던전/AI (DOM 비의존, 로거 포함) |
| `battle.js` | 5×5 틱 기반 전투 엔진 |
| `sim.js` | 밸런스 시뮬레이터 |
| `ui.js`, `ui2.js`, `style.css` | 화면·연출 |
| `test.js` | 테스트 |

## 로그
HUD 의 📜 버튼(개발용)에서 `[STAGE] [TIME] LEVEL key=value` 형식 로그를 볼 수 있고, 레벨(DEBUG/INFO/WARNING)을 바꿀 수 있습니다. 설정은 ⚙ (저장은 브라우저 localStorage).
