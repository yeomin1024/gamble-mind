# Gamble Mind — Roblox 버전 (v0.1.0)

웹 버전(`../web`, core v0.5.0)과 **같은 규칙·확률·AI**를 쓰는 Roblox(Luau) 구현입니다. 연구/교육용 게임이며 실제 도박·투자 조언이 아닙니다.

## 구조
```
src/shared/GambleCore.lua            ModuleScript — 순수 규칙/AI/로그 (Roblox API 비의존, CLI 에서도 실행됨)
src/server/GambleServer.server.lua   Script       — 서버 권한 세션, RemoteEvent, AI 지연 실행
src/client/GambleClient.client.lua   LocalScript  — 코드로 만든 GUI
default.project.json                 Rojo 매핑
test/                                CLI 테스트 (Luau)
```

## 설치 방법 A — Rojo (권장)
```bash
rojo serve        # 이 폴더에서 실행 후 Studio 의 Rojo 플러그인으로 Connect
```
`default.project.json` 이 `ReplicatedStorage.Shared`, `ServerScriptService.Server`, `StarterPlayer.StarterPlayerScripts.Client` 로 매핑합니다.

## 설치 방법 B — Studio 에 직접 붙여넣기
1. `ReplicatedStorage` 안에 **Folder `Shared`** → 그 안에 **ModuleScript `GambleCore`** → `GambleCore.lua` 내용 붙여넣기
2. `ServerScriptService` 에 **Script**(RunContext: Legacy) → `GambleServer.server.lua` 내용
3. `StarterPlayer > StarterPlayerScripts` 에 **LocalScript** → `GambleClient.client.lua` 내용
4. Play. RemoteEvent(`GambleRemotes`)는 서버가 자동 생성합니다.

## 사운드
`GambleClient.client.lua` 상단 `SFX_IDS` 에 사용 가능한 오디오 에셋 ID(`rbxassetid://…`)를 채우세요. 비어 있으면 조용히 건너뜁니다. 효과음 이름: click, select, deal, shuffle, flip, win, lose, tie, gameWin, gameLose, coin, coinLand, alert, cheat, item, hit, miss, ready.

## 로그
`GM.Logger.setLevel("DEBUG" | "INFO" | "WARN" | "OFF")`. 형식: `[STAGE] [TIMESTAMP] key=value ...` (서버 Output 창).

## 테스트 (Luau CLI 필요)
```bash
cd test
luau test_core.lua -a 500          # AI vs AI 500매치: 교착/불변식/아이템 사용 통계
luau test_view.lua -a 200          # 숨은 정보 누출·RemoteEvent 직렬화 검사
node parity.js 1500 60 > web.txt   # 웹 core 기준 출력
luau parity.lua -a 1500 60 > lua.txt
diff web.txt lua.txt               # 0줄이어야 함 (웹과 Luau 동일성)
```

## 보안 설계
- 규칙 판정은 전부 서버. 클라이언트는 `GM.viewFor` 스냅샷만 받음(상대 손패/선택, 미공개 의심행동 제외).
- 모든 RemoteEvent 입력은 서버에서 타입·범위 검증, 초당 20회 제한.

## 한계
Studio 실행 미검증 · 사운드 무음(ID 필요) · AI 전용(PvP 없음) · CRT 셰이더 없음. 자세한 내용은 `CHANGELOG.md`.
