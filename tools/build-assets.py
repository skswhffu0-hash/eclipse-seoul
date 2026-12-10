#!/usr/bin/env python3
"""크랙 작품 이미지를 웹용 WebP로 변환한다.

사용:
    python3 tools/build-assets.py <원본 media 폴더> <출력 폴더> [--cover 원본표지.png]

- 긴 변 기준 가로 800px로 줄이고 WebP(q=80)로 저장한다.
- 파일명은 아래 SLUG 표에 따라 영문 슬러그로 바뀐다. 표에 없는 새 이미지는
  SLUG에 한 줄 추가하면 되고, 추가하지 않으면 건너뛴다(경고 출력).
"""
import os
import sys
from PIL import Image

SLUG = {
    # 7편 — 강세아
    "강세아_기본": "gangsea_basic",
    "강세아_전투": "gangsea_battle",
    "강세아_폭주": "gangsea_rampage",
    "강세아_공명": "gangsea_resonance",
    "강세아_미소": "gangsea_smile",
    "강세아_사복": "gangsea_casual",
    "강세아_부상": "gangsea_wounded",
    "강세아_훈련장": "gangsea_training",
    "강세아_경계": "gangsea_guard",
    "강세아_집무실": "gangsea_office",
    # 공용 배경/이벤트
    "서울_야경": "bg_seoul_night",
    "서울_한강대교": "bg_seoul_bridge",
    "서울_지하철역": "bg_subway",
    "심연_경계": "bg_abyss_line",
    "이클립스_본부": "bg_eclipse_hq",
    "이클립스_자료실": "bg_eclipse_archive",
    "전투_균열": "bg_rift_battle",
    "암시장_골목": "bg_blackmarket",
    "카페_비밀회합": "bg_cafe",
    "성물_단서": "bg_relic_clue",
    "제0경계_폐허": "bg_ruins",
    "괴이_출현": "bg_entity",
}

WIDTH = 800
QUALITY = 80


def convert(src_path, out_path, width=WIDTH, quality=QUALITY):
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    if w > width:
        im = im.resize((width, round(h * width / w)), Image.LANCZOS)
    im.save(out_path, "WEBP", quality=quality, method=6)
    return im.size


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return
    src_dir, out_dir = sys.argv[1], sys.argv[2]
    cover = None
    if "--cover" in sys.argv:
        cover = sys.argv[sys.argv.index("--cover") + 1]
    os.makedirs(out_dir, exist_ok=True)

    for name in sorted(os.listdir(src_dir)):
        if not name.lower().endswith(".png"):
            continue
        stem = os.path.splitext(name)[0]
        slug = SLUG.get(stem)
        if not slug:
            print("건너뜀(슬러그 없음):", name)
            continue
        size = convert(os.path.join(src_dir, name), os.path.join(out_dir, slug + ".webp"))
        print("저장", slug, size)

    if cover:
        size = convert(cover, os.path.join(out_dir, "cover.webp"), quality=82)
        print("저장 cover", size)


if __name__ == "__main__":
    main()
