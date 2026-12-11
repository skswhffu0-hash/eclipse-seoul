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
    status: '공개',
    url: 'https://crack.wrtn.ai/detail/6b1af8b48d31cd772d2dd23f',
    dir: 'assets/ep07/',
    items: [
      { file: 'gangsea_basic.webp',      cap: '강세아 · 기본',     kind: '캐릭터' },
      { file: 'gangsea_battle.webp',     cap: '강세아 · 전투',     kind: '캐릭터' },
      { file: 'gangsea_rampage.webp',    cap: '강세아 · 폭주',     kind: '캐릭터' },
      { file: 'gangsea_resonance.webp',  cap: '강세아 · 공명',     kind: '캐릭터' },
      { file: 'gangsea_smile.webp',      cap: '강세아 · 미소',     kind: '캐릭터' },
      { file: 'gangsea_casual.webp',     cap: '강세아 · 사복',     kind: '캐릭터' },
      { file: 'gangsea_guard.webp',      cap: '강세아 · 경계',     kind: '캐릭터' },
      { file: 'gangsea_wounded.webp',    cap: '강세아 · 부상',     kind: '캐릭터' },
      { file: 'gangsea_training.webp',   cap: '강세아 · 훈련장',   kind: '캐릭터' },
      { file: 'gangsea_office.webp',     cap: '강세아 · 집무실',   kind: '캐릭터' },
      { file: 'gangsea_umbrella.webp',   cap: '강세아 · 우산',     kind: '캐릭터' },
      { file: 'gangsea_overtime.webp',   cap: '강세아 · 야근',     kind: '캐릭터' },
      { file: 'gangsea_ambush.webp',     cap: '강세아 · 기습',     kind: '캐릭터' },
      { file: 'gangsea_resolve.webp',    cap: '강세아 · 결의',     kind: '캐릭터' },
      { file: 'gangsea_rest.webp',       cap: '강세아 · 휴식',     kind: '캐릭터' },
      { file: 'gangsea_fullpower.webp',  cap: '강세아 · 전력전개', kind: '캐릭터' },
      { file: 'gangsea_secret.webp',     cap: '강세아 · 비밀대화', kind: '캐릭터' },
      { file: 'gangsea_walk.webp',       cap: '강세아 · 저녁산책', kind: '캐릭터' },
      { file: 'gangsea_sortie.webp',     cap: '강세아 · 긴급출동', kind: '캐릭터' },
      { file: 'gangsea_sunset.webp',     cap: '강세아 · 해질녘',   kind: '캐릭터' },

      { file: 'bg_seoul_night.webp',        cap: '서울 · 야경',           kind: '배경' },
      { file: 'bg_abyss_line.webp',         cap: '심연 경계 · 균열',      kind: '배경' },
      { file: 'bg_eclipse_hq.webp',         cap: '이클립스 · 본부',       kind: '배경' },
      { file: 'bg_rift_battle.webp',        cap: '전투 · 균열',           kind: '배경' },
      { file: 'bg_blackmarket.webp',        cap: '블랙 미러 · 암시장 골목', kind: '배경' },
      { file: 'bg_cafe.webp',               cap: '카페 · 비밀회합',       kind: '배경' },
      { file: 'bg_relic_clue.webp',         cap: '성물 · 단서',           kind: '배경' },
      { file: 'bg_entity.webp',             cap: '괴이 · 출현',           kind: '배경' },
      { file: 'bg_seoul_bridge.webp',       cap: '서울 · 한강대교',       kind: '배경' },
      { file: 'bg_eclipse_archive.webp',    cap: '이클립스 · 자료실',     kind: '배경' },
      { file: 'bg_subway.webp',             cap: '서울 · 지하철역',       kind: '배경' },
      { file: 'bg_ruins.webp',              cap: '제0경계 · 폐허',        kind: '배경' },
      { file: 'bg_infirmary.webp',          cap: '의무실 · 안정',         kind: '배경' },
      { file: 'bg_hideout.webp',            cap: '비밀 · 아지트',         kind: '배경' },
      { file: 'bg_rooftop.webp',            cap: '서울 · 옥상',           kind: '배경' },
      { file: 'bg_parking.webp',            cap: '지하 · 주차장',         kind: '배경' },
      { file: 'bg_eclipse_total.webp',      cap: '완전 · 일식',           kind: '배경' },
      { file: 'bg_eclipse_lobby.webp',      cap: '이클립스 · 로비',       kind: '배경' },
      { file: 'bg_downtown.webp',           cap: '서울 · 번화가',         kind: '배경' },
      { file: 'bg_auction.webp',            cap: '암시장 · 경매장',       kind: '배경' },
      { file: 'bg_lab_specimen.webp',       cap: '연구실 · 실험체',       kind: '배경' },
      { file: 'bg_car_chase.webp',          cap: '차량 · 추격전',         kind: '배경' },
      { file: 'bg_mega_rift.webp',          cap: '대형 · 균열',           kind: '배경' },
      { file: 'bg_eclipse_boardroom.webp',  cap: '이클립스 · 회의실',     kind: '배경' },
      { file: 'bg_relic_resonance.webp',    cap: '성물 · 공명',           kind: '배경' },
      { file: 'bg_seoul_dawn.webp',         cap: '서울 · 여명',           kind: '배경' }
    ]
  }
  },
  {
    id: 'ep08',
    no: '08',
    character: '윤채린',
    title: '암시장의 위험한 정보상은 내 비밀을 알고 있다',
    role: '블랙 미러 S급 정보상',
    status: '공개',
    url: 'https://crack.wrtn.ai/detail/6b1c4af0d34f9a1a7d1d39fd',
    dir: 'assets/ep08/',
    items: [
      { file: 'chaerin_basic.webp',         cap: '윤채린 · 기본', kind: '캐릭터' },
      { file: 'gangsea_basic.webp',         cap: '강세아 · 기본', kind: '캐릭터' },
      { file: 'gangsea_secret.webp',        cap: '강세아 · 비밀대화', kind: '캐릭터' },
      { file: 'gangsea_battle.webp',        cap: '강세아 · 전투', kind: '캐릭터' },
      { file: 'bg_bm_lounge.webp',          cap: '블랙 미러 · 라운지', kind: '배경' },
      { file: 'bg_bm_auction.webp',         cap: '블랙 미러 · 경매장', kind: '배경' },
      { file: 'bg_bm_server.webp',          cap: '블랙 미러 · 서버실', kind: '배경' },
      { file: 'bg_bm_cipher.webp',          cap: '블랙 미러 · 암호실', kind: '배경' },
      { file: 'bg_classified.webp',         cap: '기밀 · 문서', kind: '배경' },
      { file: 'bg_vault_open.webp',         cap: '금고 · 개방', kind: '배경' },
      { file: 'bg_shadow_bind.webp',        cap: '그림자 · 포박', kind: '배경' },
      { file: 'bg_past_clue.webp',          cap: '과거 · 단서', kind: '배경' },
      { file: 'bg_mask_shard.webp',         cap: '가면 · 파편', kind: '배경' },
      { file: 'bg_quarantine.webp',         cap: '격리 · 복도', kind: '배경' },
      { file: 'bg_sealed_subway.webp',      cap: '봉인 · 지하철', kind: '배경' },
      { file: 'bg_namsan_eclipse.webp',     cap: '남산 · 일식', kind: '배경' },
      { file: 'bg_mega_rift.webp',          cap: '대형 · 균열', kind: '배경' },
      { file: 'bg_entity.webp',             cap: '괴이 · 출현', kind: '배경' },
      { file: 'bg_gangnam_night.webp',      cap: '강남 · 심야', kind: '배경' },
      { file: 'bg_downtown.webp',           cap: '서울 · 번화가', kind: '배경' },
      { file: 'bg_seoul_night.webp',        cap: '서울 · 야경', kind: '배경' },
      { file: 'bg_hideout.webp',            cap: '비밀 · 아지트', kind: '배경' }
    ]
  }
];
