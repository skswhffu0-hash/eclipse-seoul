/*!
 * 2027 정미년(丁未) 신년운세 만세력 — core logic + UI
 * - 사주팔자: 24절기(한국천문연구원 KST 값, lunar.js 절기표 +1시간 보정) 기준 연·월주,
 *             lunar.js 팔자로 일·시주(23시 야자시 규칙 적용)
 * - 음양력 변환: korean-lunar-calendar (KARI 기준, 1000~2050년)
 * - 자미두수: 음력 생일·시지 기반 12궁·14정성·오행국·사화
 */
(function (global) {
  'use strict';

  /* ============================================================
   * 1. 기본 테이블
   * ============================================================ */
  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]; // 0목 1화 2토 3금 4수
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var EL_NAMES = ['목', '화', '토', '금', '수'];
  var EL_HANJA = ['木', '火', '土', '金', '水'];
  var EL_LUCK_COLOR = ['청록·초록', '빨강·자주', '노랑·베이지', '흰색·금색', '검정·파랑'];
  var EL_LUCK_DIR = ['동쪽', '남쪽', '중앙(남서·북동)', '서쪽', '북쪽'];
  var EL_CHARM = ['목부적', '화부적', '토부적', '금부적', '수부적'];
  var EL_HELP = ['배움·성장·인연의 씨앗(목)', '표현·열정·재능(화)', '안정·신뢰·중재(토)', '결단·의리·결실(금)', '지혜·유연·흐름(수)'];

  var SS_NAMES = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var SS_GROUPS = [
    { name: '비겁', idx: [0, 1] }, { name: '식상', idx: [2, 3] }, { name: '재성', idx: [4, 5] },
    { name: '관성', idx: [6, 7] }, { name: '인성', idx: [8, 9] }
  ];
  var SS_MEAN = {
    '비견': '자존심·독립·동료', '겁재': '경쟁·추진·지출', '식신': '표현·복·여유', '상관': '재능·변화·말',
    '편재': '활동·뜻밖의 재물', '정재': '안정된 수입·성실', '편관': '도전·압박·승진', '정관': '명예·시험·조직',
    '편인': '직관·학문·이동', '정인': '귀인·학업·안정'
  };

  // 지장간 (본기→중기→여기)
  var HIDDEN = {
    '子': ['癸'], '丑': ['己', '癸', '辛'], '寅': ['甲', '丙', '戊'], '卯': ['乙'],
    '辰': ['戊', '乙', '癸'], '巳': ['丙', '戊', '庚'], '午': ['丁', '己'], '未': ['己', '丁', '乙'],
    '申': ['庚', '壬', '戊'], '酉': ['辛'], '戌': ['戊', '辛', '丁'], '亥': ['壬', '甲']
  };

  var DAY_MASTER_DESC = {
    '甲': '큰 나무 — 리더십·성장·곧은 성격, 위로 뻗는 기운',
    '乙': '풀과 꽃 — 유연함·적응력·부드러운 끈기',
    '丙': '태양 — 열정·표현력·밝고 넓은 마음',
    '丁': '촛불·별빛 — 섬세함·내면의 열정·집중력',
    '戊': '큰 산 — 안정·신뢰·포용력',
    '己': '밭흙 — 현실감각·알뜰함·중재력',
    '庚': '강철 — 결단력·의리·추진력',
    '辛': '보석 — 섬세한 감각·자존심·완성도',
    '壬': '바다 — 포부·지혜·유연한 흐름',
    '癸': '비와 이슬 — 감수성·직관·조용한 지혜'
  };

  var NAYIN_ELEM = [3, 1, 0, 2, 3, 1, 4, 2, 3, 0, 4, 2, 1, 0, 4, 3, 1, 0, 2, 3, 1, 4, 2, 3, 0, 4, 2, 1, 0, 4];
  var NAYIN_NAMES = ['해중금', '노중화', '대림목', '노방토', '검봉금', '산두화', '간하수', '성두토', '백랍금', '양류목',
    '천중수', '옥상토', '벽력화', '송백목', '장류수', '사중금', '산하화', '평지목', '벽상토', '금박금',
    '복등화', '천하수', '대역토', '차천금', '상자목', '대계수', '사중토', '천상화', '석류목', '대해수'];

  var JIE_NAME_MAP = {
    '小寒': { ko: '소한', branch: 1 }, '立春': { ko: '입춘', branch: 2 }, '惊蛰': { ko: '경칩', branch: 3 },
    '清明': { ko: '청명', branch: 4 }, '立夏': { ko: '입하', branch: 5 }, '芒种': { ko: '망종', branch: 6 },
    '小暑': { ko: '소서', branch: 7 }, '立秋': { ko: '입추', branch: 8 }, '白露': { ko: '백로', branch: 9 },
    '寒露': { ko: '한로', branch: 10 }, '立冬': { ko: '입동', branch: 11 }, '大雪': { ko: '대설', branch: 0 },
    'DA_XUE': { ko: '대설', branch: 0 }, 'XIAO_HAN': { ko: '소한', branch: 1 }
  };

  /* ============================================================
   * 2. 유틸
   * ============================================================ */
  function mod(n, m) { return ((n % m) + m) % m; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function elColorClass(el) { return ['el-mok', 'el-hwa', 'el-to', 'el-geum', 'el-su'][el]; }

  function shiShenIndex(dayGan, otherGan) {
    var de = STEM_EL[dayGan], oe = STEM_EL[otherGan];
    var same = (dayGan % 2) === (otherGan % 2);
    if (oe === de) return same ? 0 : 1;
    if (oe === (de + 1) % 5) return same ? 2 : 3;
    if (oe === (de + 2) % 5) return same ? 4 : 5;
    if (oe === (de + 3) % 5) return same ? 6 : 7;
    return same ? 8 : 9;
  }
  function shiShenName(dayGan, otherGan) { return SS_NAMES[shiShenIndex(dayGan, otherGan)]; }

  function ganzhiIdx(gan, zhi) { // 0~59
    for (var i = 0; i < 60; i++) { if (i % 10 === gan && i % 12 === zhi) return i; }
    return -1;
  }
  function nayinOf(gan, zhi) {
    var i = ganzhiIdx(gan, zhi);
    var p = Math.floor(i / 2);
    return { elem: NAYIN_ELEM[p], name: NAYIN_NAMES[p] };
  }

  /* ============================================================
   * 3. 24절기 (KST) — lunar.js 절기표는 북경시간(UTC+8) 기준이므로 +1시간 보정
   * ============================================================ */
  var _jieCache = {};
  function getJieListForYear(y) {
    if (_jieCache[y]) return _jieCache[y];
    var tab = Solar.fromYmd(y, 6, 15).getLunar().getJieQiTable();
    var list = [];
    for (var k in tab) {
      var def = JIE_NAME_MAP[k];
      if (!def) continue;
      var s = tab[k];
      var ms = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) + 3600 * 1000;
      var dt = new Date(ms);
      list.push({
        ko: def.ko, branch: def.branch, ms: ms,
        y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(),
        hh: dt.getUTCHours(), mm: dt.getUTCMinutes()
      });
    }
    list.sort(function (a, b) { return a.ms - b.ms; });
    _jieCache[y] = list;
    return list;
  }

  function findPrevJie(y, m, d, hh, mi) {
    var birthMs = Date.UTC(y, m - 1, d, hh, mi, 0);
    var list = getJieListForYear(y);
    var prev = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].ms <= birthMs) prev = list[i]; else break;
    }
    if (!prev) {
      var l2 = getJieListForYear(y - 1);
      for (var j = 0; j < l2.length; j++) { if (l2[j].ms <= birthMs) prev = l2[j]; }
    }
    return prev;
  }

  function getLichunKST(y) {
    var list = getJieListForYear(y);
    for (var i = 0; i < list.length; i++) {
      if (list[i].ko === '입춘' && list[i].y === y) return list[i];
    }
    return null;
  }

  function calcYearMonthPillar(y, m, d, hh, mi) {
    var birthMs = Date.UTC(y, m - 1, d, hh, mi, 0);
    var prev = findPrevJie(y, m, d, hh, mi);
    var lc = getLichunKST(y);
    var sy = (lc && birthMs >= lc.ms) ? y : y - 1;
    var yg = mod(sy - 4, 10), yz = mod(sy - 4, 12);
    var mz = prev.branch;
    var base = ((yg % 5) * 2 + 2) % 10; // 五虎遁: 寅宫 천간
    var mg = (base + mod(mz - 2, 12)) % 10;
    return { yearGan: yg, yearZhi: yz, monthGan: mg, monthZhi: mz, prevJie: prev, solarYearOfPillar: sy };
  }

  function formatJie(j) {
    return j.m + '/' + j.d + ' ' + pad2(j.hh) + ':' + pad2(j.mm);
  }

  /* ============================================================
   * 4. 신살(귀인·살) 테이블
   * ============================================================ */
  var CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  var TAEGEUK = [[0, 6], [0, 6], [3, 9], [3, 9], [4, 10, 1, 7], [4, 10, 1, 7], [2, 11], [2, 11], [5, 8], [5, 8]];
  var MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var GEUMYEO = [4, 5, 7, 8, 7, 8, 10, 11, 1, 2];
  var HONGYEOM = [6, 8, 2, 7, 4, 4, 10, 9, 0, 8];
  var YANGIN = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11];
  var DOHWA = [3, 9, 6, 0];      // 寅午戌 / 申子辰 / 巳酉丑 / 亥卯未
  var YEOKMA = [8, 2, 11, 5];
  var HWAGAE = [10, 4, 1, 7];
  var JANGSEONG = [6, 0, 9, 3];
  var GYEOP = [11, 5, 2, 8];
  var CHEONDEOK = { 2: '丁', 3: '申', 4: '壬', 5: '辛', 6: '亥', 7: '甲', 8: '癸', 9: '寅', 10: '丙', 11: '乙', 0: '巳', 1: '庚' };
  var WOLDEOK = ['丙', '壬', '甲', '庚']; // by samhap group
  var WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
  var GWEGANG = ['庚辰', '庚戌', '壬辰', '戊戌'];
  var BAEKHO = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑'];
  var PILLAR_B_LABEL = ['년지', '월지', '일지', '시지'];
  var PILLAR_S_LABEL = ['년간', '월간', '일간', '시간'];

  function samhapGroup(b) {
    if (b === 2 || b === 6 || b === 10) return 0; // 寅午戌
    if (b === 8 || b === 0 || b === 4) return 1;  // 申子辰
    if (b === 5 || b === 9 || b === 1) return 2;  // 巳酉丑
    return 3;                                      // 亥卯未
  }
  function sameSet(arr, v) { return arr.indexOf(v) >= 0; }
  function pairIn(pairs, a, b) {
    for (var i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][0] === b && pairs[i][1] === a)) return true;
    }
    return false;
  }

  /* ============================================================
   * 5. 자미두수
   * ============================================================ */
  var PALACE_NAMES = ['명궁', '형제궁', '부처궁', '자녀궁', '재백궁', '질액궁', '천이궁', '노복궁', '관록궁', '전택궁', '복덕궁', '부모궁'];
  var PALACE_MEAN = {
    '명궁': '타고난 기질·성격·인생의 중심', '형제궁': '형제·동료·가까운 벗',
    '부처궁': '연애·배우자·인연(배우자궁)', '자녀궁': '자녀·애정 표현·학생',
    '재백궁': '재물을 모으는 방식·수입', '질액궁': '건강·습관·체질',
    '천이궁': '이동·사회성·대외 활동', '노복궁': '인간관계·조력자·아랫사람',
    '관록궁': '직업·일·시험·사회적 성취', '전택궁': '부동산·가정·거주지',
    '복덕궁': '정신세계·덕·취미·노후', '부모궁': '부모·윗사람·문서'
  };
  var STAR_KO = {
    '紫微': '자미', '天機': '천기', '太陽': '태양', '武曲': '무곡', '天同': '천동', '廉貞': '염정',
    '天府': '천부', '太陰': '태음', '貪狼': '탐랑', '巨門': '거문', '天相': '천상', '天梁': '천량',
    '七殺': '칠살', '破軍': '파군', '文昌': '문창', '文曲': '문곡', '左輔': '좌보', '右弼': '우필'
  };
  var STAR_MEAN = {
    '자미': '제왕의 별 — 리더십·중심·자존심', '천기': '지혜·전략·생각이 많고 유연함',
    '태양': '활력·명예·봉사·남성적 기운', '무곡': '재물·실행력·결단·고집',
    '천동': '복·여유·사교·감성', '염정': '매력·열정·예술·자존심',
    '천부': '재고·안정·보수·포용', '태음': '감성·재물·미모·내면',
    '탐랑': '욕망·매력·연애·사교', '거문': '언변·연구·비밀·의심',
    '천상': '인정·조력·중재·공명정대', '천량': '지혜·보호·노련·종교성',
    '칠살': '결단·돌파·카리스마·모험', '파군': '변화·개혁·파격·소모'
  };
  var STARS_14 = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍'];
  var SIHUA = [
    ['廉貞', '破軍', '武曲', '太陽'], ['天機', '天梁', '紫微', '太陰'], ['天同', '天機', '文昌', '廉貞'],
    ['太陰', '天同', '天機', '巨門'], ['貪狼', '太陰', '右弼', '天機'], ['武曲', '貪狼', '天梁', '文曲'],
    ['太陽', '武曲', '太陰', '天同'], ['巨門', '太陽', '文曲', '文昌'], ['天梁', '紫微', '左輔', '武曲'],
    ['破軍', '巨門', '太陰', '貪狼']
  ];
  var SIHUA_NAMES = ['화록', '화권', '화과', '화기'];
  var WUHU_BASE = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0];
  var JU_MAP = [3, 6, 5, 4, 2]; // 목3 화6 토5 금4 수2
  var JU_NAMES = { 2: '수2국', 3: '목3국', 4: '금4국', 5: '토5국', 6: '화6국' };

  function calcZiwei(solarY, solarM, solarD, hour, timeUnknown) {
    var kc = new KoreanLunarCalendar();
    if (!kc.setSolarDate(solarY, solarM, solarD)) return null;
    var lun = kc.getLunarCalendar();
    var ly = lun.year, lm = lun.month, ld = lun.day, leap = !!lun.intercalation;
    var hh = timeUnknown ? 0 : hour;
    var hz = Math.floor(((hh + 1) % 24) / 2);
    if (!timeUnknown && hour === 23) {
      var next = new Date(Date.UTC(solarY, solarM - 1, solarD) + 86400000);
      var k2 = new KoreanLunarCalendar();
      k2.setSolarDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
      var l2 = k2.getLunarCalendar();
      ld = l2.day;
      hz = 0;
    }
    var yg = mod(ly - 4, 10), yz = mod(ly - 4, 12);
    var ming = mod(2 + (lm - 1) - hz, 12);
    var shen = mod(2 + (lm - 1) + hz, 12);
    var palaceNameAt = {};
    for (var i = 0; i < 12; i++) palaceNameAt[mod(ming - i, 12)] = PALACE_NAMES[i];
    var base = WUHU_BASE[yg];
    function gongGan(b) { return (base + mod(b - 2, 12)) % 10; }
    var mingGan = gongGan(ming);
    var ny = nayinOf(mingGan, ming);
    var juNum = JU_MAP[ny.elem];
    var juName = JU_NAMES[juNum];
    var borrow = mod(juNum - (ld % juNum), juNum);
    var q = (ld + borrow) / juNum;
    var pos = (q - 1) + (borrow % 2 === 0 ? borrow : -borrow);
    var zw = mod(pos + 2, 12);
    var tf = mod(4 - zw, 12);
    var starAt = {};
    starAt['紫微'] = zw; starAt['天機'] = mod(zw - 1, 12); starAt['太陽'] = mod(zw - 3, 12);
    starAt['武曲'] = mod(zw - 4, 12); starAt['天同'] = mod(zw - 5, 12); starAt['廉貞'] = mod(zw - 8, 12);
    starAt['天府'] = tf; starAt['太陰'] = mod(tf + 1, 12); starAt['貪狼'] = mod(tf + 2, 12);
    starAt['巨門'] = mod(tf + 3, 12); starAt['天相'] = mod(tf + 4, 12); starAt['天梁'] = mod(tf + 5, 12);
    starAt['七殺'] = mod(tf + 6, 12); starAt['破軍'] = mod(tf + 10, 12);

    var palaces = [];
    for (var b = 0; b < 12; b++) {
      var st = [];
      for (var s = 0; s < STARS_14.length; s++) { if (starAt[STARS_14[s]] === b) st.push(STAR_KO[STARS_14[s]]); }
      palaces.push({
        branch: b, gan: gongGan(b), palace: palaceNameAt[b], stars: st,
        isKey: (palaceNameAt[b] === '명궁' || palaceNameAt[b] === '부처궁' || palaceNameAt[b] === '재백궁' || palaceNameAt[b] === '관록궁')
      });
    }
    function sihuaOfYear(stemIdx) {
      return SIHUA[stemIdx].map(function (star, j) {
        var bIdx = (starAt[star] != null) ? starAt[star] : null;
        return { star: star, ko: STAR_KO[star], type: SIHUA_NAMES[j], branch: bIdx, palace: bIdx != null ? palaceNameAt[bIdx] : null };
      });
    }
    function keyPalace(name) {
      for (var p = 0; p < 12; p++) if (palaces[p].palace === name) return palaces[p];
      return null;
    }
    return {
      lunarYear: ly, lunarMonth: lm, lunarDay: ld, leap: leap, hourZhi: hz, hourUnknown: !!timeUnknown,
      yearGan: yg, yearZhi: yz, ming: ming, shen: shen, juNum: juNum, juName: juName, nayinName: ny.name,
      ziweiBranch: zw, tianfuBranch: tf, starAt: starAt, palaces: palaces,
      key: { '명궁': keyPalace('명궁'), '부처궁': keyPalace('부처궁'), '재백궁': keyPalace('재백궁'), '관록궁': keyPalace('관록궁') },
      sihuaBirth: sihuaOfYear(yg), sihua2027: sihuaOfYear(3)
    };
  }

  /* ============================================================
   * 6. 신살 계산
   * ============================================================ */
  function calcSinsal(pillars) {
    var pArr = [pillars.year, pillars.month, pillars.day];
    if (pillars.hour) pArr.push(pillars.hour);
    var branches = pArr.map(function (p) { return p.zhi; });
    var stems = pArr.map(function (p) { return p.gan; });
    var yb = pillars.year.zhi, db = pillars.day.zhi, dg = pillars.day.gan, yg = pillars.year.gan, mb = pillars.month.zhi;
    var guijin = [], sal = [], notes = [];
    function findBranches(target) {
      var out = [];
      for (var i = 0; i < branches.length; i++) if (branches[i] === target) out.push(PILLAR_B_LABEL[i]);
      return out;
    }
    function addG(name, targets, desc) {
      var found = [], where = [];
      for (var t = 0; t < targets.length; t++) {
        var f = findBranches(targets[t]);
        if (f.length) { found.push(BRANCHES[targets[t]]); where = where.concat(f); }
      }
      if (where.length) guijin.push({ name: name, where: where, chars: found, desc: desc });
    }
    function addS(name, targets, desc, kind) {
      var found = [], where = [];
      for (var t = 0; t < targets.length; t++) {
        var f = findBranches(targets[t]);
        if (f.length) { found.push(BRANCHES[targets[t]]); where = where.concat(f); }
      }
      if (where.length) sal.push({ name: name, where: where, chars: found, desc: desc, kind: kind || '주의' });
    }
    // 귀인 (일간 기준)
    addG('천을귀인', CHEONEUL[dg], '가장 큰 귀인 — 어려울 때 손 내미는 은인·조력자');
    addG('태극귀인', TAEGEUK[yg], '타고난 복과 총명 — 조상·문서의 덕');
    addG('문창귀인', [MUNCHANG[dg]], '학문·시험·창작 재능');
    addG('금여', [GEUMYEO[dg]], '부귀·재물·배우자 복');
    // 천덕/월덕 (월지 기준): 천간·지지에 있으면
    (function () {
      var cd = CHEONDEOK[mb], wd = WOLDEOK[samhapGroup(mb)];
      var cdIdx = STEMS.indexOf(cd), wdIdx = STEMS.indexOf(wd);
      var cdHits = [], wdHits = [];
      if (cdIdx >= 0) { for (var i = 0; i < stems.length; i++) if (stems[i] === cdIdx) cdHits.push(PILLAR_S_LABEL[i]); }
      if (cdIdx >= 0) { for (var j = 0; j < branches.length; j++) if (branches[j] === cdIdx) cdHits.push(PILLAR_B_LABEL[j]); }
      if (cdHits.length) guijin.push({ name: '천덕귀인', where: cdHits, chars: [cd], desc: '하늘의 덕 — 위기에서 보호·덕망' });
      for (var k = 0; k < stems.length; k++) if (stems[k] === wdIdx) wdHits.push(PILLAR_S_LABEL[k]);
      if (wdHits.length) guijin.push({ name: '월덕귀인', where: wdHits, chars: [wd], desc: '달의 덕 — 인덕·평안·도움' });
    })();

    // 삼합 기반 살 (년지·일지 기준)
    function samhapSal(name, table, desc, kind) {
      var targets = [], where = [];
      [yb, db].forEach(function (ref) {
        var t = table[samhapGroup(ref)];
        if (targets.indexOf(t) < 0) targets.push(t);
      });
      for (var t2 = 0; t2 < targets.length; t2++) {
        var f = findBranches(targets[t2]);
        if (f.length) where = where.concat(f);
      }
      if (where.length) {
        where = where.filter(function (v, idx, a) { return a.indexOf(v) === idx; });
        sal.push({ name: name, where: where, chars: targets.map(function (t3) { return BRANCHES[t3]; }), desc: desc, kind: kind || '주의' });
      }
    }
    samhapSal('도화살', DOHWA, '매력·인기 — 이성에게 끌리는 힘(유혹사주 핵심)', '매력');
    samhapSal('역마살', YEOKMA, '이동·변화·해외 — 떠돌고 옮기는 기운', '주의');
    samhapSal('화개살', HWAGAE, '예술·종교·고독 — 몰입과 영감의 별', '매력');
    samhapSal('장성살', JANGSEONG, '리더십·카리스마 — 중심에 서는 힘', '길');
    samhapSal('겁살', GYEOP, '갑작스러운 시련 — 지출·사고 주의', '주의');

    // 일간 기준 살
    (function () {
      var hy = findBranches(HONGYEOM[dg]);
      if (hy.length) sal.push({ name: '홍염살', where: hy, chars: [BRANCHES[HONGYEOM[dg]]], desc: '치명적 매력·연애 — 도화살과 함께 유혹사주 핵심', kind: '매력' });
      var yi = findBranches(YANGIN[dg]);
      if (yi.length) sal.push({ name: '양인살', where: yi, chars: [BRANCHES[YANGIN[dg]]], desc: '강한 추진력·칼날 — 결단력이자 조심할 살', kind: '주의' });
    })();
    // 일주 기준 괴강·백호
    var dayGZ = STEMS[pillars.day.gan] + BRANCHES[pillars.day.zhi];
    var yearGZ = STEMS[pillars.year.gan] + BRANCHES[pillars.year.zhi];
    if (GWEGANG.indexOf(dayGZ) >= 0) sal.push({ name: '괴강살', where: ['일주'], chars: [dayGZ], desc: '강인한 기운·고집·카리스마', kind: '주의' });
    if (BAEKHO.indexOf(dayGZ) >= 0) sal.push({ name: '백호살', where: ['일주'], chars: [dayGZ], desc: '강렬한 기운 — 사고·수술 주의, 액막이 개운', kind: '주의' });
    if (BAEKHO.indexOf(yearGZ) >= 0 && BAEKHO.indexOf(dayGZ) < 0) sal.push({ name: '백호살', where: ['년주'], chars: [yearGZ], desc: '강렬한 기운 — 사고·수술 주의, 액막이 개운', kind: '주의' });

    // 원진 (년지·일지 기준)
    var wj = [];
    [yb, db].forEach(function (ref, refIdx) {
      for (var i = 0; i < branches.length; i++) {
        var lbl = PILLAR_B_LABEL[i];
        if (lbl === (refIdx === 0 ? '년지' : '일지')) continue;
        if (pairIn(WONJIN, ref, branches[i])) {
          var txt = BRANCHES[ref] + '-' + BRANCHES[branches[i]] + '(' + (refIdx === 0 ? '년지' : '일지') + '↔' + lbl + ')';
          if (wj.indexOf(txt) < 0) wj.push(txt);
        }
      }
    });
    if (wj.length) sal.push({ name: '원진살', where: wj, chars: [], desc: '서로 끌리지만 부딪히는 인연 — 관계 조율 주의', kind: '주의' });

    // 2027 정미년 삼재: 해묘미(돼지·토끼·양) 띠 = 날삼재
    var samjae = [11, 3, 7].indexOf(yb) >= 0;
    notes.push({
      name: '2027 정미년 삼재 띠',
      text: '돼지(亥)·토끼(卯)·양(未) 띠 = 날삼재(마지막 해). 2027 입춘(2/4 10:46)부터 적용.',
      hit: samjae
    });
    return { guijin: guijin, sal: sal, notes: notes, samjae: samjae };
  }

  /* ============================================================
   * 7. 신강약 · 용신/기신 간이 힌트
   * ============================================================ */
  function calcYongsin(pillars) {
    var dayGan = pillars.day.gan, de = STEM_EL[dayGan];
    var supportEls = [de, (de + 4) % 5]; // 비겁, 인성(생아)
    var drainEls = [(de + 1) % 5, (de + 2) % 5, (de + 3) % 5]; // 식상, 재성, 관성
    var w = [0, 0, 0, 0, 0];
    var specs = [
      { p: pillars.year, sw: 1.0, bw: 1.0 }, { p: pillars.month, sw: 1.2, bw: 2.0 },
      { p: pillars.day, sw: 1.5, bw: 1.2 }
    ];
    if (pillars.hour) specs.push({ p: pillars.hour, sw: 1.0, bw: 1.0 });
    specs.forEach(function (s) {
      w[STEM_EL[s.p.gan]] += s.sw;
      w[BRANCH_EL[s.p.zhi]] += s.bw;
    });
    var total = w[0] + w[1] + w[2] + w[3] + w[4];
    var supportW = w[supportEls[0]] + w[supportEls[1]];
    var ratio = supportW / total;
    var strength, strengthKey;
    if (ratio >= 0.58) { strength = '신강'; strengthKey = 'strong'; }
    else if (ratio >= 0.48) { strength = '중화~신강'; strengthKey = 'mid-strong'; }
    else if (ratio >= 0.38) { strength = '중화~신약'; strengthKey = 'mid-weak'; }
    else { strength = '신약'; strengthKey = 'weak'; }

    function minOf(arr) {
      var best = arr[0];
      for (var i = 1; i < arr.length; i++) if (w[arr[i]] < w[best]) best = arr[i];
      return best;
    }
    function maxOf(arr) {
      var best = arr[0];
      for (var i = 1; i < arr.length; i++) if (w[arr[i]] > w[best]) best = arr[i];
      return best;
    }
    var yong, hui, gi;
    if (strengthKey === 'strong' || strengthKey === 'mid-strong') {
      yong = minOf(drainEls);
      var rest = drainEls.filter(function (x) { return x !== yong; });
      hui = minOf(rest);
      gi = maxOf(supportEls);
    } else if (strengthKey === 'weak' || strengthKey === 'mid-weak') {
      yong = (w[supportEls[1]] <= w[supportEls[0]]) ? supportEls[1] : supportEls[0];
      hui = (yong === supportEls[1]) ? supportEls[0] : supportEls[1];
      gi = maxOf(drainEls);
    } else {
      var all = [0, 1, 2, 3, 4];
      yong = minOf(all);
      var rest2 = all.filter(function (x) { return x !== yong; });
      hui = minOf(rest2);
      gi = maxOf(all);
    }
    function roleOf(el) {
      if (el === de) return '비겁';
      if (el === (de + 4) % 5) return '인성';
      if (el === (de + 1) % 5) return '식상';
      if (el === (de + 2) % 5) return '재성';
      return '관성';
    }
    function share(el) { return Math.round(w[el] / total * 100); }
    return {
      ratio: Math.round(ratio * 100), strength: strength, strengthKey: strengthKey,
      yong: yong, hui: hui, gi: gi,
      yongRole: roleOf(yong), huiRole: roleOf(hui), giRole: roleOf(gi),
      shares: w.map(function (x) { return Math.round(x / total * 100); })
    };
  }

  /* ============================================================
   * 8. 2027 정미년 세운
   * ============================================================ */
  var SEUN = { year: 2027, gan: 3, zhi: 7, label: '정미(丁未)' };
  var SEUN_STEM_REL = {
    8: { type: '합', text: '丁壬 합(천간합·木) — 인연·계약·협력의 합' },
    9: { type: '충', text: '丁癸 충(천간충) — 생각·관계의 부딪침, 말조심' },
    3: { type: '병존', text: '丁丁 병존(비화) — 같은 기운이 겹쳐 열정이 배가' }
  };
  var SEUN_BRANCH_REL = {
    6: [{ type: '합', text: '午未 육합(合·土) — 사람·인연과의 결속, 합의' }],
    1: [{ type: '충', text: '丑未 충(沖) — 변화·이동·일의 재편' }, { type: '형', text: '丑未 형(刑) — 신경전·마찰, 조율 필요' }],
    10: [{ type: '형', text: '未戌 형(刑) — 구설·신경 소모' }, { type: '파', text: '未戌 파(破) — 계획 변경·약속 차질 주의' }],
    0: [{ type: '해', text: '子未 해(害) — 오해·배신감·건강 주의' }, { type: '원진', text: '子未 원진 — 끌림과 부딪힘이 공존' }],
    3: [{ type: '반합', text: '亥卯未 삼합 반합(木局) — 배움·성장·인연의 씨앗' }],
    11: [{ type: '반합', text: '亥卯未 삼합 반합(木局) — 배움·성장·인연의 씨앗' }],
    7: [{ type: '병존', text: '未未 병존(복음) — 같은 기운이 겹쳐 토(土) 기운 강화' }]
  };
  var SS_YEAR_HINT = {
    '비견': '자존심·동료·독립 — 내 편이 생기지만 경쟁도 함께', '겁재': '경쟁·지출·형제 — 재물 관리 주의',
    '식신': '표현·복·여유 — 새로운 시작과 즐거운 일', '상관': '재능·변화·말 — 도전·이직에 유리, 말조심',
    '편재': '활동·뜻밖의 재물 — 투자·부업 기회, 큰 지출 주의', '정재': '안정된 수입·성실 — 꾸준한 재물, 계약·결혼',
    '편관': '도전·압박·책임 — 성장과 승진의 기운', '정관': '명예·시험·승진 — 조직·자격증·결혼에 길',
    '편인': '직관·학문·이동 — 공부·자격·변화의 기운', '정인': '귀인·학업·안정 — 배움과 문서의 운'
  };

  function calcSeun(pillars) {
    var dg = pillars.day.gan;
    var ssGan = shiShenName(dg, 3);        // 丁
    var ssZhi = shiShenName(dg, 5);        // 未 본기 己
    var pArr = [pillars.year, pillars.month, pillars.day];
    if (pillars.hour) pArr.push(pillars.hour);
    var stemRels = [], branchRels = [];
    pArr.forEach(function (p, i) {
      var sr = SEUN_STEM_REL[p.gan];
      if (sr) stemRels.push({ where: PILLAR_S_LABEL[i], char: STEMS[p.gan], type: sr.type, text: sr.text });
      var br = SEUN_BRANCH_REL[p.zhi];
      if (br) br.forEach(function (x) { branchRels.push({ where: PILLAR_B_LABEL[i], char: BRANCHES[p.zhi], type: x.type, text: x.text }); });
    });
    var samjae = [11, 3, 7].indexOf(pillars.year.zhi) >= 0;
    return {
      year: 2027, gan: 3, zhi: 7, ssGan: ssGan, ssZhi: ssZhi,
      hintGan: SS_YEAR_HINT[ssGan], hintZhi: SS_YEAR_HINT[ssZhi],
      stemRels: stemRels, branchRels: branchRels, samjae: samjae
    };
  }

  /* ============================================================
   * 9. 오늘 일진 & 2027 12개월 월간지
   * ============================================================ */
  function getTodayIljin() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    var kc = new KoreanLunarCalendar();
    kc.setSolarDate(y, m, d);
    var gz = kc.getChineseGapja().day.replace('日', '');
    var gi = STEMS.indexOf(gz[0]), zi = BRANCHES.indexOf(gz[1]);
    return { date: y + '-' + pad2(m) + '-' + pad2(d), gan: gi, zhi: zi, gz: gz };
  }

  function get2027Months() {
    var list = getJieListForYear(2027).filter(function (j) { return j.y === 2027; });
    var list2028 = getJieListForYear(2028).filter(function (j) { return j.y === 2028; });
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var j = list[i];
      var next = (i + 1 < list.length) ? list[i + 1] : list2028[0];
      var mStart = j.m;
      var ec = Solar.fromYmdHms(2027, mStart, Math.min(j.d + 5, 28), 12, 0, 0).getLunar().getEightChar();
      out.push({
        month: mStart, jie: j.ko, gz: ec.getMonth(), start: formatJie(j), end: formatJie(next),
        startMs: j.ms, endMs: next.ms
      });
    }
    return out;
  }

  /* ============================================================
   * 10. 사주 계산 메인
   * ============================================================ */
  function mkPillar(gan, zhi) {
    return {
      gan: gan, zhi: zhi, gz: STEMS[gan] + BRANCHES[zhi],
      ganKo: STEMS_KO[gan], zhiKo: BRANCHES_KO[zhi],
      ganEl: STEM_EL[gan], zhiEl: BRANCH_EL[zhi],
      animal: ANIMALS[zhi]
    };
  }

  function calcChart(input) {
    var cal = input.calendar === 'lunar' ? 'lunar' : 'solar';
    var sy, sm, sd, lunarInfo;
    if (cal === 'lunar') {
      var kc = new KoreanLunarCalendar();
      if (!kc.setLunarDate(input.y, input.m, input.d, !!input.leap)) {
        throw new Error('존재하지 않는 음력 날짜예요. (윤달·날짜를 확인해 주세요)');
      }
      var sol = kc.getSolarCalendar();
      sy = sol.year; sm = sol.month; sd = sol.day;
      lunarInfo = { year: input.y, month: input.m, day: input.d, intercalation: !!input.leap };
    } else {
      var k2 = new KoreanLunarCalendar();
      if (!k2.setSolarDate(input.y, input.m, input.d)) throw new Error('날짜를 확인해 주세요. (1000~2050년 지원)');
      var lun = k2.getLunarCalendar();
      sy = input.y; sm = input.m; sd = input.d;
      lunarInfo = { year: lun.year, month: lun.month, day: lun.day, intercalation: !!lun.intercalation };
    }
    var timeUnknown = (input.hour == null || input.hour === '' || isNaN(input.hour));
    var hour = timeUnknown ? null : Number(input.hour);
    var minute = timeUnknown ? 0 : Number(input.minute || 0);
    var gender = input.gender === 'F' ? 'F' : 'M';

    var hhJie = timeUnknown ? 12 : hour, mmJie = timeUnknown ? 0 : minute;
    var ym = calcYearMonthPillar(sy, sm, sd, hhJie, mmJie);
    var ec = Solar.fromYmdHms(sy, sm, sd, hhJie, mmJie, 0).getLunar().getEightChar();
    var dayGZ = ec.getDay();
    var timeGZ = timeUnknown ? null : ec.getTime();
    var year = mkPillar(ym.yearGan, ym.yearZhi);
    var month = mkPillar(ym.monthGan, ym.monthZhi);
    var day = mkPillar(STEMS.indexOf(dayGZ[0]), BRANCHES.indexOf(dayGZ[1]));
    var hourP = timeGZ ? mkPillar(STEMS.indexOf(timeGZ[0]), BRANCHES.indexOf(timeGZ[1])) : null;
    var pillars = { year: year, month: month, day: day, hour: hourP };
    var dg = day.gan;
    var pArr = [year, month, day].concat(hourP ? [hourP] : []);

    // 십성 부착
    pillars.year.ss = '연간'; // placeholder
    pArr.forEach(function (p) {
      p.ssGan = (p === day) ? '일간' : shiShenName(dg, p.gan);
      p.hidden = HIDDEN[BRANCHES[p.zhi]].map(function (c) {
        var gi = STEMS.indexOf(c);
        return { char: c, ko: STEMS_KO[gi], el: STEM_EL[gi], ss: shiShenName(dg, gi) };
      });
      p.mainSS = shiShenName(dg, STEMS.indexOf(HIDDEN[BRANCHES[p.zhi]][0]));
      p.hiddenKo = p.hidden.map(function (h) { return h.char + '(' + h.ss + ')'; }).join(' ');
    });

    // 오행 분포 (보이는 8글자)
    var counts = [0, 0, 0, 0, 0];
    pArr.forEach(function (p) { counts[STEM_EL[p.gan]]++; counts[BRANCH_EL[p.zhi]]++; });
    var totalChars = pArr.length * 2;
    var elemPercent = counts.map(function (c) { return Math.round(c / totalChars * 100); });

    // 십성 분포 (일간 제외 천간 + 지지 본기)
    var ssCounts = {};
    SS_NAMES.forEach(function (n) { ssCounts[n] = 0; });
    pArr.forEach(function (p) {
      if (p !== day) ssCounts[p.ssGan]++;
      ssCounts[p.mainSS]++;
    });

    // 신살
    var sinsal = calcSinsal(pillars);
    var yong = calcYongsin(pillars);
    var seun = calcSeun(pillars);

    // 대운
    var daeyun = [];
    var yunStart = null;
    try {
      var yun = ec.getYun(gender === 'M' ? 1 : 0);
      yunStart = { year: yun.getStartYear(), month: yun.getStartMonth(), day: yun.getStartDay(), solar: yun.getStartSolar().toYmd() };
      var dy = yun.getDaYun();
      for (var i = 0; i < dy.length; i++) {
        var gz = dy[i].getGanZhi();
        if (!gz) continue;
        daeyun.push({
          gz: gz, startAge: dy[i].getStartAge(), endAge: dy[i].getEndAge(),
          startYear: dy[i].getStartYear(), endYear: dy[i].getEndYear(),
          current2027: (dy[i].getStartYear() <= 2027 && 2027 <= dy[i].getEndYear())
        });
      }
    } catch (e) { /* ignore */ }

    var ziwei = calcZiwei(sy, sm, sd, hour, timeUnknown);
    var iljin = getTodayIljin();
    var months2027 = get2027Months();

    // 오늘 일진의 십성/관계
    var todaySS = shiShenName(dg, iljin.gan);
    var todayBranchRel = branchRelOf(iljin.zhi, day.zhi);

    return {
      name: input.name || '', gender: gender, timeUnknown: timeUnknown,
      hour: hour, minute: minute,
      calendar: cal, solar: { y: sy, m: sm, d: sd }, lunar: lunarInfo,
      yearAnimal: year.animal,
      pillars: pillars, dayGan: dg, dayEl: STEM_EL[dg],
      counts: counts, totalChars: totalChars, elemPercent: elemPercent,
      ssCounts: ssCounts, sinsal: sinsal, yong: yong, seun: seun,
      daeyun: daeyun, yunStart: yunStart, ziwei: ziwei,
      iljin: iljin, todaySS: todaySS, todayBranchRel: todayBranchRel,
      months2027: months2027,
      prevJie: ym.prevJie, hourZhiLabel: hourP ? BRANCHES_KO[hourP.zhi] + '시' : null,
      memo2026: input.memo2026 || ''
    };
  }

  // 지지 관계 한 쌍
  var YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var HYEONG = [[2, 5], [5, 8], [2, 8], [1, 10], [7, 10], [1, 7], [0, 3]];
  var PA = [[0, 9], [3, 6], [1, 4], [7, 10], [2, 11], [5, 8]];
  var HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  var WONJIN_P = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
  var SAMHAP_TRIPLES = [[2, 6, 10], [8, 0, 4], [5, 9, 1], [11, 3, 7]]; // 寅午戌, 申子辰, 巳酉丑, 亥卯未

  function branchRelOf(a, b) {
    if (a === b) return { type: '비화', text: BRANCHES[a] + ' 비화(같은 기운)' };
    if (pairIn(CHUNG, a, b)) return { type: '충', text: BRANCHES[a] + BRANCHES[b] + ' 충(沖)' };
    if (pairIn(YUKHAP, a, b)) return { type: '합', text: BRANCHES[a] + BRANCHES[b] + ' 육합(合)' };
    if (pairIn(HYEONG, a, b)) return { type: '형', text: BRANCHES[a] + BRANCHES[b] + ' 형(刑)' };
    if (pairIn(PA, a, b)) return { type: '파', text: BRANCHES[a] + BRANCHES[b] + ' 파(破)' };
    if (pairIn(HAE, a, b)) return { type: '해', text: BRANCHES[a] + BRANCHES[b] + ' 해(害)' };
    // 반합
    for (var i = 0; i < SAMHAP_TRIPLES.length; i++) {
      var t = SAMHAP_TRIPLES[i];
      if ((t.indexOf(a) >= 0) && (t.indexOf(b) >= 0)) return { type: '반합', text: BRANCHES[a] + BRANCHES[b] + ' 삼합 반합' };
    }
    if (pairIn(WONJIN_P, a, b)) return { type: '원진', text: BRANCHES[a] + BRANCHES[b] + ' 원진' };
    return null;
  }
  function stemRelOf(a, b) {
    // 천간합: 甲己 乙庚 丙辛 丁壬 戊癸
    if (a === b) return { type: '비화', text: STEMS[a] + ' 비화' };
    for (var i = 0; i < 5; i++) if ((a === i && b === i + 5) || (b === i && a === i + 5)) return { type: '합', text: STEMS[a] + STEMS[b] + ' 천간합' };
    if ((a + 6) % 12 === b || (b + 6) % 12 === a) return { type: '충', text: STEMS[a] + STEMS[b] + ' 천간충' };
    var ae = STEM_EL[a], be = STEM_EL[b];
    if ((ae + 1) % 5 === be) return { type: '생', text: STEMS[a] + '生' + STEMS[b] + ' (상생)' };
    if ((be + 1) % 5 === ae) return { type: '생', text: STEMS[b] + '生' + STEMS[a] + ' (상생)' };
    if ((ae + 2) % 5 === be) return { type: '극', text: STEMS[a] + '剋' + STEMS[b] + ' (상극)' };
    if ((be + 2) % 5 === ae) return { type: '극', text: STEMS[b] + '剋' + STEMS[a] + ' (상극)' };
    return null;
  }

  /* ============================================================
   * 11. 궁합
   * ============================================================ */
  function calcCompat(A, B) {
    var dayA = A.pillars.day, dayB = B.pillars.day;
    var stemRel = stemRelOf(dayA.gan, dayB.gan);
    var branchRel = branchRelOf(dayA.zhi, dayB.zhi);
    var elA = A.dayEl, elB = B.dayEl;
    var elRel = '';
    var elScore = 0;
    if (elA === elB) { elRel = EL_NAMES[elA] + ' 비화 — 같은 결, 닮아서 편하지만 지루할 수 있음'; elScore = 4; }
    else if ((elA + 1) % 5 === elB) { elRel = EL_NAMES[elA] + '生' + EL_NAMES[elB] + ' — 내가 상대를 살리는 관계'; elScore = 6; }
    else if ((elB + 1) % 5 === elA) { elRel = EL_NAMES[elB] + '生' + EL_NAMES[elA] + ' — 상대가 나를 살리는 관계'; elScore = 6; }
    else if ((elA + 2) % 5 === elB) { elRel = EL_NAMES[elA] + '剋' + EL_NAMES[elB] + ' — 끌림과 긴장이 공존하는 관계'; elScore = -3; }
    else { elRel = EL_NAMES[elB] + '剋' + EL_NAMES[elA] + ' — 끌림과 긴장이 공존하는 관계'; elScore = -3; }

    var score = 55 + elScore;
    var parts = [];
    if (stemRel) {
      parts.push(stemRel.text);
      if (stemRel.type === '합') score += 15;
      else if (stemRel.type === '충') score -= 10;
      else if (stemRel.type === '비화') score += 3;
      else if (stemRel.type === '생') score += 6;
      else if (stemRel.type === '극') score -= 4;
    }
    if (branchRel) {
      parts.push(branchRel.text);
      if (branchRel.type === '합' || branchRel.type === '반합') score += 12;
      else if (branchRel.type === '충') score -= 12;
      else if (branchRel.type === '형') score -= 7;
      else if (branchRel.type === '파') score -= 5;
      else if (branchRel.type === '해') score -= 6;
      else if (branchRel.type === '원진') score -= 5;
      else if (branchRel.type === '비화') score += 4;
    }
    // 상대 일간이 내 사주에 있는지 (인연의 실)
    var bDayGanInA = [A.pillars.year.gan, A.pillars.month.gan, A.pillars.day.gan].concat(A.pillars.hour ? [A.pillars.hour.gan] : []).indexOf(dayB.gan) >= 0;
    var aDayGanInB = [B.pillars.year.gan, B.pillars.month.gan, B.pillars.day.gan].concat(B.pillars.hour ? [B.pillars.hour.gan] : []).indexOf(dayA.gan) >= 0;
    if (bDayGanInA || aDayGanInB) score += 5;
    score = Math.max(15, Math.min(96, Math.round(score)));
    var label = score >= 80 ? '천생연분의 인연' : score >= 68 ? '잘 맞는 인연' : score >= 55 ? '노력하면 깊어지는 사이' : score >= 42 ? '끌림과 마찰이 공존' : '서로 다른 결 — 조율이 필요';
    return {
      A: A, B: B, stemRel: stemRel, branchRel: branchRel, elRel: elRel, elScore: elScore,
      dayGanMatch: { bInA: bDayGanInA, aInB: aDayGanInB },
      score: score, label: label, parts: parts
    };
  }

  /* ============================================================
   * 12. 복사 텍스트
   * ============================================================ */
  function fmtPillar(p) { return p ? (STEMS[p.gan] + BRANCHES[p.zhi]) : '모름'; }
  function lunarStr(chart) {
    var l = chart.lunar;
    return l.year + '-' + pad2(l.month) + '-' + pad2(l.day) + (l.intercalation ? '(윤달)' : '');
  }
  function birthHourStr(chart) {
    if (chart.timeUnknown) return '시간 모름';
    return pad2(chart.hour) + ':' + pad2(chart.minute) + ' (' + BRANCHES_KO[chart.pillars.hour.zhi] + '시)';
  }
  function ziweiKeyLine(zw, keyName) {
    var p = zw.key[keyName];
    if (!p) return '';
    var st = p.stars.length ? p.stars.join('·') : '주성 없음(대궁 참고)';
    return keyName + ' ' + BRANCHES[p.branch] + '宮(' + STEMS[p.gan] + BRANCHES[p.branch] + ') ' + st;
  }
  function buildCopyText(chart) {
    var p = chart.pillars, y = chart.yong, s = chart.seun, zw = chart.ziwei;
    var L = [];
    L.push('【2027 정미년(丁未) 신년운세 — 만세력 요약】');
    L.push('이름: ' + (chart.name || '미입력') + ' · ' + (chart.gender === 'F' ? '여' : '남') +
      ' · 양력 ' + chart.solar.y + '-' + pad2(chart.solar.m) + '-' + pad2(chart.solar.d) + ' ' + birthHourStr(chart) +
      ' · 음력 ' + lunarStr(chart));
    L.push('사주팔자: ' + fmtPillar(p.year) + '년 ' + fmtPillar(p.month) + '월 ' + fmtPillar(p.day) + '일 ' + (p.hour ? fmtPillar(p.hour) + '시' : '시주 모름'));
    L.push('  (년 ' + p.year.ssGan + '/' + p.year.mainSS + ' · 월 ' + p.month.ssGan + '/' + p.month.mainSS +
      ' · 일 일간/' + p.day.mainSS + (p.hour ? ' · 시 ' + p.hour.ssGan + '/' + p.hour.mainSS : '') + ')');
    L.push('일간: ' + STEMS[chart.dayGan] + EL_HANJA[chart.dayEl] + '(' + STEMS_KO[chart.dayGan] + EL_NAMES[chart.dayEl] + ') · ' + y.strength + ' (지원 비율 ' + y.ratio + '%)');
    var elLine = EL_NAMES.map(function (n, i) { return n + chart.counts[i]; }).join(' ');
    var lacks = [], overs = [];
    for (var i = 0; i < 5; i++) { if (chart.counts[i] === 0) lacks.push(EL_NAMES[i]); if (chart.counts[i] >= 3) overs.push(EL_NAMES[i]); }
    L.push('오행: ' + elLine + (lacks.length ? ' · 부족 ' + lacks.join(',') : '') + (overs.length ? ' · 과다 ' + overs.join(',') : ''));
    var ssLine = SS_GROUPS.map(function (g) { return g.name + (chart.ssCounts[SS_NAMES[g.idx[0]]] + chart.ssCounts[SS_NAMES[g.idx[1]]]); }).join(' · ');
    L.push('십성: ' + ssLine);
    var gj = chart.sinsal.guijin.map(function (g) { return g.name + '(' + g.where.join(',') + g.chars.join(',') + ')'; });
    L.push('귀인: ' + (gj.length ? gj.join(', ') : '없음'));
    var sl = chart.sinsal.sal.map(function (g) { return g.name + '(' + g.where.join(',') + (g.chars.length ? ',' + g.chars.join('') : '') + ')'; });
    L.push('살: ' + (sl.length ? sl.join(', ') : '없음'));
    L.push('용신 힌트: 용신 ' + EL_NAMES[y.yong] + '(' + y.yongRole + ') · 희신 ' + EL_NAMES[y.hui] + '(' + y.huiRole + ') · 기신 ' + EL_NAMES[y.gi] + '(' + y.giRole + ') → 개운: ' + EL_LUCK_COLOR[y.yong] + ', ' + EL_LUCK_DIR[y.yong] + ', ' + EL_CHARM[y.yong]);
    if (chart.daeyun.length) {
      var cur = chart.daeyun.filter(function (d) { return d.current2027; })[0];
      var dyLine = chart.daeyun.slice(0, 8).map(function (d) { return d.gz + '(' + d.startAge + '~' + d.endAge + ',' + d.startYear + '~' + d.endYear + ')'; }).join(' ');
      L.push('대운: ' + dyLine + (cur ? ' · 2027년 현재 ' + cur.gz + ' 대운' : ''));
    }
    L.push('2027 정미년 세운: 천간 丁火(정화)·지지 未土(미토) — 세운 십성 丁=' + s.ssGan + ', 未 本氣 己=' + s.ssZhi);
    L.push('  · 천간: ' + (s.stemRels.length ? s.stemRels.map(function (x) { return x.text + '(' + x.where + ')'; }).join(' / ') : '합·충 없음'));
    L.push('  · 지지: ' + (s.branchRels.length ? s.branchRels.map(function (x) { return x.text + '(' + x.where + ')'; }).join(' / ') : '합·충·형·파·해 없음'));
    L.push('  · 삼재: ' + (s.samjae ? '해당 — 날삼재(돼지·토끼·양 띠, 2027 입춘~2028 입춘)' : '해당 없음 (2027 삼재 띠: 돼지·토끼·양)'));
    if (zw) {
      L.push('자미두수(음력 ' + zw.lunarYear + '-' + pad2(zw.lunarMonth) + '-' + pad2(zw.lunarDay) + (zw.leap ? ' 윤달' : '') + (zw.hourUnknown ? ' · 시간 모름→자시 가정' : ' · ' + BRANCHES_KO[zw.hourZhi] + '시') + '): ' + zw.juName + ' · 명궁 ' + BRANCHES[zw.ming] + '宮 · 신궁 ' + BRANCHES[zw.shen] + '宮');
      L.push('  · ' + ziweiKeyLine(zw, '명궁') + ' / ' + ziweiKeyLine(zw, '부처궁') + ' / ' + ziweiKeyLine(zw, '재백궁') + ' / ' + ziweiKeyLine(zw, '관록궁'));
      var starsLine = STARS_14.map(function (c) { return STAR_KO[c] + BRANCHES[zw.starAt[c]]; }).join(' ');
      L.push('  · 14정성: ' + starsLine);
      L.push('  · 생년 사화(' + STEMS[zw.yearGan] + '): ' + zw.sihuaBirth.map(function (h) { return h.ko + ' ' + h.type + (h.palace ? '(' + h.palace + ')' : '(보좌성)'); }).join(', '));
      L.push('  · 2027 정미년 사화(丁): ' + zw.sihua2027.map(function (h) { return h.ko + ' ' + h.type + '(' + (h.palace || '보좌성') + ')'; }).join(', '));
    }
    L.push('오늘 일진: ' + chart.iljin.date + ' ' + chart.iljin.gz + '日 (' + EL_NAMES[STEM_EL[chart.iljin.gan]] + '·' + EL_NAMES[BRANCH_EL[chart.iljin.zhi]] + ') · 일간 대비 ' + chart.todaySS + (chart.todayBranchRel ? ' · 일지와 ' + chart.todayBranchRel.text : ''));
    if (chart.months2027 && chart.months2027.length) {
      L.push('2027 월간지(절입일 KST): ' + chart.months2027.map(function (m) { return m.month + '월 ' + m.gz; }).join(' · ') +
        ' (1/1~1/4는 庚子月·1월 절입 ' + chart.months2027[0].start + '부터 辛丑月)');
    }
    if (chart.memo2026) L.push('2026년(병오년) 주요 사건: ' + chart.memo2026);
    else L.push('2026년(병오년) 주요 사건: (여기에 작년에 있었던 주요 사건 1줄을 적어 주세요 — 대운 검증 정확도 UP)');
    L.push('※ 안내: 위 사주 8글자·대운·자미두수·세운 관계는 만세력 계산값이니 지어내지 말 것. 유저노트에 없으면 생년월일을 먼저 묻거나 타로/꿈해몽으로 안내.');
    return L.join('\n');
  }

  function buildShortCopy(chart) {
    var p = chart.pillars, y = chart.yong, s = chart.seun, zw = chart.ziwei;
    var t = '【사주 요약】 ' + (chart.name || '') + ' ' + (chart.gender === 'F' ? '여' : '남') + ' · 양력 ' +
      chart.solar.y + '.' + chart.solar.m + '.' + chart.solar.d + ' ' + birthHourStr(chart) +
      ' · 사주 ' + fmtPillar(p.year) + ' ' + fmtPillar(p.month) + ' ' + fmtPillar(p.day) + ' ' + (p.hour ? fmtPillar(p.hour) : '시모름') +
      ' · 일간 ' + STEMS[chart.dayGan] + EL_HANJA[chart.dayEl] + '(' + y.strength + ')' +
      ' · 용신 ' + EL_NAMES[y.yong] + '/' + y.yongRole + ' 기신 ' + EL_NAMES[y.gi] +
      ' · 2027 정미년 세운 丁=' + s.ssGan + ' 未=' + s.ssZhi +
      (s.branchRels.length ? ' [' + s.branchRels.map(function (x) { return x.text; }).join('; ') + ']' : '') +
      (zw ? ' · 자미 ' + zw.juName + ' 명궁 ' + BRANCHES[zw.ming] + '宮(' + (zw.key['명궁'].stars.join('·') || '주성없음') + ') 부처궁 ' + BRANCHES[zw.key['부처궁'].branch] + '宮(' + (zw.key['부처궁'].stars.join('·') || '주성없음') + ')' : '');
    return t;
  }

  function buildCompatCopyText(c) {
    function one(ch) {
      var p = ch.pillars, y = ch.yong;
      return (ch.name || '상대') + ' · ' + (ch.gender === 'F' ? '여' : '남') + ' · 양력 ' + ch.solar.y + '-' + pad2(ch.solar.m) + '-' + pad2(ch.solar.d) + ' ' + birthHourStr(ch) +
        ' · 사주 ' + fmtPillar(p.year) + ' ' + fmtPillar(p.month) + ' ' + fmtPillar(p.day) + ' ' + (p.hour ? fmtPillar(p.hour) : '시모름') +
        ' · 일간 ' + STEMS[ch.dayGan] + EL_HANJA[ch.dayEl] + '(' + y.strength + ')' +
        ' · 도화/홍염: ' + (ch.sinsal.sal.filter(function (x) { return x.kind === '매력'; }).map(function (x) { return x.name; }).join(',') || '없음') +
        (ch.ziwei ? ' · 자미 부처궁 ' + BRANCHES[ch.ziwei.key['부처궁'].branch] + '宮(' + (ch.ziwei.key['부처궁'].stars.join('·') || '주성없음') + ')' : '');
    }
    var L = ['【궁합·속마음 풀이용 요약】'];
    L.push('A: ' + one(c.A));
    L.push('B: ' + one(c.B));
    L.push('궁합 포인트: ' + [c.stemRel ? c.stemRel.text : '', c.branchRel ? c.branchRel.text : '', c.elRel].filter(Boolean).join(' / '));
    L.push('관계: ' + c.parts.join(' · ') + ' · 점수 ' + c.score + '/100 (' + c.label + ')');
    L.push('※ 재회·속마음 풀이 시: 마지막 연락/현재 관계를 1줄 먼저 확인한 뒤, 위 두 명식의 일지 합·충과 2027 세운·대운을 대조해 말할 것.');
    return L.join('\n');
  }

  /* ============================================================
   * Export core
   * ============================================================ */
  var SajuCore = {
    calcChart: calcChart, calcCompat: calcCompat, calcZiwei: calcZiwei,
    buildCopyText: buildCopyText, buildShortCopy: buildShortCopy, buildCompatCopyText: buildCompatCopyText,
    getTodayIljin: getTodayIljin, get2027Months: get2027Months,
    calcYearMonthPillar: calcYearMonthPillar, getJieListForYear: getJieListForYear,
    shiShenName: shiShenName, branchRelOf: branchRelOf, stemRelOf: stemRelOf,
    STEMS: STEMS, BRANCHES: BRANCHES, EL_NAMES: EL_NAMES
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SajuCore;
  global.SajuCore = SajuCore;

  /* ============================================================
   * 13. UI (브라우저에서만)
   * ============================================================ */
  if (typeof document === 'undefined') return;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function elBadge(el) { return '<span class="el el-' + ['mok', 'hwa', 'to', 'geum', 'su'][el] + '">' + EL_HANJA[el] + ' ' + EL_NAMES[el] + '</span>'; }

  function fillDateSelects(prefix) {
    var ySel = $(prefix + '-y'), mSel = $(prefix + '-m'), dSel = $(prefix + '-d');
    if (!ySel) return;
    var cy = new Date().getFullYear();
    var html = '';
    for (var y = 1940; y <= cy; y++) html += '<option value="' + y + '">' + y + '년</option>';
    ySel.innerHTML = html;
    ySel.value = '1999';
    html = ''; for (var m = 1; m <= 12; m++) html += '<option value="' + m + '">' + m + '월</option>';
    mSel.innerHTML = html;
    refreshDays(prefix);
    ySel.addEventListener('change', function () { refreshDays(prefix); });
    mSel.addEventListener('change', function () { refreshDays(prefix); });
  }
  function refreshDays(prefix) {
    var ySel = $(prefix + '-y'), mSel = $(prefix + '-m'), dSel = $(prefix + '-d');
    var cal = document.querySelector('input[name="' + prefix + '-cal"]:checked').value;
    var max = 31;
    if (cal === 'solar') {
      var y = +ySel.value, m = +mSel.value;
      max = new Date(y, m, 0).getDate();
    } else {
      max = 30;
    }
    var prev = dSel.value;
    var html = '';
    for (var d = 1; d <= max; d++) html += '<option value="' + d + '">' + d + '일</option>';
    dSel.innerHTML = html;
    if (prev && +prev <= max) dSel.value = prev;
  }
  function readPerson(prefix) {
    var cal = document.querySelector('input[name="' + prefix + '-cal"]:checked').value;
    var unknown = $(prefix + '-time-unknown').checked;
    var hour = unknown ? null : Number($(prefix + '-hour').value);
    var minute = unknown ? 0 : Number($(prefix + '-min').value);
    return {
      name: $(prefix + '-name').value.trim(),
      calendar: cal, leap: cal === 'lunar' ? $(prefix + '-leap').checked : false,
      y: Number($(prefix + '-y').value), m: Number($(prefix + '-m').value), d: Number($(prefix + '-d').value),
      hour: hour, minute: minute,
      gender: document.querySelector('input[name="' + prefix + '-gender"]:checked').value,
      memo2026: $(prefix + '-memo') ? $(prefix + '-memo').value.trim() : ''
    };
  }

  function fillTimeSelects(prefix) {
    var hSel = $(prefix + '-hour'), mSel = $(prefix + '-min');
    if (!hSel) return;
    var hz = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
    var html = '';
    for (var h = 0; h < 24; h++) {
      var branch = hz[Math.floor(((h + 1) % 24) / 2)];
      html += '<option value="' + h + '">' + pad2(h) + '시 (' + branch + '시' + (h === 23 ? '·야자시' : '') + ')</option>';
    }
    hSel.innerHTML = html;
    hSel.value = '0';
    html = '';
    for (var m = 0; m < 60; m += 5) html += '<option value="' + m + '">' + pad2(m) + '분</option>';
    mSel.innerHTML = html;
    mSel.value = '0';
  }

  function initPersonForm(prefix) {
    fillDateSelects(prefix);
    fillTimeSelects(prefix);
    var radios = document.querySelectorAll('input[name="' + prefix + '-cal"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener('change', function () {
        var isLunar = document.querySelector('input[name="' + prefix + '-cal"]:checked').value === 'lunar';
        $(prefix + '-leap-wrap').classList.toggle('hidden', !isLunar);
        refreshDays(prefix);
      });
    });
    var tunk = $(prefix + '-time-unknown');
    tunk.addEventListener('change', function () {
      $(prefix + '-hour').disabled = tunk.checked;
      $(prefix + '-min').disabled = tunk.checked;
    });
  }

  var lastChart = null, lastCompat = null;

  function renderResult(chart) {
    var p = chart.pillars, y = chart.yong, s = chart.seun, zw = chart.ziwei;
    var sec = $('result-section');
    sec.classList.remove('hidden');

    // meta
    $('r-meta').innerHTML =
      '<span class="pill">' + esc(chart.name || '이름 미입력') + '</span>' +
      '<span class="pill">' + (chart.gender === 'F' ? '여성' : '남성') + '</span>' +
      '<span class="pill">양력 ' + chart.solar.y + '.' + pad2(chart.solar.m) + '.' + pad2(chart.solar.d) + ' ' + (chart.timeUnknown ? '시간 모름' : pad2(chart.hour) + ':' + pad2(chart.minute) + ' ' + BRANCHES_KO[p.hour.zhi] + '시') + '</span>' +
      '<span class="pill">음력 ' + chart.lunar.year + '.' + pad2(chart.lunar.month) + '.' + pad2(chart.lunar.day) + (chart.lunar.intercalation ? ' 윤달' : '') + '</span>' +
      '<span class="pill">' + chart.yearAnimal + '띠</span>' +
      (chart.timeUnknown ? '<span class="pill warn">시간 모름 → 시주 제외</span>' : '') +
      '<span class="pill">' + chart.prevJie.ko + ' 절입 ' + formatJie(chart.prevJie) + ' KST 기준 월주</span>';

    // pillars
    var labels = ['년주', '월주', '일주', '시주'];
    var arr = [p.year, p.month, p.day, p.hour];
    var html = '';
    arr.forEach(function (q, i) {
      if (!q) {
        html += '<div class="pillar unknown"><div class="p-label">' + labels[i] + '</div><div class="p-ss">시간 모름</div><div class="p-big">?</div><div class="p-hidden">시주는 태어난 시간이 있어야 계산</div></div>';
        return;
      }
      html += '<div class="pillar' + (i === 2 ? ' day' : '') + '">' +
        '<div class="p-label">' + labels[i] + '</div>' +
        '<div class="p-ss">' + (i === 2 ? '일간(나)' : q.ssGan) + '</div>' +
        '<div class="p-big"><span class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][q.ganEl] + '">' + STEMS[q.gan] + '</span><span class="p-ko">' + STEMS_KO[q.gan] + '</span></div>' +
        '<div class="p-big"><span class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][q.zhiEl] + '">' + BRANCHES[q.zhi] + '</span><span class="p-ko">' + BRANCHES_KO[q.zhi] + '</span></div>' +
        '<div class="p-ss">' + q.mainSS + '</div>' +
        '<div class="p-hidden">' + q.hidden.map(function (h) { return h.char + '<small>' + h.ss + '</small>'; }).join(' ') + '</div>' +
        '</div>';
    });
    $('r-pillars').innerHTML = html;

    // day master
    $('r-daymaster').innerHTML =
      '<div class="dm-big">일간 <b class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][chart.dayEl] + '">' + STEMS[chart.dayGan] + EL_HANJA[chart.dayEl] + '</b> <span>' + STEMS_KO[chart.dayGan] + EL_NAMES[chart.dayEl] + '</span></div>' +
      '<p class="dm-desc">' + DAY_MASTER_DESC[STEMS[chart.dayGan]] + '</p>';

    // elements
    var maxCount = Math.max.apply(null, chart.counts.concat([1]));
    var ehtml = '';
    for (var i = 0; i < 5; i++) {
      var w = Math.round(chart.counts[i] / maxCount * 100);
      var tag = chart.counts[i] === 0 ? '<span class="tag warn">부족</span>' : (chart.counts[i] >= 3 ? '<span class="tag over">과다</span>' : '');
      ehtml += '<div class="ebar"><div class="ebar-l"><b class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][i] + '">' + EL_HANJA[i] + ' ' + EL_NAMES[i] + '</b>' + tag + '</div>' +
        '<div class="etrack"><div class="efill f-' + ['mok', 'hwa', 'to', 'geum', 'su'][i] + '" style="width:' + w + '%"></div></div>' +
        '<div class="ebar-n">' + chart.counts[i] + '개<span>' + chart.elemPercent[i] + '%</span></div></div>';
    }
    ehtml += '<p class="note">보이는 글자(천간·지지 ' + chart.totalChars + '자) 기준 분포 · 월령 가중 보정 비율은 용신 힌트에 반영</p>';
    $('r-elements').innerHTML = ehtml;

    // sishin
    var sh = '';
    SS_GROUPS.forEach(function (g) {
      var c0 = chart.ssCounts[SS_NAMES[g.idx[0]]], c1 = chart.ssCounts[SS_NAMES[g.idx[1]]];
      var tot = c0 + c1;
      sh += '<div class="ssg' + (tot === 0 ? ' zero' : '') + '"><div class="ssg-h">' + g.name + ' <b>' + tot + '</b></div>' +
        '<div class="ssg-d">' + SS_NAMES[g.idx[0]] + ' ' + c0 + ' · ' + SS_NAMES[g.idx[1]] + ' ' + c1 + '</div>' +
        '<div class="ssg-m">' + SS_MEAN[SS_NAMES[g.idx[0]]] + ' / ' + SS_MEAN[SS_NAMES[g.idx[1]]] + '</div></div>';
    });
    $('r-sishin').innerHTML = sh;

    // sinsal
    var gj = chart.sinsal.guijin, sl = chart.sinsal.sal;
    var shtml = '<div class="sinsal-col"><h3>귀인 (길신)</h3><div class="chips">' +
      (gj.length ? gj.map(function (g) {
        return '<span class="chip gui" title="' + esc(g.desc) + '"><b>' + g.name + '</b> ' + g.where.join('·') + ' <small>' + g.chars.join('') + '</small></span>';
      }).join('') : '<span class="muted">귀인 별이 드러나지 않았어요</span>') + '</div>' +
      (gj.length ? '<ul class="sin-list">' + gj.map(function (g) { return '<li><b>' + g.name + '</b> — ' + g.desc + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    shtml += '<div class="sinsal-col"><h3>살 · 주의 · 매력</h3><div class="chips">' +
      (sl.length ? sl.map(function (g) {
        return '<span class="chip ' + (g.kind === '매력' ? 'charm' : g.kind === '길' ? 'gui' : 'sal') + '" title="' + esc(g.desc) + '"><b>' + g.name + '</b> ' + g.where.join('·') + (g.chars.length ? ' <small>' + g.chars.join('') + '</small>' : '') + '</span>';
      }).join('') : '<span class="muted">드러난 살이 없어요</span>') + '</div>' +
      (sl.length ? '<ul class="sin-list">' + sl.map(function (g) { return '<li><b>' + g.name + '</b> — ' + g.desc + '</li>'; }).join('') + '</ul>' : '') +
      chart.sinsal.notes.map(function (n) {
        return '<p class="note' + (n.hit ? ' hit' : '') + '">' + (n.hit ? '⚠ ' : '') + '<b>' + n.name + '</b>: ' + n.text + (n.hit ? ' → <b>내 띠 해당(날삼재)</b>' : ' → 내 띠 해당 없음') + '</p>';
      }).join('') + '</div>';
    $('r-sinsal').innerHTML = shtml;

    // yongsin
    $('r-yongsin').innerHTML =
      '<div class="ys-grid">' +
      '<div class="ys-cell"><span>신강약</span><b>' + y.strength + '</b><small>지원 비율 ' + y.ratio + '%</small></div>' +
      '<div class="ys-cell yong"><span>용신 힌트</span><b class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][y.yong] + '">' + EL_HANJA[y.yong] + ' ' + EL_NAMES[y.yong] + '</b><small>' + y.yongRole + ' · ' + EL_HELP[y.yong] + '</small></div>' +
      '<div class="ys-cell"><span>희신</span><b class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][y.hui] + '">' + EL_HANJA[y.hui] + ' ' + EL_NAMES[y.hui] + '</b><small>' + y.huiRole + '</small></div>' +
      '<div class="ys-cell"><span>기신</span><b class="el-' + ['mok', 'hwa', 'to', 'geum', 'su'][y.gi] + '">' + EL_HANJA[y.gi] + ' ' + EL_NAMES[y.gi] + '</b><small>' + y.giRole + '</small></div>' +
      '</div>' +
      '<p class="ys-advice">개운 포인트: <b>' + EL_LUCK_COLOR[y.yong] + '</b> · <b>' + EL_LUCK_DIR[y.yong] + '</b> · <b>' + EL_CHARM[y.yong] + '</b> — 「' + EL_HANJA[y.yong] + ' ' + EL_NAMES[y.yong] + '」 기운을 보충해 보세요.</p>' +
      '<p class="note">간이 힌트: 월령 가중 오행 분포로 계산한 참고값이에요. 정통 용신은 격국·조후까지 함께 봅니다.</p>';

    // daeyun
    var dhtml = '';
    if (chart.yunStart) {
      var yangYear = (p.year.gan % 2 === 0);
      var isMale = (chart.gender === 'M');
      var forward = (yangYear === isMale);
      dhtml += '<p class="note">대운 시작: 생후 ' + chart.yunStart.year + '년 ' + chart.yunStart.month + '개월 (' + chart.yunStart.solar + ') · ' + STEMS[p.year.gan] + BRANCHES[p.year.zhi] + (yangYear ? ' 양년' : ' 음년') + '·' + (isMale ? '남' : '여') + ' → 대운 ' + (forward ? '순행' : '역행') + (chart.timeUnknown ? ' · 시간 모름이라 시작 나이는 참고값' : '') + '</p>';
    }
    dhtml += '<div class="dy-scroll">' + chart.daeyun.slice(0, 8).map(function (d) {
      return '<div class="dy' + (d.current2027 ? ' cur' : '') + '"><b>' + d.gz + '</b><span>' + d.startAge + '~' + d.endAge + '세</span><small>' + d.startYear + '~' + d.endYear + '</small>' + (d.current2027 ? '<em>2027 현재</em>' : '') + '</div>';
    }).join('') + '</div>';
    $('r-daeyun').innerHTML = dhtml;

    // seun 2027
    var shtml2 = '<div class="seun-head"><div class="seun-year">2027 <b>丁未</b> 정미년</div>' +
      '<div class="seun-el">천간 <b class="el-hwa">丁 정화(火)</b> · 지지 <b class="el-to">未 미토(土)</b></div></div>' +
      '<div class="ssg-row">' +
      '<div class="ssg"><div class="ssg-h">세운 천간 丁 <b>' + s.ssGan + '</b></div><div class="ssg-m">' + s.hintGan + '</div></div>' +
      '<div class="ssg"><div class="ssg-h">세운 지지 未(己) <b>' + s.ssZhi + '</b></div><div class="ssg-m">' + s.hintZhi + '</div></div>' +
      '</div><div class="rel-list">' +
      '<div><h4>천간 합 · 충</h4>' + (s.stemRels.length ? s.stemRels.map(function (x) { return '<span class="chip ' + (x.type === '합' ? 'gui' : x.type === '충' ? 'sal' : 'charm') + '"><b>' + x.type + '</b> ' + x.text + ' <small>' + x.where + '</small></span>'; }).join('') : '<span class="muted">천간에 맺는 합·충이 없어요</span>') + '</div>' +
      '<div><h4>지지 합 · 충 · 형 · 파 · 해</h4>' + (s.branchRels.length ? s.branchRels.map(function (x) { return '<span class="chip ' + ((x.type === '합' || x.type === '반합') ? 'gui' : x.type === '해' || x.type === '원진' || x.type === '형' || x.type === '파' ? 'sal' : 'charm') + '"><b>' + x.type + '</b> ' + x.text + ' <small>' + x.where + '</small></span>'; }).join('') : '<span class="muted">지지에 맺는 합·충·형·파·해가 없어요</span>') + '</div>' +
      '<div><h4>2027 삼재</h4>' + (s.samjae ? '<span class="chip sal"><b>날삼재</b> 내 띠 해당 — 2027 입춘~2028 입춘, 정리·마무리의 해</span>' : '<span class="chip">해당 없음 · 2027 삼재 띠: 돼지·토끼·양(날삼재)</span>') + '</div>' +
      '</div>';
    $('r-seun').innerHTML = shtml2;

    // ziwei
    if (zw) {
      var zh = '<div class="zw-top"><div class="zw-info"><b>' + zw.juName + '</b> · 명궁 <b>' + BRANCHES[zw.ming] + '宮</b> · 신궁 <b>' + BRANCHES[zw.shen] + '宮</b> · 음력 ' + zw.lunarYear + '.' + pad2(zw.lunarMonth) + '.' + pad2(zw.lunarDay) + (zw.leap ? ' 윤달' : '') + (zw.hourUnknown ? ' (시간 모름→자시 가정)' : ' ' + BRANCHES_KO[zw.hourZhi] + '시') + '</div></div>';
      var POS = { 5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 4: [2, 1], 9: [2, 4], 3: [3, 1], 10: [3, 4], 2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4] };
      zh += '<div class="zw-grid">';
      zh += '<div class="zw-center"><b>命盤</b><span>' + zw.juName + '</span><small>명궁 ' + BRANCHES[zw.ming] + '宮</small><small>자미성 ' + BRANCHES[zw.ziweiBranch] + '宮</small></div>';
      zw.palaces.forEach(function (pal) {
        var pos = POS[pal.branch];
        var cls = 'zw-cell' + (pal.isKey ? ' key' : '') + (pal.palace === '명궁' ? ' ming' : '') + (pal.palace === '부처궁' ? ' spouse' : '');
        zh += '<div class="' + cls + '" style="grid-column:' + pos[1] + ';grid-row:' + pos[0] + '">' +
          '<div class="zw-p">' + pal.palace + '</div>' +
          '<div class="zw-s">' + (pal.stars.length ? pal.stars.join('·') : '<span class="muted">—</span>') + '</div>' +
          '<div class="zw-b">' + STEMS[pal.gan] + BRANCHES[pal.branch] + '</div></div>';
      });
      zh += '</div>';
      var keyNames = ['명궁', '부처궁', '재백궁', '관록궁'];
      zh += '<div class="zw-keys">' + keyNames.map(function (k) {
        var kp = zw.key[k];
        return '<div class="zw-key"><span>' + k + '</span><b>' + (kp.stars.length ? kp.stars.join(' · ') : '주성 없음') + '</b><small>' + BRANCHES[kp.branch] + '宮 · ' + PALACE_MEAN[k] + '</small>' +
          (kp.stars.length ? '<em>' + kp.stars.map(function (st) { return STAR_MEAN[st]; }).join(' / ') + '</em>' : '') + '</div>';
      }).join('') + '</div>';
      zh += '<div class="zw-sihua"><div><h4>생년 사화 (' + STEMS[zw.yearGan] + ')</h4>' + zw.sihuaBirth.map(function (h) { return '<span class="chip">' + h.ko + ' ' + h.type + (h.palace ? ' · ' + h.palace : '') + '</span>'; }).join('') + '</div>' +
        '<div><h4>2027 정미년 사화 (丁)</h4>' + zw.sihua2027.map(function (h) { return '<span class="chip charm">' + h.ko + ' ' + h.type + (h.palace ? ' · ' + h.palace : '') + '</span>'; }).join('') + '</div></div>';
      $('r-ziwei').innerHTML = zh;
    } else {
      $('r-ziwei').innerHTML = '<p class="muted">자미두수를 계산할 수 없는 날짜예요.</p>';
    }

    // today iljin + months
    var ih = '<div class="iljin"><b>오늘 일진</b> ' + chart.iljin.date + ' · ' + chart.iljin.gz + '日 (' + EL_NAMES[STEM_EL[chart.iljin.gan]] + '·' + EL_NAMES[BRANCH_EL[chart.iljin.zhi]] + ') — 일간 대비 <b>' + chart.todaySS + '</b>' + (chart.todayBranchRel ? ' · 일지와 ' + chart.todayBranchRel.text : '') + '</div>';
    ih += '<div class="months"><table class="mtable"><thead><tr><th>월</th><th>월주</th><th>절입 (KST)</th></tr></thead><tbody>' +
      chart.months2027.map(function (m) {
        return '<tr><td>' + m.month + '월</td><td><b>' + m.gz + '</b></td><td>' + m.start + ' ' + m.jie + '</td></tr>';
      }).join('') + '</tbody></table><p class="note">월주는 절입일(소한·입춘·경칩…)에 바뀝니다. 2027년 1월 1~4일은 庚子月(2026 병오년), 12월 대설 이후는 壬子月이며 2028년 소한부터 癸丑月이에요.</p></div>';
    $('r-iljin').innerHTML = ih;

    // copy preview
    var txt = buildCopyText(chart);
    $('copy-preview').textContent = txt;
    $('copy-short-preview').textContent = buildShortCopy(chart);
  }

  function renderCompat(c) {
    var box = $('compat-result');
    box.classList.remove('hidden');
    function mini(ch, tag) {
      var p = ch.pillars;
      return '<div class="c-person"><em>' + tag + '</em><b>' + esc(ch.name || (tag === 'A' ? '나' : '상대')) + '</b>' +
        '<span>' + (ch.gender === 'F' ? '여' : '남') + ' · 양력 ' + ch.solar.y + '.' + ch.solar.m + '.' + ch.solar.d + ' ' + (ch.timeUnknown ? '시간 모름' : pad2(ch.hour) + ':' + pad2(ch.minute)) + '</span>' +
        '<div class="c-gz">' + fmtPillar(p.year) + ' ' + fmtPillar(p.month) + ' ' + fmtPillar(p.day) + ' ' + (p.hour ? fmtPillar(p.hour) : '?') + '</div>' +
        '<small>일간 ' + STEMS[ch.dayGan] + EL_HANJA[ch.dayEl] + ' · ' + ch.yong.strength + '</small></div>';
    }
    var html = '<div class="c-pair">' + mini(c.A, 'A') + '<div class="c-heart">♥</div>' + mini(c.B, 'B') + '</div>';
    html += '<div class="c-score"><div class="c-score-n">' + c.score + '<small>/100</small></div><div class="c-score-l"><b>' + c.label + '</b><span>' + c.elRel + '</span></div></div>';
    html += '<div class="c-rels">' +
      '<span class="chip ' + (c.stemRel && c.stemRel.type === '합' ? 'gui' : c.stemRel && c.stemRel.type === '충' ? 'sal' : 'charm') + '"><b>일간</b> ' + (c.stemRel ? c.stemRel.text : '—') + '</span>' +
      '<span class="chip ' + (c.branchRel && (c.branchRel.type === '합' || c.branchRel.type === '반합') ? 'gui' : c.branchRel && c.branchRel.type === '비화' ? 'charm' : 'sal') + '"><b>일지</b> ' + (c.branchRel ? c.branchRel.text : '—') + '</span>' +
      (c.dayGanMatch.bInA || c.dayGanMatch.aInB ? '<span class="chip gui"><b>인연의 실</b> 상대 일간이 내 사주에 기운을 대고 있어요</span>' : '') +
      '</div>';
    html += '<div class="c-ziwei">' +
      '<p><b>A 일간</b> ' + STEMS[c.A.dayGan] + EL_HANJA[c.A.dayEl] + ' · <b>B 일간</b> ' + STEMS[c.B.dayGan] + EL_HANJA[c.B.dayEl] + '</p>' +
      '<p><b>A 부처궁</b> ' + (c.A.ziwei ? BRANCHES[c.A.ziwei.key['부처궁'].branch] + '宮 ' + (c.A.ziwei.key['부처궁'].stars.join('·') || '주성 없음') : '-') + ' · <b>B 부처궁</b> ' + (c.B.ziwei ? BRANCHES[c.B.ziwei.key['부처궁'].branch] + '宮 ' + (c.B.ziwei.key['부처궁'].stars.join('·') || '주성 없음') : '-') + '</p></div>';
    $('compat-result-inner').innerHTML = html;
    $('compat-preview').textContent = buildCompatCopyText(c);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('복사했어요! 유저노트에 붙여넣어 주세요.'); }, function () { fallbackCopy(text); });
    } else { fallbackCopy(text); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('복사했어요! 유저노트에 붙여넣어 주세요.'); } catch (e) { toast('복사가 안 되면 미리보기에서 직접 선택해 복사해 주세요.'); }
    document.body.removeChild(ta);
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function initUI() {
    initPersonForm('p');
    initPersonForm('c');
    $('btn-calc').addEventListener('click', function () {
      var msg = $('form-error'); msg.classList.add('hidden');
      try {
        lastChart = calcChart(readPerson('p'));
        renderResult(lastChart);
        $('result-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) { msg.textContent = e.message; msg.classList.remove('hidden'); }
    });
    $('btn-reset').addEventListener('click', function () {
      $('result-section').classList.add('hidden'); lastChart = null;
      $('p-name').value = ''; $('p-memo').value = '';
    });
    $('btn-copy').addEventListener('click', function () { if (lastChart) copyText(buildCopyText(lastChart)); });
    $('btn-copy-short').addEventListener('click', function () { if (lastChart) copyText(buildShortCopy(lastChart)); });
    $('btn-compat').addEventListener('click', function () {
      var msg = $('compat-error'); msg.classList.add('hidden');
      try {
        var main = lastChart || calcChart(readPerson('p'));
        if (!lastChart) { lastChart = main; renderResult(lastChart); }
        var other = calcChart(readPerson('c'));
        lastCompat = calcCompat(main, other);
        renderCompat(lastCompat);
      } catch (e) { msg.textContent = e.message; msg.classList.remove('hidden'); }
    });
    $('btn-compat-copy').addEventListener('click', function () { if (lastCompat) copyText(buildCompatCopyText(lastCompat)); });
    $('compat-toggle').addEventListener('click', function () {
      $('compat-body').classList.toggle('hidden');
    });
    // 초기 1회 오늘 일진 표시
    try {
      var t = getTodayIljin();
      $('today-line').textContent = '오늘의 일진: ' + t.date + ' ' + t.gz + '日';
    } catch (e) { /* ignore */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
  else initUI();

})(typeof window !== 'undefined' ? window : globalThis);
