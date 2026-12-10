/* =========================================================
   ECLIPSE SEOUL — 갤러리 데이터
   ---------------------------------------------------------
   · 새 편을 공개할 때: tools/build-assets.py 로 이미지를 변환한 뒤
     아래 배열 끝에 { id:'ep08', ... } 항목을 하나 추가하면 끝입니다.
   · url 에 크랙 작품 주소를 넣으면 4부작 카드와 갤러리에
     '크랙에서 보기' 링크가 자동으로 생깁니다.
   · items 의 kind 는 '캐릭터' 또는 '배경' (라벨 색이 달라집니다).
   ========================================================= */
window.ECLIPSE_GALLERY = [
  {
    id: 'ep07',
    no: '07',
    character: '강세아',
    title: '심연 경계의 냉혈 선배는 밤마다 나를 부른다',
    role: '이클립스 제1전투과 과장',
    status: '공개 예정',
    url: null,
    dir: 'assets/ep07/',
    items: [
      { file: 'gangsea_basic.webp',     cap: '강세아 · 기본',   kind: '캐릭터' },
      { file: 'gangsea_smile.webp',     cap: '강세아 · 미소',   kind: '캐릭터' },
      { file: 'gangsea_casual.webp',    cap: '강세아 · 사복',   kind: '캐릭터' },
      { file: 'gangsea_office.webp',    cap: '강세아 · 집무실', kind: '캐릭터' },
      { file: 'gangsea_training.webp',  cap: '강세아 · 훈련장', kind: '캐릭터' },
      { file: 'gangsea_guard.webp',     cap: '강세아 · 경계',   kind: '캐릭터' },
      { file: 'gangsea_battle.webp',    cap: '강세아 · 참전',   kind: '캐릭터' },
      { file: 'gangsea_rampage.webp',   cap: '강세아 · 폭주',   kind: '캐릭터' },
      { file: 'gangsea_resonance.webp', cap: '강세아 · 공명',   kind: '캐릭터' },
      { file: 'gangsea_wounded.webp',   cap: '강세아 · 부상',   kind: '캐릭터' },

      { file: 'bg_seoul_night.webp',      cap: '서울 · 야경',            kind: '배경' },
      { file: 'bg_subway.webp',           cap: '서울 · 지하철역',        kind: '배경' },
      { file: 'bg_seoul_bridge.webp',     cap: '서울 · 한강대교',        kind: '배경' },
      { file: 'bg_abyss_line.webp',       cap: '심연 경계 · 균열',       kind: '배경' },
      { file: 'bg_rift_battle.webp',      cap: '전투 · 균열',            kind: '배경' },
      { file: 'bg_entity.webp',           cap: '괴이 · 출현',            kind: '배경' },
      { file: 'bg_eclipse_hq.webp',       cap: '이클립스 · 본부',        kind: '배경' },
      { file: 'bg_eclipse_archive.webp',  cap: '이클립스 · 자료실',      kind: '배경' },
      { file: 'bg_blackmarket.webp',      cap: '블랙 미러 · 암시장 골목', kind: '배경' },
      { file: 'bg_cafe.webp',             cap: '카페 · 비밀회합',        kind: '배경' },
      { file: 'bg_relic_clue.webp',       cap: '성물 · 단서',            kind: '배경' },
      { file: 'bg_ruins.webp',            cap: '제0경계 · 폐허',         kind: '배경' }
    ]
  }
];
