# Gamble Mind

Godot 4 기반 1인칭 감옥 도박 공포 게임의 제작 핸드오프 저장소입니다. 현재 커밋은 완성 게임이 아니라, Claude Opus 5.5가 3D 모델링과 게임 구현을 바로 시작할 수 있도록 만든 **캐논 아트·치수·UX·기술 명세 패키지**입니다.

## 최신 캐논

- 플레이어 쪽 전광판은 사용하지 않습니다.
- 플레이어는 상판 아래쪽의 물리 카드 3장(바위·보·가위)으로 선택합니다.
- 테이블 중앙에는 플레이어/상대 제출 카드 슬롯 2개만 둡니다.
- 상판 좌우에 각각 6개의 흰색 아이템 슬롯을 둡니다.
- 오른쪽 기본 물건은 술잔, 라이터, 왼손 장치, 오른손 장치, 목걸이 장치이며 1칸은 비어 있습니다.
- 검사 상태는 별도 패널이 아니라 해당 물건 위에 직접 표시합니다.
- 상대 정보는 테이블 먼 쪽 좌우 끝의 전광판 2개로 나눕니다.
  - 왼쪽: 맥박 + 목숨 5칸
  - 오른쪽: 바위·보·가위 잔여 수량
- 전광판에는 상대 얼굴 이미지를 넣지 않습니다.

## 시작 위치

1. 구현 지시서: [`docs/CLAUDE_OPUS_HANDOFF.md`](docs/CLAUDE_OPUS_HANDOFF.md)
2. 테이블 배치 기준: [`assets/reference/blueprints/tabletop-layout.png`](assets/reference/blueprints/tabletop-layout.png)
3. 최종 상판 키프레임: [`assets/reference/keyframes/tabletop-layout.png`](assets/reference/keyframes/tabletop-layout.png)
4. 조정 가능한 룰: [`data/gameplay_rules.json`](data/gameplay_rules.json)
5. 전체 에셋 목록: [`docs/08_ASSET_MANIFEST.md`](docs/08_ASSET_MANIFEST.md)

## 저장소 구조

```text
assets/reference/     생성된 키프레임, 모델링 설계도, 재질/조명 보드
assets/ui/icons/      Godot에서 가져올 수 있는 SVG 아이콘
data/                 게임 규칙과 조정 가능한 기본값
docs/                 아트, 모델링, UX, Godot 구현 및 검수 명세
scenes/, scripts/     Godot 4에서 열리는 최소 프로젝트 골격
```

## 주의

참조 이미지의 글자나 수치는 시각적 안내입니다. 구현 시에는 문서와 `gameplay_rules.json`의 값을 우선합니다. AI 생성 이미지를 그대로 텍스처로 사용하지 말고, 모델·재질·UI를 제작하기 위한 레퍼런스로 사용하세요.

