#!/usr/bin/env python3
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]

# fix salt-line typo if present
sl = root / "css/brands/salt-line.css"
if sl.exists():
    t = sl.read_text(encoding="utf-8")
    t2 = t.replace("#c5 rec0d4", "#c5ccd4")
    sl.write_text(t2, encoding="utf-8")
    print("salt-line typo fixed", t != t2)


def ensure_fonts(html: str, href: str) -> str:
    if href in html:
        return html
    needle = '<link rel="stylesheet" href="../css/demo-kit.css">'
    if needle not in html:
        return html
    return html.replace(needle, f'<link href="{href}" rel="stylesheet">\n  ' + needle, 1)


def ensure_brand_css(html: str, brand_css: str) -> str:
    tag = f'<link rel="stylesheet" href="../css/brands/{brand_css}">'
    if tag in html:
        return html
    m = re.search(r'(<link rel="stylesheet" href="../css/demo-[^"]+\.css">)', html)
    if not m:
        return html
    return html.replace(m.group(1), m.group(1) + "\n  " + tag, 1)


def set_body_brand(html: str, brand: str) -> str:
    def repl(m):
        attrs = m.group(1)
        if f'data-brand="{brand}"' in attrs:
            return m.group(0)
        return f'<body{attrs} data-brand="{brand}">'

    return re.sub(r"<body([^>]*)>", repl, html, count=1)


# onepager
p = root / "demo/onepager-studio.html"
t = p.read_text(encoding="utf-8")
t = ensure_fonts(
    t,
    "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@500;700&display=swap",
)
t = ensure_brand_css(t, "bei-chuang.css")
t = set_body_brand(t, "bei-chuang")
p.write_text(t, encoding="utf-8")

# discord
p = root / "demo/discord-bot.html"
t = p.read_text(encoding="utf-8")
t = ensure_fonts(
    t,
    "https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@500;700&display=swap",
)
t = ensure_brand_css(t, "bei-chuang.css")
t = set_body_brand(t, "bei-chuang")
p.write_text(t, encoding="utf-8")

# booking
p = root / "demo/booking-signup.html"
t = p.read_text(encoding="utf-8")
t = t.replace(
    "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=IBM+Plex+Sans:wght@400;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap",
    "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Noto+Sans+TC:wght@400;500;700&display=swap",
)
t = ensure_brand_css(t, "coast-gathering.css")
t = set_body_brand(t, "coast-gathering")
if "coast-gathering/symbol.svg" not in t:
    t = re.sub(
        r'<svg class="booking-brand-mark"[\s\S]*?</svg>',
        '<img class="booking-brand-mark" src="../assets/brands/coast-gathering/symbol.svg" alt="" width="40" height="40" />',
        t,
        count=1,
    )
    t = t.replace(">沿岸小聚<small>", '>沿岸<span class="xiaju">小聚</span><small>', 1)
    print("booking mark replaced")
p.write_text(t, encoding="utf-8")

# shop
p = root / "demo/shop-checkout.html"
t = p.read_text(encoding="utf-8")
t = ensure_fonts(
    t,
    "https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;700&family=Noto+Sans+TC:wght@400;500;700&display=swap",
)
t = ensure_brand_css(t, "salt-line.css")
t = set_body_brand(t, "salt-line")
if 'id="salt-trail-stage"' not in t:
    t = t.replace(
        "</body>",
        """  <div id="salt-trail-stage" aria-hidden="true"></div>
  <script type="module">
    import { mount } from "../js/brands/sand-trail.js";
    mount(document.getElementById("salt-trail-stage"));
  </script>
</body>""",
    )
p.write_text(t, encoding="utf-8")

# sheets
p = root / "demo/sheets-backend.html"
t = p.read_text(encoding="utf-8")
t = ensure_fonts(
    t,
    "https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,500;7..72,700&family=Noto+Sans+TC:wght@400;500;700&display=swap",
)
t = ensure_brand_css(t, "ri-an-kiln.css")
t = ensure_brand_css(t, "kiln-glow.css")
t = set_body_brand(t, "ri-an-kiln")
if 'class="sheets-demo"' not in t and "sheets-demo" not in t:
    t = t.replace("<body", '<body class="sheets-demo"', 1)
elif "sheets-demo" not in t.split("<body", 1)[1].split(">", 1)[0]:
    t = re.sub(r"<body([^>]*)>", r'<body\1 class="sheets-demo">', t, count=1)
    t = t.replace('class="sheets-demo" class="', 'class="sheets-demo ', 1)
p.write_text(t, encoding="utf-8")

# notify
p = root / "demo/order-notify.html"
t = p.read_text(encoding="utf-8")
t = ensure_fonts(
    t,
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@500;700&family=Noto+Sans+TC:wght@400;500;700&display=swap",
)
t = ensure_brand_css(t, "noon-bento.css")
t = ensure_brand_css(t, "notify-ripple.css")
t = set_body_brand(t, "noon-bento")
p.write_text(t, encoding="utf-8")

print("done")
for name in [
    "onepager-studio",
    "discord-bot",
    "booking-signup",
    "shop-checkout",
    "sheets-backend",
    "order-notify",
]:
    html = (root / f"demo/{name}.html").read_text(encoding="utf-8")
    brands = re.findall(r'data-brand="([^"]+)"', html)
    css = re.findall(r'css/brands/([^"]+)', html)
    print(name, brands, css)
