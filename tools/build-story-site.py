"""tools/story-sites.json 을 읽어 site-16, site-17 의 index.html 을 만든다. 디자인은 site-13 의 스타일을 그대로 쓴다.
실행: python3 tools/build-story-site.py"""
import json, re
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = re.search(r"<style>.*?</style>", (ROOT / "site-13/index.html").read_text(encoding="utf-8"), re.S).group()

def fig(n, name):
    return f'<figure class="thumb"><img src="{n}.webp" alt="{e(name)}" loading="lazy" /><figcaption><b>{n}</b> {e(name)}</figcaption></figure>'

def build(sid, s):
    nums = [n for g in s["groups"].values() for n in g]
    assert nums == [f"{i:03d}" for i in range(1, len(nums) + 1)], f"{sid}: 번호가 이어지지 않음"
    missing = [n for n in nums if not (ROOT / sid / f"{n}.webp").exists()]
    assert not missing, f"{sid}: 그림 없음 {missing}"
    assert set(s["chars"]) <= set(s["groups"])
    accent = f":root{{--red:{s['accent']};}}body{{word-break:keep-all;}}"
    cards, gal = [], []
    for name, g in s["groups"].items():
        a, b = min(g), max(g)
        if name in s["chars"]:
            cards.append(f'<article class="char-card"><div class="char-thumb"><img src="{a}.webp" alt="{e(name)}" loading="lazy" /></div>'
                         f'<div class="char-body"><h3>{e(name)}</h3><p>{e(s["chars"][name])}</p><p class="range">그림 <b>{a} ~ {b}</b></p></div></article>')
        gal.append(f'<details class="gal-group"><summary>{e(name)} <span>{a} ~ {b} · {len(g)}장</span></summary>'
                   f'<div class="gal-grid">{"".join(fig(n, t) for n, t in g.items())}</div></details>')
    t = e(s["title"])
    url = f"https://skswhffu0-hash.github.io/eclipse-seoul/{sid}/"
    html = f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{t}</title>
<meta name="description" content="{e(s['lead'])}" />
<meta property="og:title" content="{t}" />
<meta property="og:description" content="{e(s['tagline'])}" />
<meta property="og:image" content="{url}cover.png" />
{CSS}
<style>{accent}</style>
</head>
<body>
<header class="hero"><div class="wrap hero-grid">
  <div class="hero-cover"><img src="cover.png" alt="{t} 표지" /></div>
  <div>
    <h1>{t}</h1>
    <p class="tagline">{e(s['tagline'])}</p>
    <p class="lead">{e(s['lead'])}</p>
    <div class="pills"><span class="pill">인물 {len(s['chars'])}명</span><span class="pill">그림 {len(nums)}장</span></div>
    <div class="btns"><a class="btn primary" href="{s['url']}">크랙에서 플레이하기</a><a class="btn" href="#characters">인물 보기</a><a class="btn" href="#gallery">그림 보기</a></div>
  </div>
</div></header>
<main class="wrap">
<section id="characters"><div class="sec-head"><h2>인물</h2></div><div class="chars">{"".join(cards)}</div></section>
<section id="gallery"><div class="sec-head"><h2>그림 {len(nums)}장</h2></div>{"".join(gal)}</section>
</main>
<footer><div class="wrap"><p>{t}</p></div></footer>
</body>
</html>
"""
    (ROOT / sid / "index.html").write_text(html, encoding="utf-8")
    print(sid, len(nums), "장")

for sid, s in json.loads((ROOT / "tools/story-sites.json").read_text(encoding="utf-8")).items():
    build(sid, s)
