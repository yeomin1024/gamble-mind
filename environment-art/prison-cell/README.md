# 감옥방 3D 제작 패키지

첨부한 16:9 감옥방 사진 한 장을 기준으로 제작한 Claude Opus 5.5 인계 자료입니다. Blender 4.x에서 `prison-cell-blockout.blend`를 열면 철창문 한 짝을 통한 출입 구조, 직선 프레임 침대 한 개, 낡은 침구와 소품 배치, 재질 연결, 기준 카메라와 조명을 확인할 수 있습니다.

| 파일 | 사용처 |
| --- | --- |
| [CLAUDE_OPUS_5_5.md](CLAUDE_OPUS_5_5.md) | 모델링·재질·조명 제작 순서, Godot 전달 형식, 납품 검수 |
| [설계도 PDF](blueprints/prison-cell-blueprint.pdf) · [PNG](blueprints/prison-cell-blueprint.png) · [SVG](blueprints/prison-cell-blueprint.svg) | 평면도, 서쪽 벽 종단면, 사진 속 주요 물체 위치 |
| [침대·문짝·작업대 상세도](blueprints/prison-cell-details.png) · [SVG](blueprints/prison-cell-details.svg) | 침대 머리판·발판 높이와 모서리 반경, 철창문 정면, 작업대 소품 배치 |
| [layout.json](layout.json) | 방 치수, 물체 위치와 크기, 출입 통로와 철창문 개방 각도, 기준 카메라와 광원 설정 |
| [materials.json](materials.json) | PBR 채널, 재질 용도, UV 반복 치수, 데칼 크기 |
| [텍스처](textures/) · [재질 시트](reference/material-sheet.jpg) | 1,024 × 1,024 타일 재질 9종과 알파 데칼 6장 및 벽등 유리 오염 마스크 |
| [prison-cell-blockout.blend](prison-cell-blockout.blend) · [구도 미리보기](reference/blockout-preview.jpg) | 편집 가능한 초기 Blender 장면과 고정 카메라 렌더 |
| [이미지 판독 기록](reference/source-notes.md) | 사진의 영역별 판독, 대응 오브젝트와 작업 가정 |

![기준 카메라에서 본 텍스처 적용 블록아웃](reference/blockout-preview.jpg)

[침대에서 일어나 작업대를 보는 렌더](reference/bed-to-tv-preview.jpg)로 낡은 CRT TV의 위치를 확인할 수 있습니다. TV는 작업대 뒤쪽에 있고, 화면은 침대 옆으로 향합니다.

모델링 치수와 가려진 면은 사진 비율에 맞춘 추정값입니다. 텍스처는 사진에서 읽은 재질과 색을 바탕으로 직접 생성했습니다. 원본 사진은 Claude에 이 패키지와 함께 첨부합니다. Blender 파일의 이미지 경로는 패키지 폴더 기준 상대 경로이므로 `textures/`를 같이 옮겨야 합니다.

## 이번 연출 기준

왼쪽 전경에 침대 한 개를 둡니다. 낮게 눌린 누런 이불, 벽등에 눌어붙은 그을음, 상판의 묵은 컵 자국과 파편, 바닥의 갈라진 틈과 젖은 흔적이 사진과 같은 순서로 눈에 들어오게 합니다. 천장 가까운 곳과 출입문 뒤는 어둡게 남기고, 차가운 천장등과 오른쪽의 주황색 벽등으로 표면 질감을 드러냅니다.

## 재생성

이 디렉터리에서 실행합니다. TV 재생성은 저장소 루트의 `assets/textures/`에 있는 CRT 원본 세 장을 사용합니다. 저장된 Blender 장면에는 TV 텍스처가 패킹되어 있습니다. 텍스처 생성에는 Python, NumPy, Pillow 10.1 이상이 필요합니다. 도면의 PNG와 PDF 변환에는 Inkscape가 필요합니다.

```sh
python tools/build_textures.py
python tools/build_blueprints.py
inkscape blueprints/prison-cell-blueprint.svg --export-filename=blueprints/prison-cell-blueprint.png
inkscape blueprints/prison-cell-blueprint.svg --export-filename=blueprints/prison-cell-blueprint.pdf
inkscape blueprints/prison-cell-details.svg --export-filename=blueprints/prison-cell-details.png
blender -b -t 3 --python-exit-code 1 --python tools/build_blockout.py -- --render --render-bed-view
```

![재질 9종 베이스 컬러 비교](reference/material-sheet.jpg)
