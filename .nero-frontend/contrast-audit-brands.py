#!/usr/bin/env python3
"""WCAG contrast audit for branded demo token pairs."""


def hex_to_rgb(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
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
    ("bei-chuang ink/bg0", "#2a2118", "#f3ebe1"),
    ("bei-chuang muted/bg0", "#6b4a34", "#f3ebe1"),
    ("bei-chuang accent/bg0", "#c4784a", "#f3ebe1"),
    ("bei-chuang dark-ink/dark0", "#f3ebe1", "#1a120c"),
    ("bei-chuang muted/card", "#6b4a34", "#fff8f2"),
    ("coast ink/bg0", "#0f1a24", "#e9f1f6"),
    ("coast muted/bg0", "#4a6070", "#e9f1f6"),
    ("coast accent/bg0", "#3d6f8f", "#e9f1f6"),
    ("coast muted/sand", "#4a6070", "#f4f8fb"),
    ("salt ink/bg0", "#1c1914", "#ece8df"),
    ("salt muted/bg0", "#6b5e4a", "#ece8df"),
    ("salt accent/bg0", "#6d7f8c", "#ece8df"),
    ("salt warm accent/shop-bg", "#8a7a64", "#f3efe6"),
    ("salt warm muted/shop-bg", "#6b5e4a", "#f3efe6"),
    ("salt coastal accent/bg", "#6d7f8c", "#e4e8ec"),
    ("salt paper accent/bg", "#a8a59c", "#f6f4ef"),
    ("salt ink-night ink/bg", "#ece8df", "#1c1914"),
    ("rak ink/bg0", "#2a241c", "#fff8ef"),
    ("rak muted/bg0", "#8a6a4a", "#fff8ef"),
    ("rak accent/bg0", "#d9783a", "#fff8ef"),
    ("rak muted/paper", "#8a6a4a", "#fffaf3"),
    ("rak muted/bg1", "#8a6a4a", "#f3d9b8"),
    ("noon ink/bg0", "#1f1c18", "#f7f3e8"),
    ("noon muted/bg0", "#6e6558", "#f7f3e8"),
    ("noon accent/bg0", "#c4a35a", "#f7f3e8"),
    ("noon muted/bg1", "#6e6558", "#ebe2cc"),
    ("noon accent/paper", "#c4a35a", "#fffaf0"),
]

fail = []
warn = []
print(f"{'pair':42} {'ratio':>6} mark")
for name, fg, bg in pairs:
    r = contrast(fg, bg)
    body_ok = r >= 4.5
    ui_ok = r >= 3.0
    mark = "OK" if body_ok else ("WARN" if ui_ok else "FAIL")
    print(f"{name:42} {r:6.2f} {mark}")
    if not body_ok:
        (warn if ui_ok else fail).append((name, round(r, 2), fg, bg))

print("\nFAIL (<3):", len(fail))
for x in fail:
    print(" ", x)
print("WARN body(<4.5):", len(warn))
for x in warn:
    print(" ", x)
