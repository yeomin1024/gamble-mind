# 감옥방 3D 제작 패키지

첨부한 16:9 감옥방 사진 한 장을 기준으로 제작한 Claude Opus 5.5 인계 자료입니다. Blender 4.x에서 `prison-cell-blockout.blend`를 열면 방 구조, 가구와 소품 배치, 재질 연결, 기준 카메라와 조명을 확인할 수 있습니다.

| 파일 | 사용처 |
| --- | --- |
| [CLAUDE_OPUS_5_5.md](CLAUDE_OPUS_5_5.md) | 모델링·재질·조명 제작 순서, Godot 전달 형식, 납품 검수 |
| [설계도 PDF](blueprints/prison-cell-blueprint.pdf) · [PNG](blueprints/prison-cell-blueprint.png) · [SVG](blueprints/prison-cell-blueprint.svg) | 평면도, 서쪽 벽 종단면, 사진 속 주요 물체 위치 |
| [layout.json](layout.json) | 방 치수, 물체 위치와 크기, 철창 개방 각도, 기준 카메라와 광원 설정 |
| [materials.json](materials.json) | PBR 채널, 재질 용도, UV 반복 치수, 데칼 크기 |
| [텍스처](textures/) · [재질 시트](reference/material-sheet.jpg) | 1,024 × 1,024 타일 재질 9종과 알파 데칼 2장 |
| [prison-cell-blockout.blend](prison-cell-blockout.blend) · [구도 미리보기](reference/blockout-preview.jpg) | 편집 가능한 초기 Blender 장면과 고정 카메라 렌더 |
| [이미지 판독 기록](reference/source-notes.md) | 사진에서 확인한 사항과 작업 가정 |

![기준 카메라에서 본 텍스처 적용 블록아웃](reference/blockout-preview.jpg)

모델링 치수와 가려진 면은 사진 비율에 맞춘 추정값입니다. 텍스처는 사진에서 읽은 재질과 색을 바탕으로 직접 생성했습니다. 원본 사진은 Claude에 이 패키지와 함께 첨부합니다. Blender 파일의 이미지 경로는 패키지 폴더 기준 상대 경로이므로 `textures/`를 같이 옮겨야 합니다.

## 재생성

이 디렉터리에서 실행합니다. 텍스처 생성에는 Python, NumPy, Pillow 10.1 이상이 필요합니다. 도면의 PNG와 PDF 변환에는 Inkscape가 필요합니다.

```sh
python tools/build_textures.py
python tools/build_blueprints.py
inkscape blueprints/prison-cell-blueprint.svg --export-filename=blueprints/prison-cell-blueprint.png
inkscape blueprints/prison-cell-blueprint.svg --export-filename=blueprints/prison-cell-blueprint.pdf
blender -b -t 3 --python-exit-code 1 --python tools/build_blockout.py -- --render
```

![재질 9종 베이스 컬러 비교](reference/material-sheet.jpg)
