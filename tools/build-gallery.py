#!/usr/bin/env python3
"""크랙 상황 이미지 폴더 → 홈페이지 갤러리(assets/epNN/cut-NNN.webp + 썸네일) + gallery-data.js

사용:
    python3 tools/build-gallery.py ep07 \
        --src <원본 폴더> [--src <원본 폴더> ...] \
        [--drop 강세아_해질녘] [--override 윤채린_경계=경로/윤채린_경계_v2.png]

- 원본 파일명 `분류_상황`(예: 강세아_경계)을 그대로 캡션(`강세아 · 경계`)으로 쓴다.
- 분류가 캐릭터(강세아·윤채린)면 kind='캐릭터', 나머지는 kind='배경'.
- 파일은 표시 순서대로 cut-001.webp … 로 다시 매긴다.
  · assets/epNN/cut-NNN.webp       조회용 (긴 변 1200px, q=76)
  · assets/epNN/thumbs/cut-NNN.webp 그리드용 (가로 480px, q=70)
- 마지막에 gallery-data.js 를 SPEC·META 기준으로 다시 쓴다.
"""
import os
import sys
import json
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 편별 메타 (gallery-data.js 에 그대로 들어간다)
META = {
    "ep07": {
        "id": "ep07", "no": "07", "character": "강세아",
        "title": "심연 경계의 냉혈 선배는 밤마다 나를 부른다",
        "role": "이클립스 제1전투과 과장",
        "status": "공개",
        "url": "https://crack.wrtn.ai/detail/6b1af8b48d31cd772d2dd23f",
        "dir": "assets/ep07/",
    },
    "ep08": {
        "id": "ep08", "no": "08", "character": "윤채린",
        "title": "암시장의 위험한 정보상은 내 비밀을 알고 있다",
        "role": "블랙 미러 S급 정보상",
        "status": "공개",
        "url": "https://crack.wrtn.ai/detail/6b1c4af0d34f9a1a7d1d39fd",
        "dir": "assets/ep08/",
    },
    "ep09": {
        "id": "ep09", "no": "09", "character": "서하연",
        "title": "제0경계의 유일한 생존자는 나를 기다렸다",
        "role": "제0경계 붕괴의 유일한 생존자",
        "status": "공개",
        "url": "https://crack.wrtn.ai/detail/6b1d9c8dcf70797fb785686e",
        "dir": "assets/ep09/",
        "cover": "cover.webp",
    },
    "ep10": {
        "id": "ep10", "no": "10", "character": "강세아 · 윤채린 · 서하연",
        "title": "완전 일식의 밤 서울을 구하는 세 개의 열쇠",
        "role": "완결편 · 멀티 히로인 총집합",
        "status": "공개",
        "url": "https://crack.wrtn.ai/detail/6b1f79fd9da17c6ff2f3715a",
        "dir": "assets/ep10/",
        "cover": "cover.webp",
    },
}

EPISODES = ("ep07", "ep08", "ep09", "ep10")

CHARACTERS = ["강세아", "윤채린", "서하연"]

# 표시 순서용 상황 우선순위 (앞에 오는 것부터)
SITUATION_ORDER = [
    "기본", "전투", "폭주", "공명", "미소", "사복", "경계", "부상", "기습", "결의",
    "휴식", "훈련장", "집무실", "우산", "야근", "전력전개", "비밀대화", "저녁산책",
    "긴급출동", "해질녘", "감시", "거래", "대치", "추격", "잠입", "작전", "조사", "조력",
    "일식", "여명", "야경", "안도", "단서", "카페", "폐허", "당황", "저녁식사",
]

# 배경 분류 우선순위 (앞에 오는 것부터)
BACKGROUND_ORDER = [
    "서울", "심연", "이클립스", "완전일식", "전투", "암시장", "블랙미러", "카페", "성물", "괴이",
    "제0경계", "제로크라운", "지하", "의무실", "비밀", "연구실", "차량", "완전", "대형",
    "코드", "가면", "강남", "격리", "과거", "그림자", "금고", "기밀", "남산", "봉인",
    "전통찻집", "펜트하우스", "보안", "합동",
]

FULL_MAX = 1200
FULL_Q = 76
THUMB_W = 480
THUMB_Q = 70


def rank(value, order):
    return order.index(value) if value in order else len(order)


def item_key(stem):
    parts = stem.split("_", 1)
    cat = parts[0]
    sit = parts[1] if len(parts) > 1 else ""
    if cat in CHARACTERS:
        return (0, CHARACTERS.index(cat), rank(sit, SITUATION_ORDER), sit)
    return (1, rank(cat, BACKGROUND_ORDER), rank(sit, SITUATION_ORDER), cat, sit)


def save(src, dst, max_w, quality):
    im = Image.open(src).convert("RGB")
    w, h = im.size
    if w > max_w:
        im = im.resize((max_w, round(h * max_w / w)), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=quality, method=6)
    return im.size


def collect(sources, drop, override):
    found = {}
    for d in sources:
        for name in sorted(os.listdir(d)):
            stem, ext = os.path.splitext(name)
            if ext.lower() not in (".png", ".webp", ".jpg"):
                continue
            if stem in drop:
                continue
            # 뒤에 오는 폴더가 이기되, override 가 최우선
            found[stem] = os.path.join(d, name)
    for stem, path in override.items():
        found[stem] = path
    return found


def build(ep, sources, drop, override):
    meta = META[ep]
    found = collect(sources, drop, override)
    stems = sorted(found, key=item_key)
    out_dir = os.path.join(ROOT, meta["dir"].rstrip("/"))
    thumb_dir = os.path.join(out_dir, "thumbs")

    items = []
    for i, stem in enumerate(stems, 1):
        fname = "cut-%03d.webp" % i
        size = save(found[stem], os.path.join(out_dir, fname), FULL_MAX, FULL_Q)
        save(found[stem], os.path.join(thumb_dir, fname), THUMB_W, THUMB_Q)
        cat, _, sit = stem.partition("_")
        items.append({
            "file": fname,
            "thumb": "thumbs/" + fname,
            "cap": cat + " · " + sit if sit else cat,
            "kind": "캐릭터" if cat in CHARACTERS else "배경",
        })
        if i % 20 == 0:
            print(" ", ep, i, "/", len(stems), fname, size, flush=True)
    print(ep, "완료:", len(items), "컷 · 캐릭터", sum(1 for x in items if x["kind"] == "캐릭터"),
          "/ 배경", sum(1 for x in items if x["kind"] == "배경"))
    return items


def write_data(data):
    lines = [
        "/* =========================================================",
        "   ECLIPSE SEOUL — 갤러리 데이터",
        "   ---------------------------------------------------------",
        "   · tools/build-gallery.py 가 원본 이미지를 변환하고 이 파일을 다시 씁니다.",
        "     (이미지: assets/epNN/cut-NNN.webp + assets/epNN/thumbs/cut-NNN.webp)",
        "   · 파일은 표시 순서 그대로이고, cap 은 원본 파일명 `분류_상황` 에서 만듭니다.",
        "   · items 의 kind 는 '캐릭터' 또는 '배경' (라벨 색이 달라집니다).",
        "   · url 에 크랙 작품 주소가 들어가면 4부작 카드와 갤러리에 링크가 생깁니다.",
        "   ========================================================= */",
        "window.ECLIPSE_GALLERY = [",
    ]
    for idx, (ep, items) in enumerate(data):
        m = META[ep]
        lines.append("  {")
        for key in ("id", "no", "character", "title", "role", "status", "url", "dir"):
            lines.append("    %s: %s," % (key, json.dumps(m[key], ensure_ascii=False).replace('"', "'")))
        if m.get("cover"):
            lines.append("    cover: %s," % json.dumps(m["cover"], ensure_ascii=False).replace('"', "'"))
        lines.append("    items: [")
        for it in items:
            lines.append(
                "      { file: '%s', thumb: '%s', cap: '%s', kind: '%s' },"
                % (it["file"], it["thumb"], it["cap"], it["kind"])
            )
        lines.append("    ]")
        lines.append("  }" + ("," if idx < len(data) - 1 else ""))
    lines.append("];")
    path = os.path.join(ROOT, "gallery-data.js")
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("gallery-data.js 갱신:", path)


def main():
    if len(sys.argv) < 3 or sys.argv[1] not in META:
        print(__doc__)
        return
    ep = sys.argv[1]
    args = sys.argv[2:]
    sources, drop, override = [], set(), {}
    i = 0
    while i < len(args):
        a = args[i]
        if a == "--src":
            sources.append(os.path.abspath(args[i + 1])); i += 2
        elif a == "--drop":
            drop.update(args[i + 1].split(",")); i += 2
        elif a == "--override":
            for pair in args[i + 1].split(","):
                k, v = pair.split("=", 1)
                override[k] = os.path.abspath(v)
            i += 2
        else:
            raise SystemExit("알 수 없는 인자: " + a)
    items = build(ep, sources, drop, override)
    cache = os.path.join(ROOT, "tools", "gallery-items-%s.json" % ep)
    with open(cache, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
    # 두 편 데이터가 모두 준비되면 gallery-data.js 를 다시 쓴다
    data = []
    for name in EPISODES:
        p = os.path.join(ROOT, "tools", "gallery-items-%s.json" % name)
        if os.path.exists(p):
            with open(p, encoding="utf-8") as f:
                data.append((name, json.load(f)))
    if len(data) == len(EPISODES):
        write_data(data)


if __name__ == "__main__":
    main()
