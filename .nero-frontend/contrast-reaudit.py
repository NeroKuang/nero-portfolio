#!/usr/bin/env python3

def hex_to_rgb(h):
    h = h.strip().lstrip("#")
    return tuple(int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def lum(rgb):
    r, g, b = rgb
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contrast(a, b):
    L1, L2 = lum(hex_to_rgb(a)), lum(hex_to_rgb(b))
    hi, lo = max(L1, L2), min(L1, L2)
    return (hi + 0.05) / (lo + 0.05)


pairs = [
    ("bc accent-text/bg0", "#8f4524", "#f3ebe1"),
    ("salt accent/bg0", "#455560", "#ece8df"),
    ("salt warm/shop", "#5c4e38", "#f3efe6"),
    ("salt coastal", "#455560", "#e4e8ec"),
    ("salt paper", "#4f4c45", "#f6f4ef"),
    ("salt night accent/bg", "#9aabb6", "#1c1914"),
    ("salt night muted/bg", "#a89f90", "#1c1914"),
    ("rak accent-text/bg0", "#9a4a18", "#fff8ef"),
    ("rak muted/bg0", "#6a4e34", "#fff8ef"),
    ("rak muted/bg1", "#6a4e34", "#f3d9b8"),
    ("noon accent-text/bg0", "#6a5424", "#f7f3e8"),
    ("noon muted/bg0", "#5c5448", "#f7f3e8"),
    ("noon muted/bg1", "#5c5448", "#ebe2cc"),
    ("discord muted/dark", "#c4a890", "#1a120c"),
    ("discord ink/dark", "#f3ebe1", "#1a120c"),
    ("coast accent/bg", "#3d6f8f", "#e9f1f6"),
    # shared dk-bar likely still on dark tokens
    ("dk-bar text on bg-1?", "#e8e6e1", "#14151a"),
]
fail = []
for n, a, b in pairs:
    r = contrast(a, b)
    mark = "OK" if r >= 4.5 else ("WARN" if r >= 3 else "FAIL")
    print(f"{n:28} {r:5.2f} {mark}")
    if r < 4.5:
        fail.append((n, round(r, 2)))
print("remaining <4.5:", fail)
