# Godot 구현 계약

## 현재 제공하는 실행 범위

`scenes/main.tscn`은 두 GLB를 불러오고 카메라·조명·32개 InteractionAnchors를 배치하는 검수 뷰어다. 클릭 게임, AI, 저장, 승패는 아직 구현하지 않는다. `reference_badge` 상태는 이미지 재현용이며 새 경기 상태가 아니다. 카드 6장은 선택 UI 대표 카드이고 실제 보유량은 각 손 종류 3개씩이다.

## 후속 구조 제안

```text
Main
  RoomVisual (GLB replacement)
  TableVisual (GLB replacement)
  InteractionAnchors
  InteractionController (camera ray -> Area3D slot id)
  MatchState (life, stock, phase, private commitments)
  CardPresenter (front/back animation)
  InspectionController (per-object state)
  StockCRT (SubViewport -> left screen)
  LifeCRT (SubViewport -> right screen)
  AudioDirector / Settings
```

CRT는 현재 정적 SVG 목업이다. 구현 시 SubViewportTexture 또는 수량·맥박을 그리는 CanvasItem으로 대체한다. 맥박은 장식 애니메이션, 목숨 수치의 실제 원천은 MatchState다. 하트 5개 틀에서 현재 남은 수만 켜고, 3/3/3 수량 표시도 stock에서 갱신한다. 좌/우 CRT 모두 화면 위=상대, 아래=플레이어이다.

## 라운드 흐름(초기 구현 제안)

`ROUND_START -> INSPECT -> SELECT -> BOTH_LOCKED -> REVEAL -> RESOLVE -> ROUND_END / MATCH_END`

선택은 남은 수량이 양수인 것만 가능하다. 두 진영의 선택이 잠기기 전에는 상대 선택을 상대 카드 뒷면·호버·CRT·디버그 텍스트로 노출하지 않는다. 두 카드가 각 흰색 결과 위치에 놓인 뒤 동시에 공개한다. 서버형 멀티플레이는 이번 명세에 없으며, 구현한다면 상대 비공개 데이터 전송도 제한해야 한다.

가위>보, 보>바위, 바위>가위. 패자 목숨 -1, 동률은 목숨 변화 없음, 공개 시 두 선택 모두 수량 -1을 **제안 기본값**으로 둔다. 이는 최신 사용자에게 확정받은 규칙이 아니다. 9회 소비 뒤 생존자가 남는 경우 남은 목숨 비교/동점 무승부를 임시 정책으로 제안한다. `data/game_contract.json`의 provisional 값을 따로 읽고 확정값으로 문서화하지 않는다.

## 검사

물건마다 고유 slot id와 `unchecked/clear/found` 상태를 둔다. 상태 배지는 해당 물건 위에 붙이고, 선택 전 hover에는 대상을 식별할 수 있는 확대/윤곽선을 준다. 검사할 수 없는 장식은 선택 피드백을 주지 않는다. 최초 모든 상태 unchecked. 어떤 물건이 장치인지, 검사 비용/횟수, 잘못된 검사 처벌, 5군데와 12개 슬롯의 매핑은 미정이다. 초기 공간 데모에서는 모든 물건을 시각 fixture로 유지한다.

## 검증이 필요한 게임 로직

9가지 가위바위보 조합, 동시 확정/재확정 차단, 0개 선택 금지, 수량 음수 방지, 생명 0의 종료 1회 실행, tie 소비 정책, 9회 후 종료, 검사 상태 전이, 새 경기 초기화, 취소/일시정지 중 정보 유출 방지를 테스트한다. 성능 예산은 목표 하드웨어 확정 후 측정하며 지금 FPS 보장을 하지 않는다.
