#!/usr/bin/env python3
"""index.html + style.css + gallery-data.js + script.js 를 한 파일(preview.html)로 합친다.

로컬에서 더블클릭으로 열어 보거나, 이미지 없이 구조만 확인할 때 쓴다.
(이미지는 assets/ 상대경로를 그대로 참조하므로 폴더째로 열어야 보인다.)
"""
import os
import re

base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(base, "index.html"), encoding="utf-8").read()
css = open(os.path.join(base, "style.css"), encoding="utf-8").read()
data = open(os.path.join(base, "gallery-data.js"), encoding="utf-8").read()
js = open(os.path.join(base, "script.js"), encoding="utf-8").read()

html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + css + "\n</style>")
html = html.replace(
    '<script src="gallery-data.js"></script>\n<script src="script.js"></script>',
    "<script>\n" + data + "\n</script>\n<script>\n" + js + "\n</script>",
)
# 외부 CDN(폰트)은 미리보기에서도 그대로 둔다.
open(os.path.join(base, "preview.html"), "w", encoding="utf-8").write(html)
print("preview.html", len(html), "bytes")
