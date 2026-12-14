# 이클립스 서울: 제7경계선

크랙(Crack) 도시 판타지 4부작 **〈이클립스 서울: 제7경계선〉** 세계관 공식 홈페이지.
**https://skswhffu0-hash.github.io/eclipse-seoul/**

- 밤마다 서울 일부 구역에 열리는 이계 균열 **심연 경계(ABYSS LINE)**
- 3년 전 **제0경계 붕괴**와 함께 사라진 **3개의 핵심 코드**
- 다가오는 최종 재앙 **완전 일식(TOTAL ECLIPSE)**
- 세력: 이클립스 / 블랙 미러 / 제로 크라운
- 4부작(완결): 7편 강세아 · 8편 윤채린 · 9편 서하연 · 10편 〈완전 일식의 밤 서울을 구하는 세 개의 열쇠〉(멀티 히로인 완결편)
- 7편·8편 일러스트 **각 200컷**, 9편 **251컷**, 10편 **262컷** — 합 **913컷**을 미리보기 도감(갤러리)으로 수록

정적 페이지(HTML/CSS/JS)로 GitHub Pages에서 서비스됩니다. 빌드 도구나 프레임워크는 없습니다.

## 파일

| 파일 | 역할 |
| --- | --- |
| `index.html` | 전체 마크업(탭 5개: 세계관·세력·4부작·갤러리·플레이) |
| `style.css` | 디자인 전체 (다크 도시 판타지, 모바일 우선) |
| `gallery-data.js` | **갤러리 데이터** — 작품·이미지 목록은 여기만 고치면 됩니다 |
| `script.js` | 탭 전환, 갤러리 렌더링, 라이트박스, 단축키 복사 |
| `assets/ep07/`, `assets/ep08/`, `assets/ep09/`, `assets/ep10/` | 7·8·9·10편 이미지 — `cut-NNN.webp`(긴 변 1200px, 라이트박스용) + `thumbs/`(가로 480px, 그리드용) |
| `tools/build-gallery.py` | 크랙 원본 → `cut-NNN.webp`·썸네일 변환 + `gallery-data.js` 생성 |
| `tools/build-assets.py` | (구) 크랙 원본 PNG → 슬러그 WebP 변환 |
| `tools/build-preview.py` | CSS/JS를 합친 단일 파일 `preview.html` 생성(로컬 확인용, git 제외) |
| `preview.png` | 대표 미리보기 이미지(og:image) |

## 새 편·새 이미지 추가하기

1. **이미지 변환 + 데이터 생성** — 편별로 한 번씩 실행:

   ```bash
   python3 tools/build-gallery.py ep07 --src <원본 폴더> [--src <원본 폴더> ...] \
       [--drop <뺄 파일명,..>] [--override <파일명>=<대체 이미지 경로>,..]
   ```

   - 원본 파일명 `분류_상황`(예: `강세아_경계`)이 그대로 캡션 `강세아 · 경계` 가 됩니다.
   - 화면 순서대로 `assets/epNN/cut-001.webp …` 로 다시 매기고, `thumbs/` 에 그리드용 작은 본을 함께 만듭니다.
   - 검수에서 반려돼 다시 만든 컷은 `--drop <이름> --override <이름>=<새 파일>` 로 최종 통과본을 넣습니다.
   - ep07·ep08·ep09·ep10 을 모두 변환하면 `tools/gallery-items-epNN.json` 을 모아 `gallery-data.js` 를 다시 씁니다.
   - 새 편을 추가할 때는 `tools/build-gallery.py` 의 `META` 에 그 편 항목(id·no·character·title·role·url·dir)을,
     `CHARACTERS`·`BACKGROUND_ORDER` 에 새 분류 이름을 넣으면 됩니다.

   4부작 카드의 썸네일·이미지 수 문구·갤러리 섹션·라이트박스가 모두 이 데이터에서 자동으로 만들어집니다.

2. **배포** — `index.html`의 `?v=` 숫자와 `script.js`의 `IMG_V` 값을 하나 올린 뒤(브라우저 캐시 방지) 커밋·푸시하면 1분 내 반영됩니다.

   ```bash
   git add -A && git commit -m "10편 갤러리 추가" && git push
   ```

## 참고

- 운영: `main` 브랜치 루트를 그대로 서비스합니다(Pages → Deploy from a branch).
- 커밋 작성자는 `skswhffu0-hash <skswhffu0-hash@users.noreply.github.com>`.
- 이미지·인물·단체·사건은 모두 허구이며, 15세 이용가 작품의 소개용 페이지입니다.
