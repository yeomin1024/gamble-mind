# 검증 기록

검증 환경: Blender 4.3.2, Godot 4.7.2 stable, Python 3, CairoSVG 2.8.2. 인계 버전: 2026-12-04.

| 확인 | 결과 |
|---|---|
| 데이터/자산 검사 `python3 tools/validate_pack.py` | 통과: 24개 슬롯, 4개 3×2 묶음, 슬롯 겹침 없음 |
| 흰색 선 계약 | 24개 물건+2개 결과 위치의 선 104개; tray/well 메시 없음 |
| 카드/화면 | 카드 6개 앞·뒤 분리, 상대 180도, CRT 2개; 초기 상태 unchecked |
| Blender 생성 | .blend 원본 및 GLB 5개 내보내기 완료 |
| Godot headless import | GLB 및 UI 임포트 완료, 최종 로그에 스크립트/임포트 오류 없음 |
| Godot `--smoke` | `HANDOFF_SMOKE_OK`: 모델 2개 로딩, 앵커 32개, 3가지 카메라 전환 |
| 실제 OpenGL 렌더 캡처 | Mesa llvmpipe에서 테이블/방/합성 화면 캡처 성공 |
| 문서/도면 | Markdown 상대 링크, SVG XML, PNG 헤더 검사 통과 |

## 검토 화면

- [작업 조명의 테이블](../artifacts/blockout-table.png)
- [방 블록아웃](../artifacts/blockout-room.png)
- [방+테이블 블록아웃](../artifacts/blockout-combined.png)

이 캡처는 실제 Godot 실행 화면이며 컨셉 아트가 아니다. 테이블 전체, 흰색 선, 양쪽 CRT 수량/목숨, 플레이어 카드 앞면과 상대 뒷면을 확인했다. 최종 게임 모델의 질감·마모·유리 셰이더 품질은 이 단계에서 구현하지 않았다. 최종 아트 비교에는 `assets/reference/final/`을 사용한다.

클라우드 소프트웨어 렌더러의 V-Sync 변경 불가 경고는 남는다. 음성 장치가 없어 캡처 시 Dummy 오디오 드라이버를 사용했다. 목표 GPU 성능, 실제 음향, 게임 규칙 테스트는 이번 패키지 범위에 포함하지 않았다.

## 재검증 명령

```sh
python3 tools/validate_pack.py
godot --headless --editor --path . --import
godot --headless --path . -- --smoke
# 그래픽 세션에서 실제 캡처
godot --audio-driver Dummy --path . -- --capture /absolute/path/table.png --table --work
```
