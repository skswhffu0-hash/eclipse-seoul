# 이클립스 서울: 제7경계선

크랙(Crack) 도시 판타지 4부작 **〈이클립스 서울: 제7경계선〉** 세계관 공식 홈페이지.
**https://skswhffu0-hash.github.io/eclipse-seoul/**

- 밤마다 서울 일부 구역에 열리는 이계 균열 **심연 경계(ABYSS LINE)**
- 3년 전 **제0경계 붕괴**와 함께 사라진 **3개의 핵심 코드**
- 다가오는 최종 재앙 **완전 일식(TOTAL ECLIPSE)**
- 세력: 이클립스 / 블랙 미러 / 제로 크라운
- 4부작: 7편 강세아 · 8편 윤채린 · 9편 서하연 · 10편 완전 일식
- 7편 일러스트 **22장**을 미리보기 도감(갤러리)으로 수록

정적 페이지(HTML/CSS/JS)로 GitHub Pages에서 서비스됩니다. 빌드 도구나 프레임워크는 없습니다.

## 파일

| 파일 | 역할 |
| --- | --- |
| `index.html` | 전체 마크업(탭 5개: 세계관·세력·4부작·갤러리·플레이) |
| `style.css` | 디자인 전체 (다크 도시 판타지, 모바일 우선) |
| `gallery-data.js` | **갤러리 데이터** — 작품·이미지 목록은 여기만 고치면 됩니다 |
| `script.js` | 탭 전환, 갤러리 렌더링, 라이트박스, 단축키 복사 |
| `assets/ep07/` | 7편 이미지(WebP, 가로 800px, 총 2.1MB) |
| `tools/build-assets.py` | 크랙 원본 PNG → 웹용 WebP 변환 |
| `tools/build-preview.py` | CSS/JS를 합친 단일 파일 `preview.html` 생성(로컬 확인용, git 제외) |
| `preview.png` | 대표 미리보기 이미지(og:image) |

## 새 편·새 이미지 추가하기

1. **이미지 변환** — 크랙에서 받은 원본을 그 폴더에 두고:

   ```bash
   python3 tools/build-assets.py <원본 media 폴더> assets/ep08 --cover <표지.png>
   ```

   `tools/build-assets.py` 안의 `SLUG` 표에 없는 파일은 건너뛰며 경고를 냅니다.
   새 캐릭터 이름이 나오면 `"윤채린_기본": "chaerin_basic"` 처럼 한 줄 추가하세요.

2. **데이터 추가** — `gallery-data.js`의 배열 끝에 항목 하나를 추가:

   ```js
   {
     id: 'ep08', no: '08', character: '윤채린',
     title: '작품 제목', role: '블랙 미러 정보상',
     status: '공개', url: 'https://crack.wrtn.ai/detail/…',   // URL을 넣으면 '크랙에서 플레이' 링크가 자동 생성
     dir: 'assets/ep08/',
     items: [
       { file: 'chaerin_basic.webp', cap: '윤채린 · 기본', kind: '캐릭터' }
     ]
   }
   ```

   4부작 카드의 썸네일·이미지 수 문구·갤러리 섹션·라이트박스가 모두 이 데이터에서 자동으로 만들어집니다.

3. **배포** — `index.html`의 `?v=` 숫자를 하나 올린 뒤(브라우저 캐시 방지) 커밋·푸시하면 1분 내 반영됩니다.

   ```bash
   git add -A && git commit -m "8편 갤러리 추가" && git push
   ```

## 참고

- 운영: `main` 브랜치 루트를 그대로 서비스합니다(Pages → Deploy from a branch).
- 커밋 작성자는 `skswhffu0-hash <skswhffu0-hash@users.noreply.github.com>`.
- 이미지·인물·단체·사건은 모두 허구이며, 15세 이용가 작품의 소개용 페이지입니다.
